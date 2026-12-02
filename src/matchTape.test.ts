import { describe, expect, it } from 'vitest'
import {
  buildMatchTape,
  buildPoseTracks,
  classifyFlavor,
  eventDest,
  killScoreAt,
  sampleMotion,
  samplePose,
  tapeSeed,
  type PoseActor,
} from './matchTape'
import type { GameResult, PlayerGameStats, Role } from './types'

function row(
  id: string,
  name: string,
  role: Role,
  team: PlayerGameStats['team'],
  k: number,
  d: number,
  a: number,
): PlayerGameStats {
  return {
    playerId: id,
    name,
    role,
    team,
    year: 2017,
    teamShort: team === 'player' ? 'MYM' : 'FNC',
    kills: k,
    deaths: d,
    assists: a,
  }
}

function result(overrides: Partial<GameResult> = {}): GameResult {
  const stats: PlayerGameStats[] = [
    row('p-top', 'Impact', 'TOP', 'player', 2, 3, 4),
    row('p-jgl', 'Blaber', 'JGL', 'player', 4, 2, 6),
    row('p-mid', 'Rookie', 'MID', 'player', 6, 1, 5),
    row('p-adc', 'Pray', 'ADC', 'player', 7, 2, 4),
    row('p-sup', 'Gorilla', 'SUP', 'player', 1, 4, 11),
    row('e-top', 'Kiin', 'TOP', 'enemy', 3, 4, 2),
    row('e-jgl', 'Canyon', 'JGL', 'enemy', 2, 5, 4),
    row('e-mid', 'xPeke', 'MID', 'enemy', 4, 4, 3),
    row('e-adc', 'Rekkles', 'ADC', 'enemy', 2, 4, 3),
    row('e-sup', 'Mithy', 'SUP', 'enemy', 1, 3, 6),
  ]
  return {
    winnerId: 'player',
    duration: 32,
    events: [
      { minute: 4, text: 'First Blood: Pray. Empieza nuestro snowball.', tone: 'good' },
      { minute: 8, text: 'Dragón para nosotros. El stacking empieza.', tone: 'good' },
      { minute: 18, text: 'Impact rompe la torre con Gnar.', tone: 'good' },
      { minute: 25, text: '¡Steal de Barón de Blaber!', tone: 'epic' },
      { minute: 32, text: 'Nexo abajo. Pray se lleva el POTG con 7/2/4.', tone: 'epic' },
    ],
    potg: 'Pray',
    scoreLine: 'VICTORIA',
    killScore: '20-12',
    stats,
    ...overrides,
  }
}

describe('buildMatchTape', () => {
  it('keeps kill totals equal to the box score', () => {
    const tape = buildMatchTape(result())
    const byId = new Map<string, { k: number; d: number }>()
    for (const ev of tape.events) {
      if (ev.type !== 'kill' && ev.type !== 'firstBlood') continue
      const k = byId.get(ev.playerId ?? '') ?? { k: 0, d: 0 }
      k.k += 1
      byId.set(ev.playerId ?? '', k)
      const d = byId.get(ev.targetPlayerId ?? '') ?? { k: 0, d: 0 }
      d.d += 1
      byId.set(ev.targetPlayerId ?? '', d)
    }
    for (const row of result().stats) {
      expect(byId.get(row.playerId)?.k ?? 0).toBe(row.kills)
      expect(byId.get(row.playerId)?.d ?? 0).toBe(row.deaths)
    }
    expect(tape.killScore).toEqual({ player: 20, enemy: 12 })
    expect(killScoreAt(tape.events, tape.duration)).toEqual({ player: 20, enemy: 12 })
  })

  it('marks first blood and closes on the nexus at duration', () => {
    const tape = buildMatchTape(result())
    const fb = tape.events.find((e) => e.type === 'firstBlood')
    const nexus = tape.events[tape.events.length - 1]
    expect(fb).toBeTruthy()
    expect(tape.events.filter((e) => e.type === 'firstBlood')).toHaveLength(1)
    expect(tape.events.filter((e) => e.type === 'kill').every((e) => e.t >= fb!.t)).toBe(true)
    expect(nexus?.type).toBe('nexus')
    expect(nexus?.t).toBe(32)
    expect(nexus?.landmarkId).toBe('red-nexus')
  })

  it('is deterministic for the same GameResult', () => {
    const a = buildMatchTape(result())
    const b = buildMatchTape(result())
    expect(a.seed).toBe(b.seed)
    expect(a.events).toEqual(b.events)
    expect(tapeSeed(result())).toBe(a.seed)
  })

  it('does not cinematic a baron steal when the named jungler has no impact', () => {
    const tape = buildMatchTape(
      result({
        stats: result().stats.map((s) => (s.name === 'Blaber' ? { ...s, kills: 0, assists: 0 } : s)),
        events: [{ minute: 25, text: '¡Steal de Barón de Blaber!', tone: 'epic' }],
      }),
    )
    const steal = tape.events.find((e) => e.caption?.includes('Steal'))
    expect(steal?.type).toBe('caption')
    expect(steal?.cinematic).toBe(false)
  })

  it('keeps a classified dragon as an objective caption from the engine text', () => {
    const tape = buildMatchTape(result())
    const dragon = tape.events.find((e) => e.objective === 'dragon')
    expect(dragon?.type).toBe('objective')
    expect(dragon?.cinematic).toBe(true)
    expect(dragon?.caption).toMatch(/Dragón/)
  })

  it('blocks pentakill cinematic when the named player has fewer than 5 kills', () => {
    const tape = buildMatchTape(
      result({
        events: [{ minute: 20, text: 'Mithy se sale. Pentakill en el nexo enemigo.', tone: 'epic' }],
      }),
    )
    const penta = tape.events.find((e) => e.caption?.includes('Pentakill'))
    expect(penta?.type).toBe('caption')
    expect(penta?.cinematic).toBe(false)
  })
})

