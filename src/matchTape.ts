import { mulberry32 } from './rng'
import {
  baseSpot,
  CLASH_SPOT,
  LANDMARKS,
  laneSpot,
  lerpPt,
  roleLane,
  ZONE_SPOT,
  type Landmark,
  type SpectatorZone,
} from './riftGeo'
import type { GameEvent, GameResult, PlayerGameStats, Role } from './types'

export type SpectatorEventType =
  | 'move'
  | 'kill'
  | 'firstBlood'
  | 'fight'
  | 'objective'
  | 'structure'
  | 'ace'
  | 'nexus'
  | 'caption'

export type SpectatorTeam = 'player' | 'enemy'
export type SpectatorObjective = 'dragon' | 'herald' | 'baron' | 'tower' | 'inhib' | 'nexus'

export interface SpectatorEvent {
  id: string
  t: number
  type: SpectatorEventType
  team: SpectatorTeam
  playerId?: string
  targetPlayerId?: string
  assistIds?: string[]
  zone: SpectatorZone
  from?: { x: number; y: number }
  to: { x: number; y: number }
  caption?: string
  cinematic: boolean
  tone?: GameEvent['tone']
  objective?: SpectatorObjective
  landmarkId?: string
}

export interface MatchTape {
  duration: number
  events: SpectatorEvent[]
  seed: number
  killScore: { player: number; enemy: number }
  winner: SpectatorTeam
  potg: string
  scoreLine: string
}

const PREFER: Record<Role, Role[]> = {
  TOP: ['TOP', 'JGL', 'MID', 'SUP', 'ADC'],
  JGL: ['JGL', 'MID', 'TOP', 'ADC', 'SUP'],
  MID: ['MID', 'JGL', 'ADC', 'TOP', 'SUP'],
  ADC: ['ADC', 'SUP', 'MID', 'JGL', 'TOP'],
  SUP: ['SUP', 'ADC', 'MID', 'JGL', 'TOP'],
}

export function tapeSeed(result: GameResult): number {
  let h = (result.duration * 2654435761) >>> 0
  for (let i = 0; i < result.winnerId.length; i++) h = (h * 33 + result.winnerId.charCodeAt(i)) >>> 0
  for (const row of result.stats) {
    h = (h * 33 + row.kills + row.deaths * 7 + row.assists * 3) >>> 0
    for (let i = 0; i < row.playerId.length; i++) h = (h * 33 + row.playerId.charCodeAt(i)) >>> 0
  }
  h ^= (result.killScore ?? '').length * 997
  return h >>> 0
}

function zoneForKill(role: Role, t: number, rng: () => number): SpectatorZone {
  if (t < 12) return roleLane(role)
  if (t < 20) {
    const mid: SpectatorZone[] = ['river', 'dragon', roleLane(role), 'mid']
    return mid[Math.floor(rng() * mid.length)] ?? 'river'
  }
  const late: SpectatorZone[] = ['baron', 'mid', 'dragon', 'base']
  return late[Math.floor(rng() * late.length)] ?? 'mid'
}

function pt(zone: SpectatorZone, team: SpectatorTeam) {
  if (zone === 'base') return baseSpot(team === 'player' ? 'red' : 'blue')
  return ZONE_SPOT[zone]
}

function pickVictim(
  killer: PlayerGameStats,
  pool: PlayerGameStats[],
  left: Map<string, number>,
  rng: () => number,
): PlayerGameStats | null {
  const live = pool.filter((p) => (left.get(p.playerId) ?? 0) > 0)
  if (!live.length) return null
  for (const role of PREFER[killer.role]) {
    const hit = live.filter((p) => p.role === role)
    if (hit.length) return hit[Math.floor(rng() * hit.length)] ?? hit[0]
  }
  return live[Math.floor(rng() * live.length)] ?? live[0]
}

function pickAssists(
  killer: PlayerGameStats,
  mates: PlayerGameStats[],
  left: Map<string, number>,
  rng: () => number,
  max = 2,
): string[] {
  const ids: string[] = []
  const pool = mates.filter((p) => p.playerId !== killer.playerId && (left.get(p.playerId) ?? 0) > 0)
  const n = Math.min(max, pool.length, rng() > 0.35 ? 2 : 1)
  const copy = [...pool]
  while (ids.length < n && copy.length) {
    const i = Math.floor(rng() * copy.length)
    const row = copy.splice(i, 1)[0]
    if (!row) break
    ids.push(row.playerId)
    left.set(row.playerId, (left.get(row.playerId) ?? 1) - 1)
  }
  return ids
}

