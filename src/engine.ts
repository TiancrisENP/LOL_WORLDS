import { saveClub } from './clubStorage'
import { BOOTCAMP, COACHES, PATCHES, ROLES, TEAMS } from './data'
import { identityOf, mulberry32, pickN } from './rng'
import type {
  BootcampPick,
  CallId,
  CallMoment,
  Coach,
  Crisis,
  Difficulty,
  DraftPlan,
  Finish,
  GameEvent,
  GameResult,
  GameState,
  HistoricTeam,
  Matchup,
  MayhemTeam,
  Player,
  CareerExit,
  PlayerGameStats,
  PrepId,
  Role,
  RunRecord,
  SeasonKda,
  SeriesState,
  Side,
  Stage,
  Style,
} from './types'

export type { GameState } from './types'
export { identityOf, mulberry32, pickN } from './rng'
export {
  CLUB_KEY,
  HALL_KEY,
  loadClub,
  loadHall,
  saveClub,
  saveHall,
  type ClubIdentity,
} from './clubStorage'

const FINISH_SCORE: Record<Finish, number> = {
  champion: 12,
  finalist: 8,
  semis: 5,
  quarters: 3,
  groups: 1,
  playin: 0,
}

export function variantYears(player: Pick<Player, 'name'>): number[] {
  const key = identityOf(player)
  return [
    ...new Set(
      TEAMS.flatMap((t) => t.players)
        .filter((p) => identityOf(p) === key)
        .map((p) => p.year),
    ),
  ].sort((a, b) => a - b)
}

export function overall(p: Player): number {
  const w =
    p.role === 'TOP'
      ? [1.15, 1, 1, 1, 0.9]
      : p.role === 'JGL'
        ? [0.75, 1.1, 0.95, 1.25, 1]
        : p.role === 'MID'
          ? [1.2, 1, 1.2, 1, 1]
          : p.role === 'ADC'
            ? [1.1, 1.2, 1.2, 0.75, 1]
            : [0.8, 1.2, 0.85, 1.2, 1.1]
  const vals = [p.laning, p.teamfight, p.mechanics, p.macro, p.mentality]
  const sum = vals.reduce((s, v, i) => s + v * w[i], 0)
  const den = w.reduce((s, v) => s + v, 0)
  return sum / den + FINISH_SCORE[p.finish] * 0.35
}

export function rosterList(state: GameState): Player[] {
  return ROLES.map((r) => state.roster[r]).filter((p): p is Player => Boolean(p))
}

export function synergyScore(players: Player[]): {
  total: number
  notes: string[]
} {
  const notes: string[] = []
  let total = 0
  if (players.length < 2) return { total, notes }

  const years = new Set(players.map((p) => p.year))
  const regions = new Set(players.map((p) => p.region))
  const orgs = new Set(players.map((p) => p.teamShort))
  const styles = new Set(players.map((p) => p.style))

  if (years.size === 1) {
    total += 8
    notes.push('Misma era: química instantánea')
  } else if (years.size >= 4) {
    total += 5
    notes.push('Mayhem total: caos creativo, comunicación irregular')
  } else {
    total += 2
    notes.push('Eras mixtas')
  }

  if (regions.size === 1) {
    total += 6
    notes.push(`Bloque ${players[0].region}: mismo idioma, mismo server`)
  } else if (regions.size >= 3) {
    total += 3
    notes.push('All-stars mundial: talento, jet lag cultural')
  }

  if (orgs.size === 1) {
    total += 5
    notes.push('Misma organización a través del tiempo')
  }

  const champs = players.flatMap((p) => p.champs)
  const unique = new Set(champs)
  if (unique.size >= champs.length - 1) {
    total += 3
    notes.push('Champion pools que no se pisan')
  }

  if (styles.has('control') && styles.has('aggressive')) {
    total += 2
    notes.push('Balance agresivo / control')
  }
  if ([...players].filter((p) => p.style === 'carry').length >= 3) {
    total -= 2
    notes.push('Demasiadas bocas que alimentar')
  }

  const legends = players.filter((p) => overall(p) >= 93).length
  if (legends >= 3) {
    total += 4
    notes.push('Locker room de Hall of Fame')
  }

  return { total, notes }
}

export function playerPickable(state: GameState, player: Player): boolean {
  if (state.roster[player.role]) return false
  const key = identityOf(player)
  return !rosterList(state).some((p) => identityOf(p) === key)
}

function teamHasPickable(state: GameState, team: HistoricTeam): boolean {
  return team.players.some((p) => playerPickable(state, p))
}

/*
 * Fórmula de poder (GM). El coach y el bootcamp no comparten ejes.
 *
 * playerPower =
 *   overall
 *   + form
 *   + ajuste de parche (pool / estilo)
 *   + bootcamp.mental * mentality/100
 *   + bootcamp.macro  * macro/100
 *
 * teamPower =
 *   avg(playerPower)
 *   + (sinergia + bootcamp.synergy) * 0.4
 *   + (draft + mentality + macro + early + adapt) / 8   // coach, una sola vez
 *   + bootcamp.early * 0.25
 *   - fatigue * 0.85
 *
 * PICK_COACH no copia stats a bonuses. regionEdge, clutch y pool siguen aparte.
 */
export function playerPower(p: Player, state: GameState): number {
  let n = overall(p)
  n += state.form[p.id] ?? 0
  if (state.patch) {
    const hits = p.champs.filter((c) => state.patch!.champs.includes(c)).length
    n += hits * 1.4 + (hits === 0 ? -state.bonuses.pool * 0.2 : state.bonuses.pool * 0.35)
    if (p.style === state.patch.favors) n += 1.5
  }
  n += state.bonuses.mental * (p.mentality / 100)
  n += state.bonuses.macro * (p.macro / 100)
  return n
}

export function teamPower(players: Player[], state: GameState, coach: Coach | null, asPlayer: boolean) {
  if (!players.length) return { total: 50, parts: { raw: 0, syn: 0, coach: 0, bonus: 0 } }
  const raw = players.reduce((s, p) => s + (asPlayer ? playerPower(p, state) : overall(p)), 0) / players.length
  const syn = asPlayer ? state.bonuses.synergy + synergyScore(players).total : synergyScore(players).total
  let coachN = 0
  if (coach) {
    coachN = (coach.draft + coach.mentality + coach.macro + coach.early + coach.adapt) / 8
  }
  const bonus = asPlayer ? state.bonuses.early * 0.25 - state.fatigue * 0.85 : 0
  const total = raw + syn * 0.4 + coachN + bonus
  return { total, parts: { raw, syn, coach: coachN, bonus } }
}

function playerTeam(state: GameState): MayhemTeam {
  return {
    id: 'player',
    name: state.teamName,
    tag: state.teamTag,
    color: state.color,
    players: rosterList(state),
    coach: state.coach,
    isPlayer: true,
    threat: 0,
  }
}

function opponentFromPlayers(
  id: string,
  name: string,
  tag: string,
  color: string,
  players: Player[],
  coach: Coach | null,
  threat: number,
): MayhemTeam {
  return { id, name, tag, color, players, coach, isPlayer: false, threat }
}

function scalePlayers(players: Player[], factor: number): Player[] {
  return players.map((p) => ({
    ...p,
    laning: clamp(p.laning * factor, 68, 99),
    teamfight: clamp(p.teamfight * factor, 68, 99),
    mechanics: clamp(p.mechanics * factor, 68, 99),
    macro: clamp(p.macro * factor, 68, 99),
    mentality: clamp(p.mentality * factor, 68, 99),
  }))
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n))
}

function openForRole(teams: HistoricTeam[], role: Role, used: Set<string>, locked: Set<string>) {
  return teams.flatMap((t) =>
    t.players.filter((p) => p.role === role && !used.has(p.id) && !locked.has(identityOf(p))),
  )
}

function randomOpponent(
  rng: () => number,
  used: Set<string>,
  locked: Set<string>,
  factor: number,
  label: string,
  threat: number,
): MayhemTeam {
  const pool = TEAMS.filter((t) => !used.has(t.id))
  const teams = pickN(pool.length ? pool : TEAMS, 5, rng)
  const players: Player[] = []
  for (const role of ROLES) {
    const options = openForRole(teams, role, used, locked).sort((a, b) => overall(b) - overall(a))
    const fallback = openForRole(TEAMS, role, used, locked)
    const poolForRole = options.length ? options : fallback
    const window = threat >= 22 ? Math.min(2, poolForRole.length) : threat >= 14 ? Math.min(3, poolForRole.length) : poolForRole.length
    const p = poolForRole[Math.floor(rng() * Math.max(1, window))] ?? TEAMS[0].players.find((x) => x.role === role)!
    players.push(p)
    used.add(p.id)
    locked.add(identityOf(p))
  }
  const coach = COACHES[Math.floor(rng() * COACHES.length)]
  const years = players.map((p) => p.year)
  const a = Math.min(...years)
  const b = Math.max(...years)
  const tag = Array.from(new Set(players.map((p) => p.teamShort))).slice(0, 2).join('/')
  return opponentFromPlayers(
    `opp-${label}-${Math.floor(rng() * 1e6)}`,
    `${tag} ${a === b ? a : `${a}–${b}`}`,
    tag.slice(0, 5),
    TEAMS.find((t) => t.players.some((x) => x.id === players[0].id))?.color ?? '#c9a227',
    scalePlayers(players, factor),
    coach,
    threat,
  )
}

