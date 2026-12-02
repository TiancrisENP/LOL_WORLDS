import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { CAREER_CLUBS, type CareerClub } from './careerSim'
import { ROLE_LABEL, ROLES } from './data'
import type { Player, Role } from './types'
import { fetchTeamRosterRows, prefetchPlayerPortraits, type WikiRosterRow } from './wiki'

export type ClubRoster = Partial<Record<Role, string>>

const ROLE_FROM_WIKI: Record<string, Role> = {
  Top: 'TOP',
  Jungle: 'JGL',
  Mid: 'MID',
  Bot: 'ADC',
  Support: 'SUP',
}

/** Leaguepedia `Players.Team` names when they differ from our club label. */
const WIKI_TEAM_ALIASES: Record<string, string[]> = {
  t1: ['T1'],
  gen: ['Gen.G'],
  hle: ['Hanwha Life Esports', 'Hanwha Life'],
  dk: ['Dplus Kia', 'Dplus KIA', 'DWG KIA'],
  kt: ['KT Rolster'],
  drx: ['DRX'],
  ns: ['Nongshim RedForce'],
  bro: ['BRION', 'OKSavingsBank BRION', 'OK BRION'],
  blg: ['Bilibili Gaming'],
  jdg: ['JD Gaming'],
  tes: ['Top Esports'],
  al: ["Anyone's Legend"],
  lng: ['LNG Esports', 'LNG'],
  edg: ['EDward Gaming'],
  ig: ['Invictus Gaming'],
  we: ['Team WE', 'WE'],
  omg: ['Oh My God', 'OMG'],
  g2: ['G2 Esports'],
  fnc: ['Fnatic'],
  mad: ['Movistar KOI', 'MAD Lions KOI', 'MAD Lions'],
  kc: ['Karmine Corp'],
  rge: ['Rogue'],
  vit: ['Team Vitality'],
  c9: ['Cloud9'],
  fly: ['FlyQuest'],
  tl: ['Team Liquid'],
  nrg: ['NRG'],
  dig: ['Dignitas'],
  '100': ['100 Thieves'],
  psg: ['PSG Talon'],
  cfo: ['CTBC Flying Oyster'],
  dcg: ['Deep Cross Gaming'],
  fak: ['Frank Esports'],
  jt: ['J Team', 'JTeam'],
  byg: ['Beyond Gaming'],
  gam: ['GAM Esports'],
  vke: ['Vikings Esports'],
  ces: ['CERBERUS Esports', 'CERBERUS'],
  tw: ['Team Whales'],
  fl: ['Team Flash'],
  mbe: ['MGN Blue Esports'],
  pain: ['paiN Gaming'],
  loud: ['LOUD'],
  furia: ['FURIA'],
  vks: ['Vivo Keyd Stars', 'Vivo Keyd'],
  red: ['RED Canids'],
  intz: ['INTZ'],
  estral: ['Estral Esports'],
  isg: ['Isurus'],
  r7: ['Rainbow7'],
  inf: ['Infinity Esports', 'Infinity'],
  ak: ['All Knights'],
  skarma: ['Six Karma'],
  dfm: ['DetonatioN FocusMe', 'DetonatioN FM'],
  sengoku: ['Sengoku Gaming'],
  shg: ['SoftBank HAWKS', 'SHAKA PLAY HAWKS'],
  axiz: ['AXIZ'],
  bc: ['Burning Core'],
  cga: ['Crest Gaming Act'],
}

const CACHE_KEY = 'mayhem-dle-rosters:v1'
const CACHE_MS = 12 * 60 * 60 * 1000

const rosterCache = new Map<string, ClubRoster | null>()
const rosterListeners = new Map<string, Set<() => void>>()
const wikiTeamToClub = new Map<string, string>()
let rosterFlush: Promise<void> | null = null
let rosterQueue: CareerClub[] = []

for (const club of CAREER_CLUBS) {
  wikiTeamToClub.set(club.name.toLowerCase(), club.id)
  wikiTeamToClub.set(club.short.toLowerCase(), club.id)
  for (const alias of WIKI_TEAM_ALIASES[club.id] ?? []) {
    wikiTeamToClub.set(alias.toLowerCase(), club.id)
  }
}

function addListener(key: string, fn: () => void) {
  let set = rosterListeners.get(key)
  if (!set) {
    set = new Set()
    rosterListeners.set(key, set)
  }
  set.add(fn)
  return () => {
    set!.delete(fn)
    if (set!.size === 0) rosterListeners.delete(key)
  }
}

function emit(id: string) {
  const set = rosterListeners.get(id)
  if (!set) return
  for (const fn of set) fn()
}

function wikiNamesFor(club: CareerClub) {
  return [...new Set([...(WIKI_TEAM_ALIASES[club.id] ?? []), club.name, club.short])]
}