export type FlavorKind = 'dragon' | 'baron' | 'herald' | 'tower' | 'inhib' | 'fight' | 'steal' | 'fb' | 'penta' | null

export function classifyFlavor(text: string): FlavorKind {
  const s = text.toLowerCase()
  if (/first blood/.test(s)) return 'fb'
  if (/pentakill/.test(s)) return 'penta'
  if (/elder/.test(s)) return 'dragon'
  if (/steal/.test(s) && /bar[oó]n/.test(s)) return 'steal'
  if (/bar[oó]n/.test(s)) return 'baron'
  if (/heraldo|herald/.test(s)) return 'herald'
  if (/drag[oó]n/.test(s)) return 'dragon'
  if (/inhibidor/.test(s)) return 'inhib'
  if (/torre/.test(s)) return 'tower'
  if (/teamfight|pelea|ace/.test(s)) return 'fight'
  return null
}

function namedIn(text: string, stats: PlayerGameStats[]): PlayerGameStats | null {
  return stats.find((p) => p.name && text.includes(p.name)) ?? null
}

function flavorAllowed(kind: FlavorKind, ev: GameEvent, stats: PlayerGameStats[]): boolean {
  if (!kind) return false
  if (kind === 'penta') {
    const who = namedIn(ev.text, stats)
    return Boolean(who && who.kills >= 5)
  }
  if (kind === 'steal' || kind === 'baron') {
    const who = namedIn(ev.text, stats.filter((s) => s.role === 'JGL'))
    if (!who) return true
    return who.kills + who.assists > 0
  }
  return true
}

function landmarkFor(kind: FlavorKind, team: SpectatorTeam): Landmark | undefined {
  if (kind === 'dragon') return LANDMARKS.find((l) => l.id === 'dragon')
  if (kind === 'baron' || kind === 'steal' || kind === 'herald') {
    return LANDMARKS.find((l) => l.id === (kind === 'herald' ? 'herald' : 'baron'))
  }
  if (kind === 'tower') {
    const side = team === 'player' ? 'red' : 'blue'
    return LANDMARKS.find((l) => l.kind === 'tower' && l.side === side && l.lane === 'mid')
  }
  if (kind === 'inhib') {
    const side = team === 'player' ? 'red' : 'blue'
    return LANDMARKS.find((l) => l.kind === 'inhib' && l.side === side && l.lane === 'mid')
  }
  return undefined
}

function expandKills(
  result: GameResult,
  rng: () => number,
): SpectatorEvent[] {
  const self = result.stats.filter((s) => s.team === 'player')
  const enemy = result.stats.filter((s) => s.team === 'enemy')
  const events: SpectatorEvent[] = []
  const duration = Math.max(8, result.duration)

  const run = (killers: PlayerGameStats[], victims: PlayerGameStats[], team: SpectatorTeam) => {
    const deathLeft = new Map(victims.map((v) => [v.playerId, v.deaths]))
    const assistLeft = new Map(killers.map((k) => [k.playerId, k.assists]))
    const queue: PlayerGameStats[] = []
    for (const k of killers) {
      for (let i = 0; i < k.kills; i++) queue.push(k)
    }
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      const tmp = queue[i]
      queue[i] = queue[j]!
      queue[j] = tmp!
    }
    const n = queue.length
    queue.forEach((killer, i) => {
      const victim = pickVictim(killer, victims, deathLeft, rng)
      if (!victim) return
      deathLeft.set(victim.playerId, (deathLeft.get(victim.playerId) ?? 1) - 1)
      const t = Math.min(duration - 1.2, Math.max(2.4, 3 + ((i + 0.5) / Math.max(1, n)) * (duration - 7) + (rng() - 0.5) * 1.4))
      const zone = zoneForKill(killer.role, t, rng)
      const to = pt(zone, team)
      const assists = pickAssists(killer, killers, assistLeft, rng)
      events.push({
        id: `kill-${team}-${i}-${killer.playerId}`,
        t: Math.round(t * 10) / 10,
        type: 'kill',
        team,
        playerId: killer.playerId,
        targetPlayerId: victim.playerId,
        assistIds: assists,
        zone,
        to,
        caption: `${killer.name} derriba a ${victim.name}`,
        cinematic: true,
        tone: team === 'player' ? 'good' : 'bad',
      })
    })
  }

  run(self, enemy, 'player')
  run(enemy, self, 'enemy')
  events.sort((a, b) => a.t - b.t || a.id.localeCompare(b.id))
  const first = events.find((e) => e.type === 'kill')
  if (first) {
    first.type = 'firstBlood'
    first.caption = `First Blood: ${result.stats.find((s) => s.playerId === first.playerId)?.name ?? first.caption}`
    first.tone = first.team === 'player' ? 'good' : 'bad'
  }
  return events
}