function difficultyMult(d: Difficulty) {
  if (d === 'veteran') return 1.12
  if (d === 'chaos') return 1.08
  return 1.06
}

const PREP_IDS: PrepId[] = ['scout', 'rest', 'scrim', 'vod', 'hype']

function stageThreat(stage: Matchup['stage'], difficulty: Difficulty, swissIndex = 0) {
  const extra = difficulty === 'veteran' ? 5 : difficulty === 'chaos' ? 3 : 1
  if (stage === 'playin') return 6 + extra
  if (stage === 'swiss') return 9 + swissIndex * 2.5 + extra
  if (stage === 'qf') return 16 + extra
  if (stage === 'sf') return 22 + extra
  return 28 + extra
}

export function prestigeOf(state: GameState): number {
  const list = rosterList(state)
  if (!list.length) return 50
  const raw = list.reduce((s, p) => s + overall(p), 0) / list.length
  return raw + synergyScore(list).total * 0.3 + (state.coach ? 2 : 0)
}

export function initialState(seed = Date.now()): GameState {
  return {
    stage: 'hub',
    difficulty: 'classic',
    teamName: 'Mayhem',
    teamTag: 'MYM',
    color: '#c9a227',
    identity: 'tempo',
    seed,
    rerolls: 3,
    rerollsStart: 3,
    coachRerolls: 1,
    draftRound: 1,
    roster: {},
    usedTeamIds: [],
    offeredTeams: [],
    selectedDraftTeam: null,
    offeredCoaches: [],
    coach: null,
    spinning: false,
    bootcampDay: 1,
    bootcampOptions: [],
    bootcampLog: [],
    bonuses: {
      synergy: 0,
      mental: 0,
      macro: 0,
      early: 0,
      pool: 0,
      clutch: 0,
      regionEdge: {},
    },
    form: {},
    fatigue: 0,
    timeoutsLeft: 2,
    patch: null,
    prestige: 0,
    worldsSeed: 8,
    needsPlayin: false,
    swissWins: 0,
    swissLosses: 0,
    swissLog: [],
    matchQueue: [],
    currentMatch: null,
    path: [],
    mvp: '',
    recap: '',
    seasonKda: {},
  }
}

const STAGES: ReadonlySet<Stage> = new Set([
  'hub',
  'setup',
  'draftTeam',
  'draftPlayer',
  'coach',
  'bootcamp',
  'patch',
  'draw',
  'playin',
  'swiss',
  'knockout',
  'eliminated',
  'champion',
])