describe('pose tracks', () => {
  const actors: PoseActor[] = result().stats.map((s) => ({
    id: s.playerId,
    role: s.role,
    side: s.team === 'player' ? 'blue' : 'red',
  }))

  it('interpolates between consecutive keyframes', () => {
    const frames = [
      { t: 0, x: 10, y: 10 },
      { t: 10, x: 30, y: 50 },
    ]
    const mid = samplePose(frames, 5)
    expect(mid.x).toBeGreaterThan(10)
    expect(mid.x).toBeLessThan(30)
    expect(mid.y).toBeGreaterThan(10)
    expect(mid.y).toBeLessThan(50)
    expect(samplePose(frames, 0)).toEqual({ x: 10, y: 10 })
    expect(samplePose(frames, 10)).toEqual({ x: 30, y: 50 })
    expect(samplePose(frames, 5, true)).toEqual({ x: 30, y: 50 })
  })

  it('moves all ten players during the first minutes, not only at the end', () => {
    const tape = buildMatchTape(result())
    const tracks = buildPoseTracks(tape.events, tape.duration, actors)
    expect(Object.keys(tracks)).toHaveLength(10)
    for (const actor of actors) {
      const start = samplePose(tracks[actor.id], 0)
      const early = samplePose(tracks[actor.id], 6)
      const end = samplePose(tracks[actor.id], tape.duration)
      expect(Math.hypot(early.x - start.x, early.y - start.y)).toBeGreaterThan(0.5)
      expect(Math.hypot(end.x - start.x, end.y - start.y)).toBeGreaterThan(1)
      expect(tracks[actor.id]!.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('is deterministic and seek-stable at the same timestamp', () => {
    const tape = buildMatchTape(result())
    const a = buildPoseTracks(tape.events, tape.duration, actors)
    const b = buildPoseTracks(tape.events, tape.duration, actors)
    expect(a).toEqual(b)
    const id = actors[2]!.id
    const at12 = samplePose(a[id], 12)
    expect(samplePose(a[id], 20)).not.toEqual(at12)
    expect(samplePose(a[id], 12)).toEqual(at12)
  })

  it('spreads killer and victim around a kill instead of stacking them', () => {
    const tape = buildMatchTape(result())
    const kill = tape.events.find((e) => e.type === 'firstBlood' || e.type === 'kill')
    expect(kill?.playerId).toBeTruthy()
    expect(kill?.targetPlayerId).toBeTruthy()
    const killer = actors.find((a) => a.id === kill!.playerId)!
    const victim = actors.find((a) => a.id === kill!.targetPlayerId)!
    const a = eventDest(kill!, killer, tape.duration)
    const b = eventDest(kill!, victim, tape.duration)
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(1.5)
  })

  it('samples movement type from the playhead, not the final score', () => {
    const tape = buildMatchTape(result())
    const tracks = buildPoseTracks(tape.events, tape.duration, actors)
    const start = sampleMotion(tracks[actors[0]!.id], 0)
    const end = sampleMotion(tracks[actors[0]!.id], tape.duration)
    expect(start.movementType).toBe('spawn')
    expect(end.movementType).toBe('recall')
    expect(start.x).not.toEqual(end.x)
  })
})

describe('classifyFlavor', () => {
  it('reads objective language from the live tape', () => {
    expect(classifyFlavor('Dragón para nosotros.')).toBe('dragon')
    expect(classifyFlavor('Impact rompe la torre con Gnar.')).toBe('tower')
    expect(classifyFlavor('xPeke splitpushea dos inhibidores.')).toBe('inhib')
    expect(classifyFlavor('First Blood: Pray.')).toBe('fb')
  })
})