function clusterFights(kills: SpectatorEvent[]): SpectatorEvent[] {
  const extra: SpectatorEvent[] = []
  let i = 0
  while (i < kills.length) {
    const start = kills[i]!
    let j = i + 1
    const members = [start]
    while (j < kills.length && kills[j]!.t - start.t <= 2) {
      members.push(kills[j]!)
      j += 1
    }
    if (members.length >= 2) {
      const playerK = members.filter((m) => m.team === 'player').length
      const enemyK = members.length - playerK
      const team: SpectatorTeam = playerK >= enemyK ? 'player' : 'enemy'
      extra.push({
        id: `fight-${start.t}-${i}`,
        t: start.t,
        type: 'fight',
        team,
        zone: start.zone,
        to: start.to,
        caption: `Team fight · ${playerK}-${enemyK}`,
        cinematic: true,
        tone: team === 'player' ? 'epic' : 'bad',
      })
      if (members.length >= 4 && (playerK === 0 || enemyK === 0)) {
        extra.push({
          id: `ace-${start.t}-${i}`,
          t: members[members.length - 1]!.t,
          type: 'ace',
          team,
          zone: start.zone,
          to: start.to,
          caption: 'Ace',
          cinematic: true,
          tone: 'epic',
        })
      }
    }
    i = j
  }
  return extra
}

function phaseMoves(duration: number, winner: SpectatorTeam): SpectatorEvent[] {
  const marks = [0, 14, 22].filter((t) => t < duration)
  return marks.map((t) => ({
    id: `move-${t}`,
    t,
    type: 'move' as const,
    team: winner,
    zone: t < 14 ? 'jgl' : t < 22 ? 'river' : 'baron',
    to: t < 14 ? ZONE_SPOT.jgl : t < 22 ? ZONE_SPOT.river : ZONE_SPOT.baron,
    cinematic: false,
  }))
}