function finiteNumber(value: unknown, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

/** Fill missing GM fields so an older save can resume. */
export function hydrateGameState(input: GameState): GameState {
  const raw = structuredClone(input)
  const seed = finiteNumber(raw.seed, Date.now())
  const base = initialState(seed)
  const next: GameState = { ...base, ...raw, seed }
  if (!STAGES.has(next.stage)) next.stage = 'hub'
  if (next.difficulty !== 'classic' && next.difficulty !== 'veteran' && next.difficulty !== 'chaos') {
    next.difficulty = 'classic'
  }
  next.spinning = false
  next.teamName = typeof raw.teamName === 'string' && raw.teamName ? raw.teamName : base.teamName
  next.teamTag = typeof raw.teamTag === 'string' && raw.teamTag ? raw.teamTag : base.teamTag
  next.color = typeof raw.color === 'string' && raw.color ? raw.color : base.color
  next.identity = raw.identity ?? base.identity
  next.rerolls = finiteNumber(raw.rerolls, base.rerolls)
  next.rerollsStart = finiteNumber(raw.rerollsStart, base.rerollsStart)
  next.coachRerolls = finiteNumber(raw.coachRerolls, base.coachRerolls)
  next.draftRound = finiteNumber(raw.draftRound, base.draftRound)
  next.roster = raw.roster && typeof raw.roster === 'object' ? raw.roster : {}
  next.usedTeamIds = Array.isArray(raw.usedTeamIds) ? raw.usedTeamIds : []
  next.offeredTeams = Array.isArray(raw.offeredTeams) ? raw.offeredTeams : []
  next.offeredCoaches = Array.isArray(raw.offeredCoaches) ? raw.offeredCoaches : []
  next.bootcampOptions = Array.isArray(raw.bootcampOptions) ? raw.bootcampOptions : []
  next.bootcampLog = Array.isArray(raw.bootcampLog) ? raw.bootcampLog : []
  next.swissLog = Array.isArray(raw.swissLog) ? raw.swissLog : []
  next.matchQueue = Array.isArray(raw.matchQueue) ? raw.matchQueue : []
  next.path = Array.isArray(raw.path) ? raw.path : []
  next.form = raw.form && typeof raw.form === 'object' ? raw.form : {}
  next.seasonKda = raw.seasonKda && typeof raw.seasonKda === 'object' ? raw.seasonKda : {}
  next.bonuses = {
    synergy: finiteNumber(raw.bonuses?.synergy, 0),
    mental: finiteNumber(raw.bonuses?.mental, 0),
    macro: finiteNumber(raw.bonuses?.macro, 0),
    early: finiteNumber(raw.bonuses?.early, 0),
    pool: finiteNumber(raw.bonuses?.pool, 0),
    clutch: finiteNumber(raw.bonuses?.clutch, 0),
    regionEdge:
      raw.bonuses?.regionEdge && typeof raw.bonuses.regionEdge === 'object' ? { ...raw.bonuses.regionEdge } : {},
  }
  next.fatigue = finiteNumber(raw.fatigue, 0)
  next.timeoutsLeft = finiteNumber(raw.timeoutsLeft, base.timeoutsLeft)
  next.prestige = finiteNumber(raw.prestige, 0)
  next.worldsSeed = finiteNumber(raw.worldsSeed, base.worldsSeed)
  next.swissWins = finiteNumber(raw.swissWins, 0)
  next.swissLosses = finiteNumber(raw.swissLosses, 0)
  next.bootcampDay = finiteNumber(raw.bootcampDay, 1)
  next.needsPlayin = Boolean(raw.needsPlayin)
  next.currentMatch = raw.currentMatch ?? null
  next.selectedDraftTeam = raw.selectedDraftTeam ?? null
  next.coach = raw.coach ?? null
  next.patch = raw.patch ?? null
  next.mvp = typeof raw.mvp === 'string' ? raw.mvp : ''
  next.recap = typeof raw.recap === 'string' ? raw.recap : ''
  return next
}

export function isGameStage(value: unknown): value is Stage {
  return typeof value === 'string' && STAGES.has(value as Stage)
}

function rngOf(state: GameState) {
  state.seed = (state.seed + 0x9e3779b9) >>> 0
  return mulberry32(state.seed)
}

function offerTeams(state: GameState): HistoricTeam[] {
  const rng = rngOf(state)
  const unused = TEAMS.filter((t) => !state.usedTeamIds.includes(t.id) && teamHasPickable(state, t))
  const pool = unused.length
    ? unused
    : TEAMS.filter((t) => teamHasPickable(state, t))
  if (!pool.length) return []
  return pickN(pool, Math.min(3, pool.length), rng)
}

function offerCoaches(state: GameState): Coach[] {
  const rng = rngOf(state)
  return pickN(COACHES, 3, rng)
}

function offerBootcamp(state: GameState): BootcampPick[] {
  const rng = rngOf(state)
  const taken = new Set(state.bootcampLog)
  const pool = BOOTCAMP.filter((b) => !taken.has(b.id))
  return pickN(pool.length >= 3 ? pool : BOOTCAMP, 3, rng)
}

function applyBootcamp(state: GameState, id: string) {
  const pick = BOOTCAMP.find((b) => b.id === id)
  if (!pick) return
  state.bootcampLog.push(id)
  switch (id) {
    case 'synergy':
      state.bonuses.synergy += 4
      break
    case 'mental':
      state.bonuses.mental += 6
      break
    case 'macro':
      state.bonuses.macro += 6
      break
    case 'early':
      state.bonuses.early += 6
      break
    case 'pool':
      state.bonuses.pool += 6
      break
    case 'lck':
      state.bonuses.regionEdge.LCK = (state.bonuses.regionEdge.LCK ?? 0) + 5
      break
    case 'lpl':
      state.bonuses.regionEdge.LPL = (state.bonuses.regionEdge.LPL ?? 0) + 5
      break
    case 'west':
      state.bonuses.regionEdge.LEC = (state.bonuses.regionEdge.LEC ?? 0) + 4
      state.bonuses.regionEdge.LCS = (state.bonuses.regionEdge.LCS ?? 0) + 4
      break
    case 'clutch':
      state.bonuses.mental += 2
      state.bonuses.macro += 1
      state.bonuses.clutch += 5
      break
    case 'rest':
      for (const p of rosterList(state)) {
        state.form[p.id] = (state.form[p.id] ?? 0) + 1.4
      }
      break
  }
}

function matchSlot(id: string, label: string, stage: Matchup['stage']): Matchup {
  return { id, label, stage, opponent: null, series: null, outcome: null }
}

function identityLocks(state: GameState) {
  const used = new Set([...rosterList(state).map((p) => p.id), ...state.usedTeamIds])
  const locked = new Set(rosterList(state).map(identityOf))
  const seen = new Set<string>()
  const absorb = (team: MayhemTeam | null | undefined) => {
    if (!team || seen.has(team.id)) return
    seen.add(team.id)
    for (const p of team.players) {
      used.add(p.id)
      locked.add(identityOf(p))
    }
  }
  for (const match of state.matchQueue) absorb(match.opponent)
  absorb(state.currentMatch?.opponent)
  return { used, locked }
}

function opponentFactor(match: Matchup, difficulty: Difficulty) {
  const mult = difficultyMult(difficulty)
  if (match.stage === 'playin') return 0.98 * mult
  if (match.stage === 'swiss') {
    const i = Math.max(0, Number(match.id.split('-')[1] ?? 1) - 1)
    return [1.0, 1.03, 1.07, 1.11, 1.15][Math.min(i, 4)] * mult
  }
  if (match.stage === 'qf') return 1.14 * mult
  if (match.stage === 'sf') return 1.2 * mult
  return 1.26 * mult
}

function ensureOpponent(state: GameState, match: Matchup) {
  if (match.opponent) return match
  const rng = rngOf(state)
  const { used, locked } = identityLocks(state)
  const swissIndex = match.stage === 'swiss' ? Math.max(0, Number(match.id.split('-')[1] ?? 1) - 1) : 0
  match.opponent = randomOpponent(
    rng,
    used,
    locked,
    opponentFactor(match, state.difficulty),
    match.label,
    stageThreat(match.stage, state.difficulty, swissIndex),
  )
  return match
}

function buildTournament(state: GameState) {
  const prestige = prestigeOf(state)
  state.prestige = prestige
  const seed = prestige >= 92 ? 1 : prestige >= 88 ? 2 : prestige >= 84 ? 3 : prestige >= 80 ? 4 : prestige >= 76 ? 6 : 8
  state.worldsSeed = seed
  state.needsPlayin = seed >= 8 && prestige < 78

  const queue: Matchup[] = []
  if (state.needsPlayin) queue.push(matchSlot('playin', 'Play-In · Eliminatoria', 'playin'))
  ;['Swiss #1', 'Swiss #2', 'Swiss #3', 'Swiss #4', 'Swiss #5'].forEach((n, i) => {
    queue.push(matchSlot(`swiss-${i + 1}`, n, 'swiss'))
  })
  queue.push(matchSlot('qf', 'Cuartos de final', 'qf'))
  queue.push(matchSlot('sf', 'Semifinal', 'sf'))
  queue.push(matchSlot('finals', 'GRAN FINAL', 'finals'))
  state.matchQueue = queue
}

function nextMatch(state: GameState): Matchup | null {
  if (state.needsPlayin && state.swissWins === 0 && state.swissLosses === 0 && !state.path.includes('Play-In')) {
    return state.matchQueue.find((m) => m.stage === 'playin' && !m.series) ?? null
  }
  if (state.swissWins < 3 && state.swissLosses < 3) {
    const idx = state.swissWins + state.swissLosses
    return state.matchQueue.find((m) => m.id === `swiss-${idx + 1}`) ?? null
  }
  if (state.swissLosses >= 3) return null
  if (!state.path.includes('Cuartos')) return state.matchQueue.find((m) => m.stage === 'qf') ?? null
  if (!state.path.includes('Semis')) return state.matchQueue.find((m) => m.stage === 'sf') ?? null
  if (!state.path.includes('Final')) return state.matchQueue.find((m) => m.stage === 'finals') ?? null
  return null
}

function startMatch(state: GameState, match: Matchup) {
  const slot = state.matchQueue.find((m) => m.id === match.id) ?? match
  if (slot.series && slot.opponent) {
    state.currentMatch = slot
    return
  }
  ensureOpponent(state, slot)
  const rng = rngOf(state)
  const list = rosterList(state)
  const bo: 1 | 3 | 5 = slot.stage === 'swiss' ? 1 : slot.stage === 'playin' ? 3 : 5
  const shot = list.slice().sort((a, b) => b.macro - a.macro)[0]
  const funnel = list.slice().sort((a, b) => playerPower(b, state) - playerPower(a, state))[0]
  const series: SeriesState = {
    bestOf: bo,
    playerScore: 0,
    enemyScore: 0,
    games: [],
    plan: state.identity === 'aggressive' ? 'early' : state.identity === 'carry' ? 'scaling' : 'flex',
    bans: [],
    picks: [],
    timeoutUsed: false,
    momentum: 'even',
    phase: 'camp',
    liveEvents: [],
    liveMinute: 0,
    side: rng() > 0.5 ? 'blue' : 'red',
    shotcaller: shot?.id ?? null,
    funnel: funnel?.id ?? null,
    scouted: false,
    prepOptions: pickN(PREP_IDS, 3, rng),
    prepTaken: null,
    seriesBonus: { early: 0, macro: 0, mental: 0, scout: 0 },
    pendingCall: null,
    pendingCrisis: null,
    callMade: null,
    autoPicked: false,
  }
  slot.series = series
  state.currentMatch = slot
}

function liveOpponent(state: GameState): MayhemTeam | null {
  return state.currentMatch?.opponent ?? null
}

function signatureHits(players: Player[], champs: string[]) {
  return players.reduce((s, p) => s + p.champs.filter((c) => champs.includes(c)).length, 0)
}

function regionEdge(state: GameState, opp: MayhemTeam) {
  const regions = opp.players.map((p) => p.region)
  let n = 0
  for (const r of new Set(regions)) n += (state.bonuses.regionEdge[r] ?? 0) / regions.filter((x) => x === r).length
  return n
}

function planModifier(plan: DraftPlan, self: Player[], enemy: Player[], identity: Style, years: number) {
  let n = 0
  if (plan === 'early') n += 1.6 + (identity === 'aggressive' || identity === 'tempo' ? 2.4 : -2.2)
  if (plan === 'scaling') n += 1.4 + (identity === 'carry' || identity === 'control' ? 2.4 : -1.8)
  if (plan === 'flex') n += years >= 4 ? 3.4 : identity === 'utility' ? 1.6 : 0.4
  if (plan === 'target') {
    const star = Math.max(...enemy.map(overall))
    n += star >= 94 ? 3.8 : star >= 90 ? 1.6 : 0.2
    if (identity !== 'tempo' && identity !== 'control') n -= 0.8
  }
  n += Math.min(2.2, signatureHits(self, self.flatMap((p) => p.champs.slice(0, 1))) * 0.35)
  return n
}

function seriesSwing(state: GameState, series: SeriesState) {
  const self = playerTeam(state)
  const enemy = liveOpponent(state)
  if (!enemy) return { a: 50, b: 50, self, enemy: opponentFromPlayers('empty', '-', '-', '#000', [], null, 0) }
  let a = teamPower(self.players, state, self.coach, true).total
  let b = teamPower(enemy.players, state, enemy.coach, false).total + enemy.threat
  a += planModifier(series.plan, self.players, enemy.players, state.identity, new Set(self.players.map((p) => p.year)).size)
  a += regionEdge(state, enemy)
  a += series.seriesBonus.early * 0.45 + series.seriesBonus.macro * 0.45 + series.seriesBonus.mental * 0.4 + series.seriesBonus.scout * 0.5
  if (state.patch) {
    b += signatureHits(enemy.players, state.patch.champs) * 0.55
    if (series.picks.length) {
      a += series.picks.filter((c) => state.patch!.champs.includes(c)).length * 0.85
      a += signatureHits(self.players, series.picks) * 1.05
    }
  }
  if (series.bans.length) a += signatureHits(enemy.players, series.bans) * 1.15
  else b += 2.4
  if (series.autoPicked) a -= 1.4
  if (series.side === 'blue') a += series.plan === 'early' || series.plan === 'flex' ? 1.8 : 0.3
  else a += series.plan === 'target' || series.plan === 'scaling' ? 2 : 0.2
  const caller = self.players.find((p) => p.id === series.shotcaller)
  if (caller) {
    a += (caller.macro - 86) * 0.14 + (state.form[caller.id] ?? 0) * 0.4
    if ((state.form[caller.id] ?? 0) <= -3) a -= 2.2
  }
  const carry = self.players.find((p) => p.id === series.funnel)
  if (carry) {
    a += (playerPower(carry, state) - 84) * 0.09
    if (series.plan === 'scaling' && (carry.role === 'ADC' || carry.role === 'MID')) a += 1.7
    if (series.plan === 'early' && (carry.role === 'JGL' || carry.role === 'TOP')) a += 1.7
  }
  if (series.momentum === 'player') a += 1.4
  if (series.momentum === 'enemy') b += 2.6
  const needed = Math.ceil(series.bestOf / 2)
  if (series.playerScore === needed - 1 && series.enemyScore === needed - 1) {
    a += state.bonuses.clutch + state.bonuses.mental * 0.2 + (self.coach?.mentality ?? 0) * 0.18
  }
  if (series.enemyScore - series.playerScore >= 2) a += 1.6 + state.bonuses.mental * 0.12
  if (series.callMade && series.pendingCall) a += series.pendingCall.scores[series.callMade] - 1.6
  return { a, b, self, enemy }
}

function generateCall(state: GameState, series: SeriesState, rng: () => number): CallMoment {
  const self = rosterList(state)
  const enemy = liveOpponent(state)
  const { a, b } = seriesSwing(state, { ...series, callMade: null })
  if (!enemy) return { minute: 20, text: '', scores: { force: 0, slow: 0, split: 0, baron: 0 }, hint: null }
  const ahead = a >= b
  const top = self.find((p) => p.role === 'TOP')!
  const jgl = self.find((p) => p.role === 'JGL')!
  const mid = self.find((p) => p.role === 'MID')!
  const adc = self.find((p) => p.role === 'ADC')!
  const them = (r: Role) => enemy.players.find((p) => p.role === r)!
  const scores: Record<CallId, number> = { force: 0, slow: 0, split: 0, baron: 0 }
  if (series.plan === 'early') {
    scores.force += 3.2
    scores.baron += 1.1
    scores.slow -= 2.4
  }
  if (series.plan === 'scaling') {
    scores.slow += 3.2
    scores.force -= 1.4
    scores.baron += 0.8
  }
  if (series.plan === 'flex') {
    scores.baron += 2.2
    scores.split += 1.1
  }
  if (series.plan === 'target') {
    scores.split += 2
    scores.force += 1
  }
  if (ahead) {
    scores.force += 2.2
    scores.baron += 2
    scores.slow -= 1.2
  } else {
    scores.slow += 3.4
    scores.force -= 2.2
    scores.baron -= 1.4
  }
  if (jgl.macro + (state.form[jgl.id] ?? 0) >= 90) scores.baron += 2.2
  if (top.laning >= 90) scores.split += 2.4
  if (series.funnel === top.id) scores.split += 2
  if (series.funnel === adc.id || series.funnel === mid.id) scores.slow += 1.2
  if (state.identity === 'aggressive') scores.force += 1.2
  if (state.identity === 'control') scores.slow += 1.2
  if (state.identity === 'tempo') scores.baron += 1
  const minute = 16 + Math.floor(rng() * 10)
  const bits: string[] = []
  bits.push(
    ahead
      ? `El oro está de vuestro lado. ${mid.name} acaba de volver con ítem.`
      : `El mapa está feo. ${them('MID').name} pisa jungla y bot pierde plates.`,
  )
  if (series.plan === 'early' || series.side === 'blue') bits.push(`${jgl.name} tiene Herald y pide tempo.`)
  if (series.plan === 'scaling') bits.push(`${adc.name} pide una wave más: el teamfight de tres ítems está cerca.`)
  if (top.laning >= 90) bits.push(`${top.name} tiene la calle para romper y nadie cubre.`)
  else bits.push(`${them('TOP').name} está empujando el split rival.`)
  if (rng() > 0.55) bits.push('El coach rival pide un timeout. El pit de Barón está limpio de wards.')
  return { minute, text: `Minuto ${minute}. ${bits.join(' ')}`, scores, hint: null }
}

function applyPrep(state: GameState, series: SeriesState, id: PrepId) {
  series.prepTaken = id
  const list = rosterList(state)
  const avgForm = list.reduce((s, p) => s + (state.form[p.id] ?? 0), 0) / Math.max(1, list.length)
  switch (id) {
    case 'scout':
      series.scouted = true
      series.seriesBonus.scout += 3.2
      break
    case 'rest':
      state.fatigue = clamp(state.fatigue - 2.4, 0, 10)
      for (const p of list) state.form[p.id] = clamp((state.form[p.id] ?? 0) + 1.2, -6, 8)
      break
    case 'scrim':
      series.seriesBonus.early += 4.2
      state.fatigue = clamp(state.fatigue + 1.3, 0, 10)
      if (state.fatigue >= 6) {
        const weak = list.slice().sort((a, b) => a.mentality - b.mentality)[0]
        if (weak) state.form[weak.id] = clamp((state.form[weak.id] ?? 0) - 2, -6, 8)
      }
      break
    case 'vod':
      series.seriesBonus.macro += state.fatigue >= 5 ? 1.6 : 4.2
      if (state.fatigue >= 5) state.fatigue = clamp(state.fatigue + 0.6, 0, 10)
      break
    case 'hype':
      if (avgForm >= 0) series.seriesBonus.mental += 3.4
      else {
        const tilted = list.slice().sort((a, b) => (state.form[a.id] ?? 0) - (state.form[b.id] ?? 0))[0]
        if (tilted) state.form[tilted.id] = clamp((state.form[tilted.id] ?? 0) - 2.4, -6, 8)
      }
      break
  }
}

function maybeCrisis(state: GameState, series: SeriesState, rng: () => number): Crisis | null {
  const last = series.games[series.games.length - 1]
  const lastWon = last?.winnerId === 'player'
  if (rng() > (lastWon ? 0.32 : 0.7)) return null
  const list = rosterList(state)
  const tilted = list.slice().sort((a, b) => (state.form[a.id] ?? 0) - (state.form[b.id] ?? 0))[0]
  const star = list.slice().sort((a, b) => playerPower(b, state) - playerPower(a, state))[0]
  const jgl = list.find((p) => p.role === 'JGL')!
  const pool: Crisis[] = [
    {
      id: 'tilt',
      title: `${tilted.name} está que arde`,
      blurb: `Tras el mapa, ${tilted.name} corta el voice. El vestuario se parte y el siguiente draft duele.`,
      options: [
        { id: 'hug', title: 'El coach lo cubre', blurb: 'Recupera un poco de forma. Pierdes filo táctico esta serie.' },
        { id: 'bench', title: 'Charla dura en el locker', blurb: `${tilted.name} se la juega: se recobra o se rompe. El resto se pone las pilas.` },
        { id: 'star', title: `Pon el mapa en ${star.name}`, blurb: 'Funnel obligatorio el próximo mapa. El ego del resto duele.' },
      ],
    },
    {
      id: 'blame',
      title: `El jungla se come el flame`,
      blurb: `${jgl.name} tomó la llamada del Barón. Media sala lo mira. Worlds se gana o se pierde aquí.`,
      options: [
        { id: 'shield', title: 'El shotcaller asume el throw', blurb: 'El jungla respira. El caller pierde un poco de autoridad.' },
        { id: 'own', title: 'Revisión táctica en frío', blurb: '+macro el resto de la serie, +fatiga. No hay abrazos.' },
        { id: 'subcall', title: `Que llame ${star.name}`, blurb: 'Cambias de shotcaller. Si su macro no está, el caos aumenta.' },
      ],
    },
    {
      id: 'fatigue',
      title: 'Las manos pesan',
      blurb: `El fisioterapeuta avisa: la fatiga está en ${state.fatigue.toFixed(1)}. Un mapa más así y alguien intingue un smite.`,
      options: [
        { id: 'stretch', title: 'Reset de 8 minutos', blurb: 'Baja fatiga. El rival scrimmea el next pick sin ti.' },
        { id: 'cafe', title: 'Café y playlist', blurb: 'Forma corta de todos. La fatiga sigue ahí.' },
        { id: 'ignore', title: 'Seguimos. Es Worlds.', blurb: 'Nada cambia… hasta que el throw llega solo.' },
      ],
    },
    {
      id: 'ego',
      title: `${star.name} pide más recursos`,
      blurb: 'El carry quiere el mapa. El resto ya está jugando para él. Si le dices que no, se tira el draft.',
      options: [
        { id: 'feed', title: 'El mapa es suyo', blurb: 'Funnel a la estrella. El resto pierde forma.' },
        { id: 'share', title: 'Se juega en cinco', blurb: 'Sinergia extra, la estrella se enfada un poco.' },
        { id: 'sit', title: 'Toque de atención', blurb: 'Baja el ego. Arriesgas un tilt feo si su mental es bajo.' },
      ],
    },
  ]
  return pool[Math.floor(rng() * pool.length)]
}

function applyCrisis(state: GameState, series: SeriesState, optionId: string) {
  const list = rosterList(state)
  const tilted = list.slice().sort((a, b) => (state.form[a.id] ?? 0) - (state.form[b.id] ?? 0))[0]
  const star = list.slice().sort((a, b) => playerPower(b, state) - playerPower(a, state))[0]
  const jgl = list.find((p) => p.role === 'JGL')
  switch (optionId) {
    case 'hug':
      if (tilted) state.form[tilted.id] = clamp((state.form[tilted.id] ?? 0) + 1.6, -6, 8)
      series.seriesBonus.macro -= 1.2
      break
    case 'bench':
      if (tilted) {
        const swing = tilted.mentality >= 88 ? 2 : -2.2
        state.form[tilted.id] = clamp((state.form[tilted.id] ?? 0) + swing, -6, 8)
      }
      for (const p of list) if (p.id !== tilted?.id) state.form[p.id] = clamp((state.form[p.id] ?? 0) + 0.6, -6, 8)
      break
    case 'star':
    case 'feed':
      if (star) {
        series.funnel = star.id
        state.form[star.id] = clamp((state.form[star.id] ?? 0) + 1.8, -6, 8)
        for (const p of list) if (p.id !== star.id) state.form[p.id] = clamp((state.form[p.id] ?? 0) - 0.8, -6, 8)
      }
      break
    case 'shield':
      if (jgl) state.form[jgl.id] = clamp((state.form[jgl.id] ?? 0) + 1.4, -6, 8)
      if (series.shotcaller) state.form[series.shotcaller] = clamp((state.form[series.shotcaller] ?? 0) - 1, -6, 8)
      break
    case 'own':
      series.seriesBonus.macro += 2.4
      state.fatigue = clamp(state.fatigue + 0.8, 0, 10)
      break
    case 'subcall':
      if (star) series.shotcaller = star.id
      break
    case 'stretch':
      state.fatigue = clamp(state.fatigue - 1.6, 0, 10)
      series.seriesBonus.early -= 1
      break
    case 'cafe':
      for (const p of list) state.form[p.id] = clamp((state.form[p.id] ?? 0) + 0.7, -6, 8)
      break
    case 'ignore':
      state.fatigue = clamp(state.fatigue + 0.7, 0, 10)
      break
    case 'share':
      series.seriesBonus.scout += 1
      if (star) state.form[star.id] = clamp((state.form[star.id] ?? 0) - 1.1, -6, 8)
      state.bonuses.synergy += 1
      break
    case 'sit':
      if (star) {
        const swing = star.mentality >= 90 ? 0.4 : -2.6
        state.form[star.id] = clamp((state.form[star.id] ?? 0) + swing, -6, 8)
      }
      break
  }
}

function resetMap(series: SeriesState) {
  series.phase = 'prep'
  series.liveEvents = []
  series.pendingCall = null
  series.pendingCrisis = null
  series.callMade = null
  series.timeoutUsed = false
  series.autoPicked = false
  series.bans = []
  series.picks = []
}

export function kdaRatio(kills: number, deaths: number, assists: number): number {
  return (kills + assists) / Math.max(1, deaths)
}

export function formatKda(kills: number, deaths: number, assists: number): string {
  return `${kills}/${deaths}/${assists}`
}

export function emptySeasonKda(): SeasonKda {
  return { kills: 0, deaths: 0, assists: 0, games: 0 }
}

export function teamKills(stats: PlayerGameStats[], team: PlayerGameStats['team']): number {
  return stats.filter((s) => s.team === team).reduce((n, s) => n + s.kills, 0)
}

export function roleOrderedStats(stats: PlayerGameStats[], team: PlayerGameStats['team']): PlayerGameStats[] {
  return ROLES.map((role) => stats.find((s) => s.team === team && s.role === role)).filter(
    (s): s is PlayerGameStats => Boolean(s),
  )
}

export function mergeGameStats(games: GameResult[]): PlayerGameStats[] {
  const map = new Map<string, PlayerGameStats>()
  for (const game of games) {
    for (const row of game.stats ?? []) {
      const key = `${row.team}:${row.playerId}`
      const cur = map.get(key)
      if (!cur) {
        map.set(key, { ...row })
      } else {
        cur.kills += row.kills
        cur.deaths += row.deaths
        cur.assists += row.assists
      }
    }
  }
  return [...roleOrderedStats([...map.values()], 'player'), ...roleOrderedStats([...map.values()], 'enemy')]
}

const ROLE_KDA: Record<Role, { k: number; d: number; a: number }> = {
  TOP: { k: 0.18, d: 0.22, a: 0.14 },
  JGL: { k: 0.2, d: 0.18, a: 0.22 },
  MID: { k: 0.24, d: 0.18, a: 0.18 },
  ADC: { k: 0.28, d: 0.15, a: 0.16 },
  SUP: { k: 0.1, d: 0.27, a: 0.3 },
}

function allocateShares(total: number, weights: number[], rng: () => number): number[] {
  if (total <= 0 || !weights.length) return weights.map(() => 0)
  const safe = weights.map((w) => Math.max(0.04, w))
  const sum = safe.reduce((n, w) => n + w, 0)
  const raw = safe.map((w) => (w / sum) * total)
  const out = raw.map((v) => Math.floor(v))
  let left = total - out.reduce((n, v) => n + v, 0)
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) + rng() * 0.05 }))
    .sort((a, b) => b.frac - a.frac)
  let cursor = 0
  while (left > 0 && order.length) {
    out[order[cursor % order.length].i] += 1
    left -= 1
    cursor += 1
  }
  return out
}

