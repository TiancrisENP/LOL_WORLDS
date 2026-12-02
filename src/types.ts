export type Role = 'TOP' | 'JGL' | 'MID' | 'ADC' | 'SUP'
export type Region =
  | 'LCK'
  | 'LPL'
  | 'LEC'
  | 'LCS'
  | 'PCS'
  | 'VCS'
  | 'CBLOL'
  | 'LLA'
  | 'LJL'
  | 'LMS'
  | 'INT'
export type Finish =
  | 'champion'
  | 'finalist'
  | 'semis'
  | 'quarters'
  | 'groups'
  | 'playin'
export type Style = 'aggressive' | 'control' | 'carry' | 'utility' | 'tempo'
export type Difficulty = 'classic' | 'veteran' | 'chaos'
export type DraftPlan = 'early' | 'scaling' | 'flex' | 'target'
export type PrepId = 'scout' | 'rest' | 'scrim' | 'vod' | 'hype'
export type CallId = 'force' | 'slow' | 'split' | 'baron'
export type Side = 'blue' | 'red'
export type Stage =
  | 'hub'
  | 'setup'
  | 'draftTeam'
  | 'draftPlayer'
  | 'coach'
  | 'bootcamp'
  | 'patch'
  | 'draw'
  | 'playin'
  | 'swiss'
  | 'knockout'
  | 'eliminated'
  | 'champion'

export interface Player {
  id: string
  name: string
  role: Role
  year: number
  team: string
  teamShort: string
  region: Region
  finish: Finish
  laning: number
  teamfight: number
  mechanics: number
  macro: number
  mentality: number
  style: Style
  champs: string[]
  note: string
  award?: string
}

export interface TeamMeta {
  host: string
  seed: string
  record: string
  path: string
  story: string
  honors: string[]
  players: Record<string, { note: string; award?: string }>
}

export interface HistoricTeam {
  id: string
  name: string
  short: string
  year: number
  region: Region
  finish: Finish
  color: string
  players: Player[]
  host: string
  seed: string
  record: string
  path: string
  story: string
  honors: string[]
}

export interface Coach {
  id: string
  name: string
  org: string
  year: number
  draft: number
  mentality: number
  macro: number
  early: number
  adapt: number
  blurb: string
}

export type PatchChange = 'buff' | 'nerf' | 'meta'

export interface PatchNote {
  champ: string
  change: PatchChange
  text: string
}

export interface PatchMetaPick {
  role: Role
  champ: string
  tier: 'S' | 'A' | 'B'
}

export interface Patch {
  id: string
  name: string
  tag: string
  blurb: string
  champs: string[]
  favors: Style
  notes: PatchNote[]
  meta: PatchMetaPick[]
}

export interface BootcampPick {
  id: string
  title: string
  blurb: string
}

export interface MayhemTeam {
  id: string
  name: string
  tag: string
  color: string
  players: Player[]
  coach: Coach | null
  isPlayer: boolean
  threat: number
}

export interface GameEvent {
  minute: number
  text: string
  tone: 'good' | 'bad' | 'neutral' | 'epic'
}

export interface Kda {
  kills: number
  deaths: number
  assists: number
}

export interface SeasonKda extends Kda {
  games: number
}

export interface PlayerGameStats extends Kda {
  playerId: string
  name: string
  role: Role
  team: 'player' | 'enemy'
  year: number
  teamShort: string
}

export interface GameResult {
  winnerId: string
  duration: number
  events: GameEvent[]
  potg: string
  scoreLine: string
  killScore: string
  stats: PlayerGameStats[]
}

export interface CallMoment {
  minute: number
  text: string
  scores: Record<CallId, number>
  hint: CallId | null
}

export interface CrisisOption {
  id: string
  title: string
  blurb: string
}

export interface Crisis {
  id: string
  title: string
  blurb: string
  options: CrisisOption[]
}

export interface SeriesBonus {
  early: number
  macro: number
  mental: number
  scout: number
}

export interface SeriesState {
  bestOf: 1 | 3 | 5
  playerScore: number
  enemyScore: number
  games: GameResult[]
  plan: DraftPlan
  bans: string[]
  picks: string[]
  timeoutUsed: boolean
  momentum: 'player' | 'enemy' | 'even'
  phase: 'camp' | 'prep' | 'call' | 'live' | 'crisis' | 'done'
  liveEvents: GameEvent[]
  liveMinute: number
  side: Side
  shotcaller: string | null
  funnel: string | null
  scouted: boolean
  prepOptions: PrepId[]
  prepTaken: PrepId | null
  seriesBonus: SeriesBonus
  pendingCall: CallMoment | null
  pendingCrisis: Crisis | null
  callMade: CallId | null
  autoPicked: boolean
}

export interface Matchup {
  id: string
  label: string
  stage: 'playin' | 'swiss' | 'qf' | 'sf' | 'finals'
  opponent: MayhemTeam | null
  series: SeriesState | null
  outcome: 'win' | 'loss' | null
}

export type CareerExit = 'playin' | 'swiss' | 'quarters' | 'semis' | 'finalist' | 'champion'

export interface CareerKda {
  name: string
  role: Role
  kills: number
  deaths: number
  assists: number
}

export interface RunRecord {
  id: string
  date: string
  teamName: string
  teamTag?: string
  roster: Player[]
  coach: string
  result: string
  trophy: boolean
  mvp: string
  recap: string
  exit: CareerExit
  path: string[]
  difficulty?: Difficulty
  kda?: CareerKda[]
}

export interface CareerStats {
  runs: number
  trophies: number
  bestFinish: CareerExit | null
  streak: number
  bestStreak: number
  exits: Record<CareerExit, number>
  lastRun: {
    teamName: string
    result: string
    mvp: string
    exit: CareerExit
    date: string
  } | null
}

export interface GameState {
  stage: Stage
  difficulty: Difficulty
  teamName: string
  teamTag: string
  color: string
  identity: Style
  seed: number
  rerolls: number
  rerollsStart: number
  coachRerolls: number
  draftRound: number
  roster: Partial<Record<Role, Player>>
  usedTeamIds: string[]
  offeredTeams: HistoricTeam[]
  selectedDraftTeam: HistoricTeam | null
  offeredCoaches: Coach[]
  coach: Coach | null
  spinning: boolean
  bootcampDay: number
  bootcampOptions: BootcampPick[]
  bootcampLog: string[]
  bonuses: {
    synergy: number
    mental: number
    macro: number
    early: number
    pool: number
    clutch: number
    regionEdge: Partial<Record<Region, number>>
  }
  form: Record<string, number>
  fatigue: number
  timeoutsLeft: number
  patch: Patch | null
  prestige: number
  worldsSeed: number
  needsPlayin: boolean
  swissWins: number
  swissLosses: number
  swissLog: string[]
  matchQueue: Matchup[]
  currentMatch: Matchup | null
  path: string[]
  mvp: string
  recap: string
  seasonKda: Record<string, SeasonKda>
}