export function buildMatchTape(result: GameResult): MatchTape {
  const seed = tapeSeed(result)
  const rng = mulberry32(seed)
  const winner: SpectatorTeam = result.winnerId === 'player' ? 'player' : 'enemy'
  const duration = Math.max(8, result.duration)
  const playerKills = result.stats.filter((s) => s.team === 'player').reduce((n, s) => n + s.kills, 0)
  const enemyKills = result.stats.filter((s) => s.team === 'enemy').reduce((n, s) => n + s.kills, 0)

  const kills = expandKills(result, rng)
  const fights = clusterFights(kills.filter((e) => e.type === 'kill' || e.type === 'firstBlood'))
  const moves = phaseMoves(duration, winner)
  const captions: SpectatorEvent[] = []

  for (const [i, ev] of result.events.entries()) {
    const kind = classifyFlavor(ev.text)
    const who = namedIn(ev.text, result.stats)
    const team: SpectatorTeam = who?.team ?? (ev.tone === 'bad' ? 'enemy' : 'player')
    const ok = flavorAllowed(kind, ev, result.stats)
    const mark = ok ? landmarkFor(kind, team) : undefined
    const isObj = kind === 'dragon' || kind === 'baron' || kind === 'herald' || kind === 'steal'
    const isStruct = kind === 'tower' || kind === 'inhib'
    const type: SpectatorEventType =
      ok && isObj ? 'objective' : ok && isStruct ? 'structure' : 'caption'
    const zone: SpectatorZone =
      kind === 'dragon' ? 'dragon' : kind === 'baron' || kind === 'steal' ? 'baron' : kind === 'tower' || kind === 'inhib' ? 'mid' : 'river'
    captions.push({
      id: `cap-${i}-${ev.minute}`,
      t: Math.min(duration - 0.2, Math.max(0, ev.minute)),
      type,
      team,
      playerId: who?.playerId,
      zone,
      to: mark ? { x: mark.x, y: mark.y } : pt(zone, team),
      caption: ev.text,
      cinematic: Boolean(ok && kind && kind !== 'fb' && kind !== 'fight'),
      tone: ev.tone,
      objective: isObj ? (kind === 'steal' ? 'baron' : kind === 'herald' ? 'herald' : kind === 'dragon' ? 'dragon' : 'baron') : isStruct ? (kind === 'inhib' ? 'inhib' : 'tower') : undefined,
      landmarkId: mark?.id,
    })
  }

  const loserBase = winner === 'player' ? 'red' : 'blue'
  const nexus: SpectatorEvent = {
    id: 'nexus-end',
    t: duration,
    type: 'nexus',
    team: winner,
    zone: 'base',
    to: baseSpot(loserBase),
    caption: result.events[result.events.length - 1]?.text ?? result.scoreLine,
    cinematic: true,
    tone: winner === 'player' ? 'epic' : 'bad',
    objective: 'nexus',
    landmarkId: loserBase === 'red' ? 'red-nexus' : 'blue-nexus',
  }

  const events = [...moves, ...kills, ...fights, ...captions, nexus].sort(
    (a, b) => a.t - b.t || a.id.localeCompare(b.id),
  )

  return {
    duration,
    events,
    seed,
    killScore: { player: playerKills, enemy: enemyKills },
    winner,
    potg: result.potg,
    scoreLine: result.scoreLine,
  }
}

export type MovementType = 'spawn' | 'rotate' | 'objective' | 'fight' | 'recall' | 'hold' | 'arrive'

export interface PlayerKeyframe {
  t: number
  x: number
  y: number
  eventId?: string
  movementType?: MovementType
}

export interface PoseActor {
  id: string
  role: Role
  side: 'blue' | 'red'
}

function clampMap(p: { x: number; y: number }): { x: number; y: number } {
  return {
    x: Math.min(92, Math.max(8, p.x)),
    y: Math.min(92, Math.max(8, p.y)),
  }
}

function isInvolved(ev: SpectatorEvent, id: string) {
  return ev.playerId === id || ev.targetPlayerId === id || Boolean(ev.assistIds?.includes(id))
}

const RING: Record<Role, { x: number; y: number }> = {
  TOP: { x: -3.6, y: -4.2 },
  JGL: { x: -1.4, y: -2.6 },
  MID: { x: 0.5, y: 0.4 },
  ADC: { x: 3.5, y: 3.8 },
  SUP: { x: 2.1, y: 4.4 },
}

/** Spread involved players around an event so a fight is not a single stacked pin. */
export function eventDest(ev: SpectatorEvent, actor: PoseActor, duration: number): { x: number; y: number } {
  if (ev.type === 'move') return phasePoint(ev.t, duration, actor.side, actor.role)
  const ring = RING[actor.role]
  const flank = actor.side === 'blue' ? -1 : 1
  if (ev.type === 'nexus') {
    return clampMap({ x: ev.to.x + ring.x * 0.45, y: ev.to.y + ring.y * 0.45 })
  }
  if (ev.targetPlayerId === actor.id) return clampMap(ev.to)
  if (ev.playerId === actor.id) {
    return clampMap({ x: ev.to.x + flank * 2.6 + ring.x * 0.3, y: ev.to.y + ring.y * 0.3 })
  }
  if (ev.assistIds?.includes(actor.id)) {
    return clampMap({ x: ev.to.x + ring.x * 0.9 * flank, y: ev.to.y + ring.y * 0.9 })
  }
  return clampMap({ x: ev.to.x + ring.x * 0.55 * flank, y: ev.to.y + ring.y * 0.55 })
}