function kdaWeights(
  p: Player,
  series: SeriesState,
  state: GameState,
  asPlayer: boolean,
  won: boolean,
  rng: () => number,
) {
  const shape = ROLE_KDA[p.role]
  const power = (asPlayer ? playerPower(p, state) : overall(p)) / 100
  const jitter = 0.72 + rng() * 0.5
  let k = shape.k * (0.65 + power * 0.7) * jitter
  let d = shape.d * (1.2 - power * 0.45) * (0.8 + rng() * 0.4)
  let a = shape.a * (0.75 + p.teamfight / 280) * (0.8 + rng() * 0.4)

  if (p.style === 'carry' || p.style === 'aggressive') k *= 1.28
  if (p.style === 'aggressive') d *= 1.18
  if (p.style === 'utility') {
    k *= 0.72
    a *= 1.28
  }
  if (p.style === 'control') d *= 0.86
  if (p.style === 'tempo' && (p.role === 'JGL' || p.role === 'SUP')) a *= 1.12
  if (series.funnel === p.id) k *= 1.38
  if (series.shotcaller === p.id) a *= 1.16
  if (won) {
    k *= 1.12
    d *= 0.86
    a *= 1.08
  } else {
    k *= 0.9
    d *= 1.14
  }
  k *= 0.85 + p.mechanics / 400
  d *= 1.12 - p.mentality / 450 - p.laning / 550
  return { k: Math.max(0.05, k), d: Math.max(0.08, d), a: Math.max(0.08, a) }
}

