import type { Role } from './types'

export const RIFT_ROLES: Role[] = ['TOP', 'JGL', 'MID', 'ADC', 'SUP']

/** Blue-side laning spots on a bottom-left / top-right rift. */
export const BLUE_SPOT: Record<Role, { x: number; y: number }> = {
  TOP: { x: 18, y: 22 },
  JGL: { x: 31, y: 48 },
  MID: { x: 40, y: 58 },
  ADC: { x: 74, y: 82 },
  SUP: { x: 58, y: 76 },
}

/** Red-side laning spots. */
export const RED_SPOT: Record<Role, { x: number; y: number }> = {
  TOP: { x: 26, y: 12 },
  JGL: { x: 70, y: 34 },
  MID: { x: 58, y: 42 },
  ADC: { x: 84, y: 70 },
  SUP: { x: 76, y: 60 },
}

/** Where each lane meets during a map clash. */
export const CLASH_SPOT: Record<Role, { x: number; y: number }> = {
  TOP: { x: 22, y: 16 },
  JGL: { x: 50, y: 40 },
  MID: { x: 49, y: 50 },
  ADC: { x: 79, y: 76 },
  SUP: { x: 67, y: 68 },
}

export const SHOW_SPOT: Record<Role, { x: number; y: number }> = {
  TOP: { x: 20, y: 24 },
  JGL: { x: 32, y: 48 },
  MID: { x: 48, y: 52 },
  ADC: { x: 80, y: 80 },
  SUP: { x: 62, y: 72 },
}

export type SpectatorZone = 'top' | 'mid' | 'bot' | 'jgl' | 'river' | 'dragon' | 'baron' | 'base'

export const ZONE_SPOT: Record<SpectatorZone, { x: number; y: number }> = {
  top: { x: 22, y: 16 },
  mid: { x: 49, y: 50 },
  bot: { x: 79, y: 76 },
  jgl: { x: 50, y: 40 },
  river: { x: 50, y: 48 },
  dragon: { x: 68, y: 66 },
  baron: { x: 28, y: 30 },
  base: { x: 16, y: 84 },
}

export const RED_BASE = { x: 84, y: 16 }

export type LandmarkKind = 'tower' | 'inhib' | 'nexus' | 'dragon' | 'baron' | 'herald'

export interface Landmark {
  id: string
  kind: LandmarkKind
  x: number
  y: number
  side?: 'blue' | 'red'
  lane?: 'top' | 'mid' | 'bot'
}

export const LANDMARKS: Landmark[] = [
  { id: 'blue-nexus', kind: 'nexus', x: 14, y: 86, side: 'blue' },
  { id: 'red-nexus', kind: 'nexus', x: 86, y: 14, side: 'red' },
  { id: 'blue-inhib-top', kind: 'inhib', x: 16, y: 36, side: 'blue', lane: 'top' },
  { id: 'blue-inhib-mid', kind: 'inhib', x: 28, y: 72, side: 'blue', lane: 'mid' },
  { id: 'blue-inhib-bot', kind: 'inhib', x: 36, y: 84, side: 'blue', lane: 'bot' },
  { id: 'red-inhib-top', kind: 'inhib', x: 64, y: 16, side: 'red', lane: 'top' },
  { id: 'red-inhib-mid', kind: 'inhib', x: 72, y: 28, side: 'red', lane: 'mid' },
  { id: 'red-inhib-bot', kind: 'inhib', x: 84, y: 64, side: 'red', lane: 'bot' },
  { id: 'blue-t1-top', kind: 'tower', x: 18, y: 28, side: 'blue', lane: 'top' },
  { id: 'blue-t1-mid', kind: 'tower', x: 36, y: 64, side: 'blue', lane: 'mid' },
  { id: 'blue-t1-bot', kind: 'tower', x: 64, y: 82, side: 'blue', lane: 'bot' },
  { id: 'red-t1-top', kind: 'tower', x: 28, y: 18, side: 'red', lane: 'top' },
  { id: 'red-t1-mid', kind: 'tower', x: 64, y: 36, side: 'red', lane: 'mid' },
  { id: 'red-t1-bot', kind: 'tower', x: 82, y: 72, side: 'red', lane: 'bot' },
  { id: 'dragon', kind: 'dragon', x: 68, y: 66 },
  { id: 'baron', kind: 'baron', x: 28, y: 30 },
  { id: 'herald', kind: 'herald', x: 28, y: 30 },
]

export function roleLane(role: Role): SpectatorZone {
  if (role === 'TOP') return 'top'
  if (role === 'MID') return 'mid'
  if (role === 'JGL') return 'jgl'
  return 'bot'
}

export function lerpPt(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number,
): { x: number; y: number } {
  const k = t < 0 ? 0 : t > 1 ? 1 : t
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}

export function laneSpot(side: 'blue' | 'red', role: Role) {
  return side === 'blue' ? BLUE_SPOT[role] : RED_SPOT[role]
}

export function baseSpot(side: 'blue' | 'red') {
  return side === 'blue' ? ZONE_SPOT.base : RED_BASE
}

/** Rest pose by game clock: laning, river, then grouping. */
export function restPose(
  t: number,
  duration: number,
  side: 'blue' | 'red',
  role: Role,
): { x: number; y: number } {
  const lane = laneSpot(side, role)
  const clash = CLASH_SPOT[role]
  const late = side === 'blue' ? { x: 58, y: 42 } : { x: 42, y: 58 }
  const end = duration <= 0 ? 1 : t / duration
  if (t < 14) return lane
  if (t < 22) return lerpPt(lane, clash, (t - 14) / 8)
  return lerpPt(clash, late, Math.min(1, (end - 22 / Math.max(duration, 1)) / 0.45))
}