function movementOf(ev: SpectatorEvent): MovementType {
  if (ev.type === 'nexus') return 'recall'
  if (ev.type === 'objective' || ev.type === 'structure') return 'objective'
  if (ev.type === 'kill' || ev.type === 'firstBlood' || ev.type === 'fight' || ev.type === 'ace') return 'fight'
  if (ev.type === 'move') return 'rotate'
  return 'arrive'
}

function phasePoint(t: number, duration: number, side: 'blue' | 'red', role: Role): { x: number; y: number } {
  const spawn = laneSpot(side, role)
  const clash = CLASH_SPOT[role]
  const late = side === 'blue' ? { x: 58, y: 42 } : { x: 42, y: 58 }
  if (t <= 0.01) return spawn
  if (t < 14) return lerpPt(spawn, clash, Math.min(1, t / 14))
  if (t < 22) return lerpPt(clash, late, (t - 14) / 8)
  const k = duration <= 22 ? 1 : (t - 22) / Math.max(0.01, duration - 22)
  return lerpPt(late, side === 'blue' ? { x: 72, y: 28 } : { x: 28, y: 72 }, Math.min(1, k))
}

function bakeTrack(raw: PlayerKeyframe[]): PlayerKeyframe[] {
  const sorted = [...raw].sort((a, b) => a.t - b.t || a.x - b.x)
  const merged: PlayerKeyframe[] = []
  for (const frame of sorted) {
    const prev = merged[merged.length - 1]
    if (prev && Math.abs(frame.t - prev.t) < 0.05) {
      prev.x = frame.x
      prev.y = frame.y
      prev.eventId = frame.eventId ?? prev.eventId
      prev.movementType = frame.movementType ?? prev.movementType
      continue
    }
    merged.push({ ...frame })
  }
  const out: PlayerKeyframe[] = []
  merged.forEach((frame, i) => {
    const prev = out[out.length - 1]
    if (!prev) {
      out.push(frame)
      return
    }
    const gap = frame.t - prev.t
    const firstLeg = i === 1
    if (!firstLeg && gap > 2.4) {
      const travel = Math.min(2.2, Math.max(0.8, gap * 0.4))
      const depart = frame.t - travel
      if (depart > prev.t + 0.08) {
        out.push({ t: depart, x: prev.x, y: prev.y, movementType: 'hold' })
      }
    }
    out.push(frame)
  })
  return out
}

export function buildPoseTracks(
  events: SpectatorEvent[],
  duration: number,
  actors: PoseActor[],
): Record<string, PlayerKeyframe[]> {
  const dur = Math.max(1, duration)
  const tracks: Record<string, PlayerKeyframe[]> = {}
  for (const actor of actors) {
    const spawn = laneSpot(actor.side, actor.role)
    const end = actor.side === 'blue' ? { x: 74, y: 26 } : { x: 26, y: 74 }
    const frames: PlayerKeyframe[] = [
      { t: 0, x: spawn.x, y: spawn.y, movementType: 'spawn' },
      { t: Math.min(14, dur * 0.42), ...clampMap(phasePoint(Math.min(14, dur * 0.42), dur, actor.side, actor.role)), movementType: 'rotate' },
      { t: Math.min(22, Math.max(15, dur * 0.68)), ...clampMap(phasePoint(22, dur, actor.side, actor.role)), movementType: 'rotate' },
      { t: dur, ...clampMap(end), movementType: 'recall' },
    ]
    for (const ev of events) {
      if (ev.type === 'caption') continue
      if (ev.type === 'move' && ev.t < 0.2) continue
      if (ev.type === 'move' || ev.type === 'nexus' || isInvolved(ev, actor.id)) {
        const dest = eventDest(ev, actor, dur)
        frames.push({
          t: Math.min(dur, Math.max(0, ev.t)),
          ...clampMap(dest),
          eventId: ev.id,
          movementType: movementOf(ev),
        })
      }
    }
    tracks[actor.id] = bakeTrack(frames)
  }
  return tracks
}

export type SampledPose = {
  x: number
  y: number
  movementType: MovementType
  eventId?: string
}

