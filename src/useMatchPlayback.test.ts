import { describe, expect, it } from 'vitest'
import { buildMatchTape } from './matchTape'
import {
  MATCH_MS_PER_MINUTE,
  advancePlayback,
  initialPlayback,
  seekPlayback,
  stepEvent,
} from './useMatchPlayback'
import type { GameResult, PlayerGameStats, Role } from './types'

function row(id: string, role: Role, team: PlayerGameStats['team'], k: number, d: number): PlayerGameStats {
  return {
    playerId: id,
    name: id,
    role,
    team,
    year: 2017,
    teamShort: 'X',
    kills: k,
    deaths: d,
    assists: 1,
  }
}

const sample: GameResult = {
  winnerId: 'player',
  duration: 24,
  events: [{ minute: 10, text: 'Visión de Gorilla: el engage es gratis.', tone: 'good' }],
  potg: 'mid',
  scoreLine: 'VICTORIA',
  killScore: '8-5',
  stats: [
    row('p-top', 'TOP', 'player', 1, 1),
    row('p-jgl', 'JGL', 'player', 2, 1),
    row('p-mid', 'MID', 'player', 3, 1),
    row('p-adc', 'ADC', 'player', 2, 1),
    row('p-sup', 'SUP', 'player', 0, 1),
    row('e-top', 'TOP', 'enemy', 1, 2),
    row('e-jgl', 'JGL', 'enemy', 1, 2),
    row('e-mid', 'MID', 'enemy', 1, 2),
    row('e-adc', 'ADC', 'enemy', 1, 1),
    row('e-sup', 'SUP', 'enemy', 1, 1),
  ],
}

describe('advancePlayback', () => {
  it('does not move while paused', () => {
    const paused = { ...initialPlayback(), playing: false, t: 5 }
    expect(advancePlayback(paused, 800, 24).t).toBe(5)
  })

  it('advances one game minute per 800ms at 1x', () => {
    const next = advancePlayback(initialPlayback(), MATCH_MS_PER_MINUTE, 24)
    expect(next.t).toBeCloseTo(1, 5)
    const fast = advancePlayback({ ...initialPlayback(), speed: 4 }, MATCH_MS_PER_MINUTE, 24)
    expect(fast.t).toBeCloseTo(4, 5)
  })

  it('stops at duration without overshooting', () => {
    const end = advancePlayback({ ...initialPlayback(), t: 23.9, playing: true }, 5000, 24)
    expect(end.t).toBe(24)
    expect(end.playing).toBe(false)
  })
})

describe('seek and step', () => {
  const tape = buildMatchTape(sample)

  it('clamps seek and pauses at the end', () => {
    expect(seekPlayback(initialPlayback(), -4, 24).t).toBe(0)
    const end = seekPlayback(initialPlayback(), 99, 24)
    expect(end.t).toBe(24)
    expect(end.playing).toBe(false)
  })

  it('steps to the next and previous non-move events in order', () => {
    const first = stepEvent(initialPlayback(), tape, 1)
    expect(first.t).toBeGreaterThan(0)
    const again = stepEvent(first, tape, 1)
    expect(again.t).toBeGreaterThanOrEqual(first.t)
    const back = stepEvent(again, tape, -1)
    expect(back.t).toBeLessThanOrEqual(again.t)
  })
})
