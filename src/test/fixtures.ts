import { CAREER_CLUBS, hydrateCareer, initialCareer, type CareerState, type SeasonLog } from '../careerSim'
import { identityOf, initialState } from '../engine'
import { COACHES, PATCHES, ROLES, TEAMS } from '../data'
import type { GameState, Player, Role, RunRecord } from '../types'

export function youPlayer(ovr = 70): Player {
  return {
    id: 'you-probe',
    name: 'Probe',
    role: 'MID',
    year: 2026,
    team: 'T1',
    teamShort: 'T1',
    region: 'LCK',
    finish: 'groups',
    laning: ovr,
    teamfight: ovr,
    mechanics: ovr,
    macro: ovr,
    mentality: ovr,
    style: 'carry',
    champs: ['Azir'],
    note: '',
  }
}

export function seasonLog(orgShort: string, year: number, extras: Partial<SeasonLog> = {}): SeasonLog {
  return {
    year,
    org: orgShort,
    orgShort,
    orgColor: '#e2012d',
    age: 18 + (year - 2026),
    ovr: 80,
    ovrDelta: 0,
    spring: { wins: 12, losses: 6, finish: 'Semis', champion: false },
    summer: { wins: 12, losses: 6, finish: 'Semis', champion: false },
    msi: 'No clasificó',
    worlds: 'No clasificó',
    titles: [],
    games: 30,
    kills: 60,
    deaths: 40,
    assists: 70,
    performance: 0.5,
    ...extras,
  }
}

export function playingCareer(stage: CareerState['stage'] = 'spring'): CareerState {
  const state = initialCareer(7)
  state.stage = stage
  state.you = youPlayer(72)
  state.club = CAREER_CLUBS.find((c) => c.id === 't1') ?? CAREER_CLUBS[0]
  state.region = 'LCK'
  state.teammates = []
  hydrateCareer(state)
  return state
}

export function fullRoster(): Partial<Record<Role, Player>> {
  const roster: Partial<Record<Role, Player>> = {}
  const locked = new Set<string>()
  for (const team of TEAMS) {
    for (const p of team.players) {
      const key = identityOf(p)
      if (roster[p.role] || locked.has(key)) continue
      roster[p.role] = p
      locked.add(key)
    }
    if (ROLES.every((role) => roster[role])) break
  }
  return roster
}

export function playingGm(stage: GameState['stage'] = 'draftTeam', seed = 9): GameState {
  const state = initialState(seed)
  state.stage = stage
  state.teamName = 'Mayhem'
  state.teamTag = 'MYM'
  if (stage !== 'hub' && stage !== 'setup' && stage !== 'draftTeam') state.roster = fullRoster()
  return state
}

export function patchedState(seed = 9): GameState {
  const state = initialState(seed)
  state.stage = 'patch'
  state.roster = fullRoster()
  state.coach = COACHES[0]
  state.patch = PATCHES[0]
  return state
}

export class MemoryStore {
  private readonly data = new Map<string, string>()
  getItem(key: string) {
    return this.data.get(key) ?? null
  }
  setItem(key: string, value: string) {
    this.data.set(key, value)
  }
  removeItem(key: string) {
    this.data.delete(key)
  }
}

export function sampleRun(id: string, date: string, extras: Partial<RunRecord> = {}): RunRecord {
  return {
    id,
    date,
    teamName: 'Mayhem',
    teamTag: 'MYM',
    roster: [],
    coach: 'kkOma',
    result: 'Swiss 1-3',
    trophy: false,
    mvp: 'Probe',
    recap: 'Eliminados en Swiss',
    exit: 'swiss',
    path: ['Swiss 1-3'],
    ...extras,
  }
}