function toGameStats(
  players: Player[],
  team: PlayerGameStats['team'],
  kills: number[],
  deaths: number[],
  assists: number[],
): PlayerGameStats[] {
  return players.map((p, i) => ({
    playerId: p.id,
    name: p.name,
    role: p.role,
    team,
    year: p.year,
    teamShort: p.teamShort,
    kills: kills[i] ?? 0,
    deaths: deaths[i] ?? 0,
    assists: assists[i] ?? 0,
  }))
}

function simulateBoxScore(
  self: Player[],
  enemy: Player[],
  won: boolean,
  duration: number,
  diff: number,
  series: SeriesState,
  state: GameState,
  rng: () => number,
): PlayerGameStats[] {
  const messy = rng() > 0.48
  const totalKills = clamp(
    Math.round(10 + duration * (messy ? 0.58 : 0.38) + Math.abs(diff) * 0.2 + rng() * 5),
    10,
    42,
  )
  const playerShare = won
    ? clamp(0.53 + Math.abs(Math.tanh(diff / 9)) * 0.12 + rng() * 0.08, 0.51, 0.78)
    : clamp(0.47 - Math.abs(Math.tanh(diff / 9)) * 0.12 - rng() * 0.08, 0.24, 0.49)
  const playerKills = clamp(Math.round(totalKills * playerShare), 3, totalKills - 3)
  const enemyKills = totalKills - playerKills

  const selfW = self.map((p) => kdaWeights(p, series, state, true, won, rng))
  const enemyW = enemy.map((p) => kdaWeights(p, series, state, false, !won, rng))

  const pK = allocateShares(playerKills, selfW.map((w) => w.k), rng)
  const eK = allocateShares(enemyKills, enemyW.map((w) => w.k), rng)
  const pD = allocateShares(enemyKills, selfW.map((w) => w.d), rng)
  const eD = allocateShares(playerKills, enemyW.map((w) => w.d), rng)

  const pAssistPool = Math.round(playerKills * (1.38 + rng() * 0.5))
  const eAssistPool = Math.round(enemyKills * (1.38 + rng() * 0.5))
  const pA = allocateShares(pAssistPool, selfW.map((w) => w.a), rng).map((n, i) =>
    Math.min(n, Math.max(0, playerKills - pK[i])),
  )
  const eA = allocateShares(eAssistPool, enemyW.map((w) => w.a), rng).map((n, i) =>
    Math.min(n, Math.max(0, enemyKills - eK[i])),
  )

  return [...toGameStats(self, 'player', pK, pD, pA), ...toGameStats(enemy, 'enemy', eK, eD, eA)]
}