export function sampleMotion(frames: PlayerKeyframe[] | undefined, t: number, snap = false): SampledPose {
  if (!frames?.length) return { x: 50, y: 50, movementType: 'hold' }
  const first = frames[0]!
  if (t <= first.t) {
    return { x: first.x, y: first.y, movementType: first.movementType ?? 'spawn', eventId: first.eventId }
  }
  const last = frames[frames.length - 1]!
  if (t >= last.t) {
    return { x: last.x, y: last.y, movementType: last.movementType ?? 'recall', eventId: last.eventId }
  }
  let i = 0
  while (i + 1 < frames.length && frames[i + 1]!.t <= t) i += 1
  const a = frames[i]!
  const b = frames[i + 1]!
  const motion = (b.movementType ?? a.movementType ?? 'hold') as MovementType
  const eventId = b.eventId ?? a.eventId
  if (snap || b.t <= a.t) return { ...clampMap({ x: b.x, y: b.y }), movementType: motion, eventId }
  const k = (t - a.t) / (b.t - a.t)
  const eased = k * k * (3 - 2 * k)
  return { ...clampMap(lerpPt(a, b, eased)), movementType: k < 0.12 ? (a.movementType ?? motion) : motion, eventId }
}

export function samplePose(frames: PlayerKeyframe[] | undefined, t: number, snap = false): { x: number; y: number } {
  const pose = sampleMotion(frames, t, snap)
  return { x: pose.x, y: pose.y }
}

/** Recent samples for a follow trail. Empty when reduced motion is on. */
export function poseTrail(
  frames: PlayerKeyframe[] | undefined,
  t: number,
  snap = false,
  steps = 5,
  span = 1.35,
): { x: number; y: number }[] {
  if (snap || !frames?.length || t <= 0.05) return []
  const pts: { x: number; y: number }[] = []
  for (let i = steps; i >= 0; i--) {
    const ti = t - (span * i) / steps
    if (ti < 0) continue
    pts.push(samplePose(frames, ti))
  }
  return pts
}

/** @deprecated use samplePose(buildPoseTracks(...)[id], t) */
export function poseAt(
  t: number,
  duration: number,
  side: 'blue' | 'red',
  role: Role,
  playerId: string,
  events: SpectatorEvent[],
): { x: number; y: number } {
  const tracks = buildPoseTracks(events, duration, [{ id: playerId, role, side }])
  return samplePose(tracks[playerId], t)
}

export function eventsUntil(events: SpectatorEvent[], t: number): SpectatorEvent[] {
  return events.filter((e) => e.t <= t + 0.0001)
}

export function killScoreAt(events: SpectatorEvent[], t: number): { player: number; enemy: number } {
  const score = { player: 0, enemy: 0 }
  for (const ev of events) {
    if (ev.t > t) break
    if (ev.type === 'kill' || ev.type === 'firstBlood') score[ev.team] += 1
  }
  return score
}

export function activeCinematic(events: SpectatorEvent[], t: number, window = 1.6): SpectatorEvent | null {
  let found: SpectatorEvent | null = null
  for (const ev of events) {
    if (ev.t > t) break
    if (!ev.cinematic) continue
    if (t - ev.t <= window) found = ev
  }
  return found
}

export function nextEvent(events: SpectatorEvent[], t: number): SpectatorEvent | null {
  return events.find((e) => e.t > t + 0.05 && e.type !== 'move') ?? null
}

export function prevEvent(events: SpectatorEvent[], t: number): SpectatorEvent | null {
  let last: SpectatorEvent | null = null
  for (const ev of events) {
    if (ev.t >= t - 0.05) break
    if (ev.type === 'move') continue
    last = ev
  }
  return last
}

export function destroyedLandmarks(events: SpectatorEvent[], t: number): Set<string> {
  const out = new Set<string>()
  for (const ev of events) {
    if (ev.t > t) break
    if ((ev.type === 'structure' || ev.type === 'nexus') && ev.landmarkId) out.add(ev.landmarkId)
    if (ev.type === 'objective' && ev.landmarkId && (ev.objective === 'dragon' || ev.objective === 'baron' || ev.objective === 'herald')) {
      out.add(`${ev.landmarkId}:taken`)
    }
  }
  return out
}