export function starterRoleOf(role: string): Role | null {
  const first = role.split(',')[0]?.trim() ?? ''
  return ROLE_FROM_WIKI[first] ?? null
}

export function parseRosterRows(rows: WikiRosterRow[]): Map<string, ClubRoster> {
  const byClub = new Map<string, ClubRoster>()
  for (const row of rows) {
    const clubId = wikiTeamToClub.get(row.team.toLowerCase())
    const role = starterRoleOf(row.role)
    if (!clubId || !role || !row.id) continue
    const slots = byClub.get(clubId) ?? {}
    if (!slots[role]) slots[role] = row.id
    byClub.set(clubId, slots)
  }
  return byClub
}

function readSession(): Record<string, ClubRoster> {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as { at?: number; rosters?: Record<string, ClubRoster> }
    if (!parsed.at || Date.now() - parsed.at > CACHE_MS || !parsed.rosters) return {}
    return parsed.rosters
  } catch {
    return {}
  }
}

function writeSession() {
  try {
    const rosters: Record<string, ClubRoster> = {}
    for (const [id, slots] of rosterCache) {
      if (slots && Object.keys(slots).length) rosters[id] = slots
    }
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), rosters }))
  } catch {
    /* private mode */
  }
}

function hydrateSession() {
  if (rosterCache.size) return
  const stored = readSession()
  for (const [id, slots] of Object.entries(stored)) rosterCache.set(id, slots)
}

export function getCachedClubRoster(club: { id: string; name?: string; short?: string } | null | undefined) {
  if (!club) return null
  return rosterCache.get(club.id) ?? null
}

export function subscribeClubRoster(club: { id: string } | null | undefined, fn: () => void) {
  if (!club) return () => {}
  return addListener(club.id, fn)
}

function ghostPlayer(club: CareerClub, role: Role, name: string, year: number): Player {
  return {
    id: `${club.short}-${role}-${year}-${name}`.toLowerCase(),
    name,
    role,
    year,
    team: club.name,
    teamShort: club.short,
    region: club.region,
    finish: 'groups',
    laning: 72,
    teamfight: 72,
    mechanics: 72,
    macro: 72,
    mentality: 72,
    style: 'control',
    champs: [],
    note: `${ROLE_LABEL[role]} de ${club.short}`,
  }
}

export function applyRosterNames(
  slots: ClubRoster | null | undefined,
  side: Partial<Record<Role, Player | null | undefined>>,
  you?: Player | null,
  club?: CareerClub | null,
  year?: number,
): Partial<Record<Role, Player>> {
  const out: Partial<Record<Role, Player>> = {}
  for (const role of ROLES) {
    if (you && you.role === role) {
      out[role] = you
      continue
    }
    const live = slots?.[role]
    const base = side[role] ?? null
    if (live && base) out[role] = { ...base, name: live, teamShort: club?.short ?? base.teamShort, team: club?.name ?? base.team }
    else if (live && club) out[role] = ghostPlayer(club, role, live, year ?? 2026)
    else if (base) out[role] = base
  }
  return out
}

async function resolveClubs(clubs: CareerClub[]) {
  hydrateSession()
  const pending = clubs.filter((c) => !rosterCache.has(c.id))
  if (!pending.length) return
  const names = pending.flatMap(wikiNamesFor)
  const { rows, failed } = await fetchTeamRosterRows(names)
  const parsed = parseRosterRows(rows)
  const portraits: Array<{ name: string; teamShort?: string }> = []
  for (const club of pending) {
    const slots = parsed.get(club.id)
    if (slots && Object.keys(slots).length) {
      rosterCache.set(club.id, slots)
      emit(club.id)
      for (const name of Object.values(slots)) {
        if (name) portraits.push({ name, teamShort: club.short })
      }
    } else if (!failed) {
      rosterCache.set(club.id, null)
      emit(club.id)
    }
  }
  writeSession()
  if (portraits.length) void prefetchPlayerPortraits(portraits)
}

export async function prefetchClubRosters(clubs: Array<CareerClub | null | undefined>) {
  const list = clubs.filter((c): c is CareerClub => Boolean(c))
  if (!list.length) return
  rosterQueue.push(...list)
  if (!rosterFlush) {
    rosterFlush = Promise.resolve()
      .then(async () => {
        while (rosterQueue.length) {
          const seen = new Map<string, CareerClub>()
          for (const club of rosterQueue.splice(0)) seen.set(club.id, club)
          await resolveClubs([...seen.values()])
        }
      })
      .finally(() => {
        rosterFlush = null
      })
  }
  await rosterFlush
}

export function useClubRoster(club: CareerClub | null | undefined) {
  const id = club?.id ?? ''
  const subscribe = useCallback((fn: () => void) => subscribeClubRoster(club, fn), [id])
  const getSnapshot = useCallback(() => getCachedClubRoster(club), [id])
  const roster = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  useEffect(() => {
    if (club) void prefetchClubRosters([club])
  }, [id])
  return roster
}