function pickPotg(stats: PlayerGameStats[], winners: Player[], rng: () => number): Player {
  const side = winners[0] && stats.find((s) => s.playerId === winners[0].id)?.team
  const ranked = stats
    .filter((s) => s.team === side)
    .map((s) => ({ s, score: s.kills * 3.1 + s.assists * 1.05 - s.deaths * 1.8 + rng() * 3 }))
    .sort((a, b) => b.score - a.score)
  return winners.find((p) => p.id === ranked[0]?.s.playerId) ?? winners[0]
}

function simulateGame(state: GameState, series: SeriesState, rng: () => number): GameResult {
  const { a: baseA, b: baseB, self, enemy } = seriesSwing(state, series)
  let a = baseA
  let b = baseB
  const spread = state.difficulty === 'chaos' ? 14 : 7
  a += (rng() - 0.5) * spread
  b += (rng() - 0.5) * spread
  const diff = a - b
  const pWin = 1 / (1 + Math.exp(-diff / 6.4))
  const won = rng() < pWin
  const duration = Math.floor(24 + rng() * 18 + (won && diff < 0 ? 6 : 0))
  const stats = simulateBoxScore(self.players, enemy.players, won, duration, diff, series, state, rng)
  const potgPlayer = pickPotg(stats, won ? self.players : enemy.players, rng)
  const events = buildEvents(self.players, enemy.players, won, duration, potgPlayer, rng, series, stats)
  const killScore = `${teamKills(stats, 'player')}-${teamKills(stats, 'enemy')}`
  return {
    winnerId: won ? 'player' : enemy.id,
    duration,
    events,
    potg: potgPlayer.name,
    scoreLine: won ? 'VICTORIA' : 'DERROTA',
    killScore,
    stats,
  }
}

function snapKda(row: PlayerGameStats, frac: number) {
  const t = clamp(frac, 0.15, 0.95)
  return formatKda(
    Math.max(0, Math.floor(row.kills * t)),
    Math.max(0, Math.floor(row.deaths * t)),
    Math.max(0, Math.floor(row.assists * t)),
  )
}

function buildEvents(
  self: Player[],
  enemy: Player[],
  won: boolean,
  duration: number,
  potg: Player,
  rng: () => number,
  series: SeriesState,
  stats: PlayerGameStats[],
): GameEvent[] {
  const us = (r: Role) => self.find((p) => p.role === r)!
  const them = (r: Role) => enemy.find((p) => p.role === r)!
  const row = (p: Player, team: PlayerGameStats['team']) =>
    stats.find((s) => s.playerId === p.id && s.team === team)!
  const potgRow = stats.find((s) => s.playerId === potg.id) ?? {
    playerId: potg.id,
    name: potg.name,
    role: potg.role,
    team: won ? 'player' : 'enemy',
    year: potg.year,
    teamShort: potg.teamShort,
    kills: 0,
    deaths: 0,
    assists: 0,
  }
  const ourKills = teamKills(stats, 'player')
  const theirKills = teamKills(stats, 'enemy')
  const fb = (won ? self : enemy).slice().sort((a, b) => {
    const ra = row(a, won ? 'player' : 'enemy')
    const rb = row(b, won ? 'player' : 'enemy')
    return rb.kills - ra.kills
  })[0]
  const templates: Array<(m: number) => GameEvent> = [
    (m) => ({ minute: m, text: `${us('JGL').name} invade el azul de ${them('JGL').name}.`, tone: 'good' }),
    (m) => ({
      minute: m,
      text: `First Blood: ${fb.name}. Empieza ${won ? 'nuestro' : 'su'} snowball.`,
      tone: won ? 'good' : 'bad',
    }),
    (m) => ({ minute: m, text: `${them('ADC').name} consigue un 2v2 sucio en bot.`, tone: 'bad' }),
    (m) => ({ minute: m, text: `${us('TOP').name} rompe la torre con ${us('TOP').champs[0]}.`, tone: 'good' }),
    (m) => ({
      minute: m,
      text: `Dragón para ${won ? 'nosotros' : them('JGL').name}. El stacking empieza.`,
      tone: won ? 'good' : 'bad',
    }),
    (m) => ({ minute: m, text: `${us('SUP').name} clava una ultimate de película.`, tone: 'epic' }),
    (m) => ({ minute: m, text: `${them('MID').name} encuentra un pick en el río.`, tone: 'bad' }),
    (m) => ({ minute: m, text: `Barón.setup. ${us('JGL').name} pide el smite.`, tone: 'neutral' }),
    (m) => ({
      minute: m,
      text: `¡Steal de Barón de ${won ? us('JGL').name : them('JGL').name}!`,
      tone: 'epic',
    }),
    (m) => ({
      minute: m,
      text: `Throw en Elder. El coach grita timeout ${series.timeoutUsed ? 'agotado' : 'disponible'}.`,
      tone: 'bad',
    }),
    (m) => ({
      minute: m,
      text: `${us('ADC').name} hipercarrea el teamfight largo (${formatKda(row(us('ADC'), 'player').kills, row(us('ADC'), 'player').deaths, row(us('ADC'), 'player').assists)}).`,
      tone: 'good',
    }),
    (m) => ({ minute: m, text: `${them('TOP').name} splitpushea dos inhibidores.`, tone: 'bad' }),
    (m) => ({ minute: m, text: `Visión de ${us('SUP').name}: el engage es gratis.`, tone: 'good' }),
    (m) => {
      const frac = m / Math.max(1, duration)
      const a = Math.round(ourKills * frac)
      const b = Math.round(theirKills * frac)
      return {
        minute: m,
        text: `El marcador va ${a}-${b}. ${potg.name} está ${snapKda(potgRow, frac)}.`,
        tone: a >= b ? 'good' : 'bad',
      }
    },
  ]
  if (potgRow.kills >= 5) {
    templates.push((m) => ({
      minute: m,
      text: `${potg.name} se sale. Pentakill en el nexo enemigo.`,
      tone: 'epic',
    }))
  }
  const count = 5 + Math.floor(rng() * 3)
  const events: GameEvent[] = []
  for (let i = 0; i < count; i++) {
    const m = Math.floor(((i + 1) / (count + 1)) * duration)
    const t = templates[Math.floor(rng() * templates.length)]
    events.push(t(m))
  }
  events.sort((x, y) => x.minute - y.minute)
  events.push({
    minute: duration,
    text: won
      ? `Nexo abajo. ${potg.name} se lleva el POTG con ${formatKda(potgRow.kills, potgRow.deaths, potgRow.assists)}.`
      : `Derrota ${ourKills}-${theirKills}. ${them('MID').name} y ${them('ADC').name} cierran el mapa.`,
    tone: won ? 'epic' : 'bad',
  })
  return events
}

