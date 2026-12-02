import type { Difficulty, RunRecord, Style } from './types'

export const HALL_KEY = 'mayhem-dle-hall'
export const CLUB_KEY = 'mayhem-dle-club'

export type ClubIdentity = {
  name: string
  tag: string
  color: string
  identity: Style
  difficulty: Difficulty
}

export function loadClub(): ClubIdentity | null {
  try {
    const raw = localStorage.getItem(CLUB_KEY)
    if (!raw) return null
    const club = JSON.parse(raw) as ClubIdentity
    if (!club?.name || !club?.tag) return null
    return club
  } catch {
    return null
  }
}

export function saveClub(club: ClubIdentity) {
  localStorage.setItem(
    CLUB_KEY,
    JSON.stringify({
      name: club.name.trim() || 'Mayhem',
      tag: (club.tag.trim() || 'MYM').slice(0, 4).toUpperCase(),
      color: club.color,
      identity: club.identity,
      difficulty: club.difficulty,
    }),
  )
}

export function loadHall(): RunRecord[] {
  try {
    const raw = localStorage.getItem(HALL_KEY)
    return raw ? (JSON.parse(raw) as RunRecord[]) : []
  } catch {
    return []
  }
}

export function saveHall(run: RunRecord) {
  const hall = [run, ...loadHall().filter((h) => h.id !== run.id)].slice(0, 24)
  localStorage.setItem(HALL_KEY, JSON.stringify(hall))
}