function afterGame(state: GameState, result: GameResult) {
  const series = state.currentMatch!.series!
  series.games.push(result)
  const won = result.winnerId === 'player'
  if (won) series.playerScore += 1
  else series.enemyScore += 1
  series.momentum = won ? 'player' : 'enemy'
  state.fatigue = clamp(state.fatigue + (series.bestOf === 5 && series.games.length >= 3 ? 1.4 : 0.9), 0, 10)

  const list = rosterList(state)
  for (const p of list) {
    const box = result.stats.find((s) => s.playerId === p.id && s.team === 'player')
    if (box) {
      const prev = state.seasonKda[p.id] ?? emptySeasonKda()
      state.seasonKda[p.id] = {
        kills: prev.kills + box.kills,
        deaths: prev.deaths + box.deaths,
        assists: prev.assists + box.assists,
        games: prev.games + 1,
      }
    }
    const ratio = box ? kdaRatio(box.kills, box.deaths, box.assists) : 1
    const delta = won
      ? (p.name === result.potg ? 1.2 : 0.15) + clamp((ratio - 2.2) * 0.08, -0.2, 0.55)
      : (p.mentality > 92 ? -0.6 : -1.6) + (ratio >= 3.2 ? 0.45 : 0)
    state.form[p.id] = clamp((state.form[p.id] ?? 0) + delta, -6, 8)
  }

  const need = Math.ceil(series.bestOf / 2)
  if (series.playerScore >= need || series.enemyScore >= need) {
    const seriesWon = series.playerScore > series.enemyScore
    state.currentMatch!.outcome = seriesWon ? 'win' : 'loss'
  }
}

function advanceFromSeries(state: GameState) {
  const match = state.currentMatch
  if (!match?.series || match.series.phase !== 'done' || !match.outcome) return
  const won = match.outcome === 'win'
  const line = `${match.series.playerScore}-${match.series.enemyScore}`

  if (match.stage === 'playin') {
    if (!won) {
      eliminate(state, `Eliminados en Play-In (${line})`)
      return
    }
    state.path.push('Play-In')
    state.swissLog.push(`Play-In superado ${line}`)
  } else if (match.stage === 'swiss') {
    if (won) state.swissWins += 1
    else state.swissLosses += 1
    state.swissLog.push(`${match.label}: ${won ? 'W' : 'L'} ${line}`)
    if (state.swissLosses >= 3) {
      eliminate(state, `Eliminados en Swiss ${state.swissWins}-${state.swissLosses}`)
      return
    }
    if (state.swissWins >= 3) state.path.push(`Swiss ${state.swissWins}-${state.swissLosses}`)
  } else if (match.stage === 'qf') {
    if (!won) {
      eliminate(state, `Caída en cuartos (${line})`)
      return
    }
    state.path.push('Cuartos')
  } else if (match.stage === 'sf') {
    if (!won) {
      eliminate(state, `Caída en semifinales (${line})`)
      return
    }
    state.path.push('Semis')
  } else if (match.stage === 'finals') {
    if (!won) {
      eliminate(state, `Subcampeones (${line})`)
      return
    }
    state.path.push('Final')
    crown(state, line)
    return
  }

  const nxt = nextMatch(state)
  if (!nxt) return
  startMatch(state, nxt)
  state.stage = nxt.stage === 'playin' ? 'playin' : nxt.stage === 'swiss' ? 'swiss' : 'knockout'
}

function starPlayer(state: GameState): Player {
  const list = rosterList(state)
  return list.slice().sort((a, b) => {
    const score = (p: Player) => {
      const s = state.seasonKda[p.id]
      const power = playerPower(p, state)
      if (!s || s.games <= 0) return power
      return power * 0.38 + s.kills * 0.42 + s.assists * 0.09 - s.deaths * 0.22
    }
    return score(b) - score(a)
  })[0]
}

function eliminate(state: GameState, recap: string) {
  state.stage = 'eliminated'
  state.recap = recap
  state.mvp = starPlayer(state)?.name ?? ''
  state.currentMatch = null
}

function crown(state: GameState, line: string) {
  state.stage = 'champion'
  state.recap = `CAMPEONES DEL MUNDO · Final ${line}`
  state.mvp = starPlayer(state)?.name ?? ''
  state.currentMatch = null
}

export function shareText(state: GameState): string {
  const list = rosterList(state)
  const lines = list.map((p) => {
    const s = state.seasonKda[p.id]
    const kda = s
      ? `  ·  ${formatKda(s.kills, s.deaths, s.assists)} (${kdaRatio(s.kills, s.deaths, s.assists).toFixed(2)})`
      : ''
    return `${p.role} ${p.name} '${String(p.year).slice(2)}${kda}`
  })
  const result = state.stage === 'champion' ? 'ganó Worlds 🏆' : `terminó: ${state.recap}`
  return [
    `Mayhem DLE · ${state.teamName} ${result}`,
    ...lines,
    `Coach: ${state.coach?.name ?? '-'}`,
    `Rerolls: ${Math.max(0, state.rerollsStart - state.rerolls)} usados`,
    state.path.join(' · '),
    state.mvp ? `MVP: ${state.mvp}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

export function finishOf(state: GameState): CareerExit {
  if (state.stage === 'champion') return 'champion'
  const recap = state.recap.toLowerCase()
  if (recap.includes('subcampeon')) return 'finalist'
  if (recap.includes('semifinal')) return 'semis'
  if (recap.includes('cuartos')) return 'quarters'
  if (recap.includes('swiss')) return 'swiss'
  if (recap.includes('play-in') || recap.includes('playin')) return 'playin'
  if (state.path.includes('Semis')) return 'finalist'
  if (state.path.includes('Cuartos')) return 'semis'
  if (state.path.some((p) => p.includes('Swiss'))) return 'quarters'
  if (state.path.includes('Play-In')) return 'swiss'
  return 'playin'
}

export function toRecord(state: GameState): RunRecord {
  const list = rosterList(state)
  return {
    id: String(state.seed),
    date: new Date().toISOString(),
    teamName: state.teamName,
    teamTag: state.teamTag,
    roster: list,
    coach: state.coach?.name ?? '',
    result: state.recap,
    trophy: state.stage === 'champion',
    mvp: state.mvp,
    recap: shareText(state),
    exit: finishOf(state),
    path: [...state.path],
    difficulty: state.difficulty,
    kda: list.map((p) => {
      const box = state.seasonKda[p.id]
      return {
        name: p.name,
        role: p.role,
        kills: box?.kills ?? 0,
        deaths: box?.deaths ?? 0,
        assists: box?.assists ?? 0,
      }
    }),
  }
}

export type Action =
  | { type: 'NEW_RUN'; name: string; tag: string; color: string; identity: Style; difficulty: Difficulty }
  | { type: 'SPIN_TEAMS' }
  | { type: 'REROLL_TEAMS' }
  | { type: 'PICK_TEAM'; id: string }
  | { type: 'BACK_DRAFT_TEAM' }
  | { type: 'PICK_PLAYER'; id: string }
  | { type: 'SPIN_COACHES' }
  | { type: 'REROLL_COACHES' }
  | { type: 'PICK_COACH'; id: string }
  | { type: 'BOOTCAMP'; id: string }
  | { type: 'ACK_PATCH' }
  | { type: 'ACK_DRAW' }
  | { type: 'PREP'; id: PrepId }
  | { type: 'SET_PLAN'; plan: DraftPlan }
  | { type: 'SET_SIDE'; side: Side }
  | { type: 'SET_SHOTCALLER'; id: string }
  | { type: 'SET_FUNNEL'; id: string }
  | { type: 'TOGGLE_BAN'; champ: string }
  | { type: 'TOGGLE_PICK'; champ: string }
  | { type: 'CONFIRM_DRAFT' }
  | { type: 'MAKE_CALL'; id: CallId }
  | { type: 'RESOLVE_CRISIS'; id: string }
  | { type: 'TIMEOUT' }
  | { type: 'ADVANCE' }
  | { type: 'ACK_SERIES' }
  | { type: 'RESUME'; state: GameState }
  | { type: 'TO_HUB' }

export function reduce(state: GameState, action: Action): GameState {
  const s: GameState = structuredClone(state)
  switch (action.type) {
    case 'NEW_RUN': {
      const next = initialState((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0)
      next.stage = 'draftTeam'
      next.teamName = action.name.trim() || 'Mayhem'
      next.teamTag = (action.tag.trim() || 'MYM').slice(0, 4).toUpperCase()
      next.color = action.color
      next.identity = action.identity
      next.difficulty = action.difficulty
      next.rerolls = action.difficulty === 'veteran' ? 2 : 3
      next.rerollsStart = next.rerolls
      next.coachRerolls = action.difficulty === 'veteran' ? 0 : 1
      next.timeoutsLeft = action.difficulty === 'veteran' ? 1 : 2
      next.offeredTeams = offerTeams(next)
      saveClub({
        name: next.teamName,
        tag: next.teamTag,
        color: next.color,
        identity: next.identity,
        difficulty: next.difficulty,
      })
      return next
    }
    case 'SPIN_TEAMS': {
      s.offeredTeams = offerTeams(s)
      s.spinning = false
      return s
    }
    case 'REROLL_TEAMS': {
      if (s.rerolls <= 0) return s
      s.rerolls -= 1
      s.offeredTeams = offerTeams(s)
      return s
    }
    case 'PICK_TEAM': {
      if (s.stage !== 'draftTeam') return s
      const team = s.offeredTeams.find((t) => t.id === action.id)
      if (!team || !teamHasPickable(s, team)) return s
      s.selectedDraftTeam = team
      s.stage = 'draftPlayer'
      return s
    }
    case 'BACK_DRAFT_TEAM': {
      if (s.stage !== 'draftPlayer' || !s.selectedDraftTeam) return s
      s.selectedDraftTeam = null
      s.stage = 'draftTeam'
      if (!s.offeredTeams.some((t) => teamHasPickable(s, t))) s.offeredTeams = offerTeams(s)
      return s
    }
    case 'PICK_PLAYER': {
      if (s.stage !== 'draftPlayer') return s
      const team = s.selectedDraftTeam
      if (!team) return s
      const player = team.players.find((p) => p.id === action.id)
      if (!player || !playerPickable(s, player)) return s
      s.roster[player.role] = player
      s.usedTeamIds.push(team.id)
      s.selectedDraftTeam = null
      s.draftRound += 1
      if (rosterList(s).length >= 5) {
        s.stage = 'coach'
        s.offeredCoaches = offerCoaches(s)
      } else {
        s.stage = 'draftTeam'
        s.offeredTeams = offerTeams(s)
      }
      return s
    }
    case 'SPIN_COACHES': {
      s.offeredCoaches = offerCoaches(s)
      return s
    }
    case 'REROLL_COACHES': {
      if (s.coachRerolls <= 0) return s
      s.coachRerolls -= 1
      s.offeredCoaches = offerCoaches(s)
      return s
    }
    case 'PICK_COACH': {
      if (s.stage !== 'coach') return s
      const c = s.offeredCoaches.find((x) => x.id === action.id)
      if (!c) return s
      s.coach = c
      s.stage = 'bootcamp'
      s.bootcampOptions = offerBootcamp(s)
      return s
    }
    case 'BOOTCAMP': {
      if (s.stage !== 'bootcamp') return s
      if (!s.bootcampOptions.some((b) => b.id === action.id)) return s
      if (s.bootcampLog.includes(action.id)) return s
      applyBootcamp(s, action.id)
      s.bootcampDay += 1
      if (s.bootcampDay > 3) {
        const rng = rngOf(s)
        s.patch = PATCHES[Math.floor(rng() * PATCHES.length)]
        s.stage = 'patch'
      } else {
        s.bootcampOptions = offerBootcamp(s)
      }
      return s
    }
    case 'ACK_PATCH': {
      if (s.stage !== 'patch') return s
      s.stage = 'draw'
      buildTournament(s)
      return s
    }
    case 'ACK_DRAW': {
      if (s.stage !== 'draw') return s
      const match = nextMatch(s)
      if (!match) return s
      startMatch(s, match)
      s.stage = match.stage === 'playin' ? 'playin' : match.stage === 'swiss' ? 'swiss' : 'knockout'
      return s
    }
    case 'PREP': {
      const series = s.currentMatch?.series
      if (!series || series.phase !== 'camp' || series.prepTaken) return s
      if (!series.prepOptions.includes(action.id)) return s
      applyPrep(s, series, action.id)
      series.phase = 'prep'
      return s
    }
    case 'SET_PLAN': {
      if (s.currentMatch?.series) s.currentMatch.series.plan = action.plan
      return s
    }
    case 'SET_SIDE': {
      if (s.currentMatch?.series && s.currentMatch.series.phase === 'prep') s.currentMatch.series.side = action.side
      return s
    }
    case 'SET_SHOTCALLER': {
      if (s.currentMatch?.series && s.currentMatch.series.phase === 'prep') s.currentMatch.series.shotcaller = action.id
      return s
    }
    case 'SET_FUNNEL': {
      if (s.currentMatch?.series && s.currentMatch.series.phase === 'prep') s.currentMatch.series.funnel = action.id
      return s
    }
    case 'TOGGLE_BAN': {
      const series = s.currentMatch?.series
      if (!series || series.phase !== 'prep') return s
      if (series.bans.includes(action.champ)) series.bans = series.bans.filter((c) => c !== action.champ)
      else if (series.bans.length < 3) series.bans.push(action.champ)
      return s
    }
    case 'TOGGLE_PICK': {
      const series = s.currentMatch?.series
      if (!series || series.phase !== 'prep') return s
      if (series.picks.includes(action.champ)) series.picks = series.picks.filter((c) => c !== action.champ)
      else if (series.picks.length < 5) series.picks.push(action.champ)
      return s
    }
    case 'CONFIRM_DRAFT': {
      const series = s.currentMatch?.series
      if (!series || series.phase !== 'prep') return s
      if (series.picks.length === 0) {
        const rng = rngOf(s)
        series.picks = pickN(
          rosterList(s).flatMap((p) => p.champs),
          5,
          rng,
        )
        series.autoPicked = true
      }
      const rng = rngOf(s)
      series.pendingCall = generateCall(s, series, rng)
      series.phase = 'call'
      return s
    }
    case 'MAKE_CALL': {
      const series = s.currentMatch?.series
      if (!series || series.phase !== 'call' || !series.pendingCall || !s.currentMatch?.opponent) return s
      series.callMade = action.id
      const rng = rngOf(s)
      const result = simulateGame(s, series, rng)
      series.phase = 'live'
      series.liveEvents = result.events
      series.liveMinute = result.duration
      afterGame(s, result)
      return s
    }
    case 'RESOLVE_CRISIS': {
      const series = s.currentMatch?.series
      if (!series || series.phase !== 'crisis' || !series.pendingCrisis) return s
      if (!series.pendingCrisis.options.some((o) => o.id === action.id)) return s
      applyCrisis(s, series, action.id)
      const need = Math.ceil(series.bestOf / 2)
      if (series.playerScore >= need || series.enemyScore >= need) series.phase = 'done'
      else resetMap(series)
      return s
    }
    case 'TIMEOUT': {
      const series = s.currentMatch?.series
      if (!series || series.timeoutUsed || series.phase !== 'call' || !series.pendingCall || s.timeoutsLeft <= 0) return s
      series.timeoutUsed = true
      s.timeoutsLeft -= 1
      const scores = series.pendingCall.scores
      series.pendingCall.hint = (Object.keys(scores) as CallId[]).sort((a, b) => scores[b] - scores[a])[0]
      series.seriesBonus.mental += 1.4
      return s
    }
    case 'ADVANCE': {
      const series = s.currentMatch?.series
      if (series?.phase !== 'live') return s
      const rng = rngOf(s)
      const crisis = maybeCrisis(s, series, rng)
      if (crisis) {
        series.pendingCrisis = crisis
        series.phase = 'crisis'
        series.liveEvents = []
      } else {
        const need = Math.ceil(series.bestOf / 2)
        if (series.playerScore >= need || series.enemyScore >= need) series.phase = 'done'
        else resetMap(series)
      }
      return s
    }
    case 'ACK_SERIES': {
      const series = s.currentMatch?.series
      if (series?.phase !== 'done') return s
      advanceFromSeries(s)
      return s
    }
    case 'RESUME': {
      return hydrateGameState(action.state)
    }
    case 'TO_HUB': {
      const keep = initialState()
      return keep
    }
    default:
      return s
  }
}

export function suggestedBans(opp: MayhemTeam): string[] {
  return opp.players
    .slice()
    .sort((a, b) => overall(b) - overall(a))
    .flatMap((p) => p.champs)
    .filter((c, i, arr) => arr.indexOf(c) === i)
    .slice(0, 8)
}

export function recommendedPlan(state: GameState): DraftPlan {
  const match = state.currentMatch
  const series = match?.series
  const enemy = match?.opponent
  if (!match || !series || !enemy) return 'flex'
  const self = rosterList(state)
  const years = new Set(self.map((p) => p.year)).size
  const plans: DraftPlan[] = ['early', 'scaling', 'flex', 'target']
  return plans.slice().sort(
    (a, b) =>
      planModifier(b, self, enemy.players, state.identity, years) -
      planModifier(a, self, enemy.players, state.identity, years),
  )[0]
}

export function suggestedPicks(state: GameState): string[] {
  const list = rosterList(state)
  const sig = list.flatMap((p) => p.champs)
  const patch = state.patch?.champs ?? []
  return [...sig, ...patch].filter((c, i, arr) => arr.indexOf(c) === i).slice(0, 16)
}

export function stageLabel(stage: Stage): string {
  const map: Record<Stage, string> = {
    hub: 'Inicio',
    setup: 'Identidad',
    draftTeam: 'Draft · Equipo',
    draftPlayer: 'Draft · Jugador',
    coach: 'Cuerpo técnico',
    bootcamp: 'Bootcamp',
    patch: 'Parche',
    draw: 'Sorteo',
    playin: 'Play-In',
    swiss: 'Swiss',
    knockout: 'Playoffs',
    eliminated: 'Eliminados',
    champion: 'Campeones',
  }
  return map[stage]
}
