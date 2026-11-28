import { REGION_LABEL, ROLE_LABEL, TEAMS } from './data'
import { identityOf, mulberry32, pickN } from './engine'
import type { Player, Region, Role, Style } from './types'

export type CareerStage =
  | 'idle'
  | 'create'
  | 'legends'
  | 'offer'
  | 'season'
  | 'spring'
  | 'msi'
  | 'summer'
  | 'worlds'
  | 'decision'
  | 'retired'
export type CareerStat = 'laning' | 'teamfight' | 'mechanics' | 'macro' | 'mentality'
export type CareerPlan = 'early' | 'scaling' | 'flex'
export type ClubTier = 'academy' | 'mid' | 'elite'

export const CAREER_STATS: CareerStat[] = ['laning', 'teamfight', 'mechanics', 'macro', 'mentality']
export const STAT_LABEL: Record<CareerStat, string> = {
  laning: 'Lane',
  teamfight: 'Fight',
  mechanics: 'Mech',
  macro: 'Macro',
  mentality: 'Mental',
}

export const CAREER_REGIONS: Region[] = ['LCK', 'LPL', 'LEC', 'LCS']

export interface CareerClub {
  id: string
  name: string
  short: string
  region: Region
  power: number
  color: string
  tier: ClubTier
}

export interface CareerTitle {
  year: number
  name: string
  org: string
}

export interface SplitResult {
  wins: number
  losses: number
  finish: string
  champion: boolean
}

export interface WorldsSeries {
  id: string
  label: string
  opponent: string
  oppShort: string
  power: number
  bestOf: 1 | 3 | 5
  playerScore: number
  enemyScore: number
  result: 'win' | 'loss' | null
}

export interface SeasonLog {
  year: number
  org: string
  orgShort: string
  orgColor: string
  age: number
  ovr: number
  ovrDelta: number
  spring: SplitResult
  summer: SplitResult
  msi: string | null
  worlds: string | null
  titles: string[]
  games: number
  kills: number
  deaths: number
  assists: number
}

export interface CareerDecision {
  id: string
  title: string
  blurb: string
  stat?: CareerStat
  bump: number
}

export interface CareerState {
  stage: CareerStage
  seed: number
  you: Player | null
  potential: number
  peak: number
  age: number
  year: number
  retireAge: number
  region: Region
  jersey: number
  club: CareerClub | null
  teammates: Player[]
  legends: Player[]
  legendIndex: number
  stolen: Partial<Record<CareerStat, number>>
  offers: CareerClub[]
  titles: CareerTitle[]
  history: SeasonLog[]
  lastSeason: SeasonLog | null
  form: number
  msi: WorldsSeries[]
  msiIndex: number
  worlds: WorldsSeries[]
  worldsIndex: number
  decisionOptions: CareerDecision[]
  transferOffers: CareerClub[]
  recap: string
  verdict: string
}

export const CAREER_CLUBS: CareerClub[] = [
  { id: 't1', name: 'T1', short: 'T1', region: 'LCK', power: 94, color: '#e2012d', tier: 'elite' },
  { id: 'gen', name: 'Gen.G', short: 'GEN', region: 'LCK', power: 93, color: '#aa8a3c', tier: 'elite' },
  { id: 'hle', name: 'Hanwha Life', short: 'HLE', region: 'LCK', power: 88, color: '#ff6600', tier: 'elite' },
  { id: 'dk', name: 'Dplus KIA', short: 'DK', region: 'LCK', power: 84, color: '#0b3d91', tier: 'mid' },
  { id: 'kt', name: 'KT Rolster', short: 'KT', region: 'LCK', power: 81, color: '#e10600', tier: 'mid' },
  { id: 'drx', name: 'DRX', short: 'DRX', region: 'LCK', power: 76, color: '#1e3a8a', tier: 'mid' },
  { id: 'ns', name: 'Nongshim RedForce', short: 'NS', region: 'LCK', power: 69, color: '#c41e3a', tier: 'academy' },
  { id: 'bro', name: 'BRION', short: 'BRO', region: 'LCK', power: 64, color: '#6b8e23', tier: 'academy' },
  { id: 'blg', name: 'Bilibili Gaming', short: 'BLG', region: 'LPL', power: 92, color: '#00a1d6', tier: 'elite' },
  { id: 'jdg', name: 'JD Gaming', short: 'JDG', region: 'LPL', power: 89, color: '#c41e3a', tier: 'elite' },
  { id: 'tes', name: 'Top Esports', short: 'TES', region: 'LPL', power: 87, color: '#e10600', tier: 'elite' },
  { id: 'al', name: "Anyone's Legend", short: 'AL', region: 'LPL', power: 84, color: '#7c3aed', tier: 'mid' },
  { id: 'lng', name: 'LNG Esports', short: 'LNG', region: 'LPL', power: 82, color: '#e10600', tier: 'mid' },
  { id: 'edg', name: 'EDward Gaming', short: 'EDG', region: 'LPL', power: 80, color: '#b08d57', tier: 'mid' },
  { id: 'ig', name: 'Invictus Gaming', short: 'IG', region: 'LPL', power: 76, color: '#d4af37', tier: 'mid' },
  { id: 'we', name: 'Team WE', short: 'WE', region: 'LPL', power: 68, color: '#c41e3a', tier: 'academy' },
  { id: 'omg', name: 'Oh My God', short: 'OMG', region: 'LPL', power: 64, color: '#f5c518', tier: 'academy' },
  { id: 'g2', name: 'G2 Esports', short: 'G2', region: 'LEC', power: 86, color: '#c9aa71', tier: 'elite' },
  { id: 'fnc', name: 'Fnatic', short: 'FNC', region: 'LEC', power: 83, color: '#ff5900', tier: 'elite' },
  { id: 'mad', name: 'MAD Lions', short: 'MAD', region: 'LEC', power: 78, color: '#f5c518', tier: 'mid' },
  { id: 'kc', name: 'Karmine Corp', short: 'KC', region: 'LEC', power: 77, color: '#0055a5', tier: 'mid' },
  { id: 'rge', name: 'Rogue', short: 'RGE', region: 'LEC', power: 71, color: '#00b4d8', tier: 'academy' },
  { id: 'vit', name: 'Team Vitality', short: 'VIT', region: 'LEC', power: 69, color: '#ffed00', tier: 'academy' },
  { id: 'c9', name: 'Cloud9', short: 'C9', region: 'LCS', power: 81, color: '#0ea5e9', tier: 'elite' },
  { id: 'fly', name: 'FlyQuest', short: 'FLY', region: 'LCS', power: 80, color: '#0f9d58', tier: 'elite' },
  { id: 'tl', name: 'Team Liquid', short: 'TL', region: 'LCS', power: 77, color: '#54595f', tier: 'mid' },
  { id: 'nrg', name: 'NRG', short: 'NRG', region: 'LCS', power: 73, color: '#ffd100', tier: 'mid' },
  { id: 'dig', name: 'Dignitas', short: 'DIG', region: 'LCS', power: 66, color: '#ff6600', tier: 'academy' },
  { id: '100', name: '100 Thieves', short: '100', region: 'LCS', power: 67, color: '#ff4655', tier: 'academy' },
]

const ROLE_LINE: Record<Role, { k: number; d: number; a: number }> = {
  TOP: { k: 2.6, d: 2.7, a: 5.4 },
  JGL: { k: 2.4, d: 2.6, a: 8.4 },
  MID: { k: 3.5, d: 2.5, a: 6.4 },
  ADC: { k: 3.9, d: 2.3, a: 5.8 },
  SUP: { k: 0.9, d: 2.8, a: 11.4 },
}

const ROLE_CHAMPS: Record<Role, string[]> = {
  TOP: ['Aatrox', 'Camille', 'Jax', "K'Sante", 'Jayce', 'Gnar', 'Renekton', 'Ornn'],
  JGL: ['Lee Sin', 'Vi', 'Sejuani', 'Viego', 'Elise', 'Xin Zhao', 'Maokai', 'Nidalee'],
  MID: ['Azir', 'Orianna', 'Ahri', 'Sylas', 'LeBlanc', 'Viktor', 'Yone', 'Corki'],
  ADC: ['Jinx', "Kai'Sa", 'Varus', 'Ashe', 'Aphelios', 'Zeri', 'Lucian', 'Ezreal'],
  SUP: ['Rakan', 'Nautilus', 'Alistar', 'Lulu', 'Thresh', 'Rell', 'Karma', 'Milio'],
}

const NICKS = [
  'Pike', 'Nox', 'Vellum', 'Ardent', 'Kite', 'Sable', 'Rune', 'Flux', 'Ember', 'Quartz',
  'Harbor', 'Onyx', 'Drift', 'Wisp', 'North', 'Ashen', 'Volt', 'Marrow', 'Glint', 'Hollow',
  'Brine', 'Cinder', 'Dusk', 'Fable', 'Gleam', 'Haze', 'Ivory', 'Jolt', 'Knell', 'Lumen',
]

const REGION_FLOOR: Record<Region, number> = { LCK: 74, LPL: 73, LEC: 70, LCS: 69, PCS: 66, LMS: 66, INT: 68 }

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n))
}

function rngOf(state: CareerState) {
  state.seed = (state.seed + 0x9e3779b9) >>> 0
  return mulberry32(state.seed)
}

const WEIGHT: Record<Role, number[]> = {
  TOP: [1.15, 1, 1, 1, 0.9],
  JGL: [0.75, 1.1, 0.95, 1.25, 1],
  MID: [1.2, 1, 1.2, 1, 1],
  ADC: [1.1, 1.2, 1.2, 0.75, 1],
  SUP: [0.8, 1.2, 0.85, 1.2, 1.1],
}

export function careerOvr(p: Pick<Player, 'role' | 'laning' | 'teamfight' | 'mechanics' | 'macro' | 'mentality'>) {
  const w = WEIGHT[p.role]
  const vals = [p.laning, p.teamfight, p.mechanics, p.macro, p.mentality]
  const sum = vals.reduce((s, v, i) => s + v * w[i], 0)
  return sum / w.reduce((s, v) => s + v, 0)
}

export function ovrLabel(n: number) {
  return Math.round(n)
}

function toRookie(stat: number) {
  return clamp(Math.round(55 + (stat - 72) * 0.58), 56, 79)
}

function legendPool(): Player[] {
  const best = new Map<string, Player>()
  for (const t of TEAMS) {
    for (const p of t.players) {
      const id = identityOf(p)
      const prev = best.get(id)
      if (!prev || careerOvr(p) > careerOvr(prev)) best.set(id, p)
    }
  }
  return [...best.values()].sort((a, b) => careerOvr(b) - careerOvr(a)).slice(0, 36)
}

function makeYou(
  name: string,
  role: Role,
  region: Region,
  style: Style,
  jersey: number,
  stolen: Partial<Record<CareerStat, number>>,
  year: number,
): Player {
  const stat = (k: CareerStat) => stolen[k] ?? 62
  return {
    id: `you-${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
    name: name.trim() || 'Prospect',
    role,
    year,
    team: '',
    teamShort: '',
    region,
    finish: 'groups',
    laning: stat('laning'),
    teamfight: stat('teamfight'),
    mechanics: stat('mechanics'),
    macro: stat('macro'),
    mentality: stat('mentality'),
    style,
    champs: ROLE_CHAMPS[role].slice(0, 4),
    note: `#${jersey} · prospecto ${ROLE_LABEL[role]} de ${REGION_LABEL[region]}`,
  }
}

function makeTeammate(role: Role, club: CareerClub, year: number, rng: () => number): Player {
  const base = club.power + (rng() - 0.5) * 10
  const jitter = () => clamp(Math.round(base + (rng() - 0.5) * 8), 58, 96)
  const nick = NICKS[Math.floor(rng() * NICKS.length)]
  return {
    id: `${club.short}-${role}-${year}-${nick}`.toLowerCase(),
    name: nick,
    role,
    year,
    team: club.name,
    teamShort: club.short,
    region: club.region,
    finish: club.tier === 'elite' ? 'semis' : club.tier === 'mid' ? 'quarters' : 'groups',
    laning: jitter(),
    teamfight: jitter(),
    mechanics: jitter(),
    macro: jitter(),
    mentality: jitter(),
    style: (['aggressive', 'control', 'carry', 'utility', 'tempo'] as Style[])[Math.floor(rng() * 5)],
    champs: ROLE_CHAMPS[role].slice(0, 3),
    note: `${ROLE_LABEL[role]} de ${club.short}`,
  }
}

function fillRoster(state: CareerState) {
  if (!state.you || !state.club) return
  const rng = rngOf(state)
  const others = (['TOP', 'JGL', 'MID', 'ADC', 'SUP'] as Role[]).filter((r) => r !== state.you!.role)
  const names = pickN(NICKS, others.length, rng)
  state.teammates = others.map((r, i) => {
    const p = makeTeammate(r, state.club!, state.year, rng)
    p.name = names[i] ?? p.name
    p.id = `${state.club!.short}-${r}-${state.year}-${p.name}`.toLowerCase()
    return p
  })
  state.you.team = state.club.name
  state.you.teamShort = state.club.short
  state.you.year = state.year
  state.you.region = state.club.region
}

function teamPower(state: CareerState) {
  if (!state.you || !state.club) return 60
  const you = careerOvr(state.you)
  const mates = state.teammates.reduce((s, p) => s + careerOvr(p), 0) / Math.max(1, state.teammates.length)
  return state.club.power * 0.58 + you * 0.25 + mates * 0.17 + state.form * 0.8
}

function simSplit(power: number, floor: number, rng: () => number): SplitResult {
  let wins = 0
  const games = 18
  const p = 1 / (1 + Math.exp(-(power - floor) / 6.2))
  for (let i = 0; i < games; i++) if (rng() < p) wins += 1
  const losses = games - wins
  const champion = wins >= 13 && rng() < p + 0.08
  const finish = champion
    ? 'Campeón'
    : wins >= 12
      ? 'Finalista'
      : wins >= 10
        ? 'Semis'
        : wins >= 8
          ? 'Playoffs'
          : 'Fuera'
  return { wins, losses, finish, champion }
}

function worldsQualify(region: Region, summer: SplitResult, spring: SplitResult) {
  if (region === 'LCK' || region === 'LPL') return summer.finish !== 'Fuera' || spring.champion
  if (region === 'LEC') return summer.finish === 'Campeón' || summer.finish === 'Finalista' || spring.champion
  return summer.finish === 'Campeón' || summer.finish === 'Finalista'
}

function msiQualify(_region: Region, spring: SplitResult) {
  return spring.finish !== 'Fuera'
}

function emptySplit(): SplitResult {
  return { wins: 0, losses: 0, finish: 'Pendiente', champion: false }
}

function worldOpp(state: CareerState, minPower: number) {
  const rng = rngOf(state)
  const pool = CAREER_CLUBS.filter((c) => c.id !== state.club?.id && c.power >= minPower - 8)
  return pool[Math.floor(rng() * pool.length)] ?? CAREER_CLUBS[0]
}

function buildWorlds(state: CareerState, needPlayIn: boolean): WorldsSeries[] {
  const series: WorldsSeries[] = []
  if (needPlayIn) series.push(makeKo('playin', 'Play-In', worldOpp(state, 74), 5))
  series.push(makeKo('swiss', 'Swiss', worldOpp(state, 80), 5))
  series.push(makeKo('qf', 'Cuartos', worldOpp(state, 84), 5))
  series.push(makeKo('sf', 'Semifinal', worldOpp(state, 88), 5))
  series.push(makeKo('finals', 'Final', worldOpp(state, 92), 5))
  return series
}

function buildMsi(state: CareerState): WorldsSeries[] {
  return [
    makeKo('rumble', 'Rumble', worldOpp(state, 82), 3),
    makeKo('sf', 'Semifinal', worldOpp(state, 86), 5),
    makeKo('finals', 'Final', worldOpp(state, 90), 5),
  ]
}

function makeKo(id: string, label: string, club: CareerClub, bestOf: 1 | 3 | 5 = 5): WorldsSeries {
  return {
    id,
    label,
    opponent: club.name,
    oppShort: club.short,
    power: club.power,
    bestOf,
    playerScore: 0,
    enemyScore: 0,
    result: null,
  }
}

function ageGrowth(age: number) {
  if (age <= 20) return 4.4
  if (age <= 23) return 3.1
  if (age <= 26) return 1.4
  if (age <= 28) return -0.2
  return -1.8
}

function applyOvr(state: CareerState, delta: number) {
  if (!state.you) return 0
  const before = careerOvr(state.you)
  const room = state.potential - before
  let raw = delta
  if (raw > 0) {
    const taper = room <= 0 ? 0 : clamp(room / 14, 0.4, 1)
    raw = Math.min(raw * taper, Math.max(0, room))
  }
  const per = raw / 5
  for (const k of CAREER_STATS) {
    state.you[k] = clamp(state.you[k] + per, 48, 99)
  }
  const now = careerOvr(state.you)
  state.peak = Math.max(state.peak, now)
  return now - before
}

function splitGrade(finish: string) {
  if (finish === 'Campeón') return 3.4
  if (finish === 'Finalista') return 2.2
  if (finish === 'Semis') return 1.4
  if (finish === 'Playoffs') return 0.7
  return -0.15
}

function splitDelta(state: CareerState, split: SplitResult) {
  const games = split.wins + split.losses
  const winP = games ? split.wins / games : 0
  const winN = (winP - 0.4) * 4.5
  const hard = REGION_FLOOR[state.region] >= 76
  const regionN = hard ? (winP >= 0.5 ? 0.5 : winP < 0.38 ? -0.1 : 0.15) : 0.12
  return clamp(
    ageGrowth(state.age) * 0.5 + winN + splitGrade(split.finish) * 0.85 + regionN + state.form * 0.12,
    -2.2,
    5.2,
  )
}

function kdaDelta(log: SeasonLog) {
  const kda = (log.kills + log.assists) / Math.max(1, log.deaths)
  return clamp((kda - 2.8) * 0.55, -0.8, 1.8)
}

function worldsBonus(label: string | null) {
  if (!label) return 0
  if (label.startsWith('Campeón')) return 3.4
  if (label.startsWith('Sub')) return 2
  if (label.startsWith('Semi')) return 1.3
  if (label.startsWith('Cuartos')) return 0.7
  if (label.startsWith('Swiss')) return 0.35
  if (label.startsWith('Play-In')) return 0.2
  return 0
}

function msiBonus(label: string | null) {
  if (!label) return 0
  if (label.startsWith('Campeón')) return 2.4
  if (label.startsWith('Sub')) return 1.5
  if (label.startsWith('Semi')) return 0.85
  if (label.startsWith('Rumble')) return 0.3
  return 0
}

function applyPhaseOvr(state: CareerState, log: SeasonLog, raw: number) {
  if (!state.you) return
  const extra = applyOvr(state, raw)
  log.ovr = careerOvr(state.you)
  log.ovrDelta += extra
}

function planBoost(you: Player, plan: CareerPlan) {
  if (plan === 'early') return you.style === 'aggressive' || you.style === 'tempo' ? 2.2 : -1
  if (plan === 'scaling') return you.style === 'carry' || you.style === 'control' ? 2.2 : -0.8
  return 1.1
}

function linePerGame(ovr: number, won: boolean, role: Role, rng: () => number) {
  const base = ROLE_LINE[role]
  const skill = clamp(0.7 + (ovr - 58) * 0.02, 0.62, 1.42)
  const winN = won ? 1.14 : 0.86
  const noise = () => 0.78 + rng() * 0.44
  const deathN = (won ? 0.82 : 1.2) * clamp(1.12 - skill * 0.28, 0.72, 1.25)
  return {
    kills: Math.max(0, base.k * skill * winN * noise()),
    deaths: Math.max(0.2, base.d * deathN * noise()),
    assists: Math.max(0, base.a * skill * winN * noise()),
  }
}

function tallyMap(state: CareerState, won: boolean) {
  const log = state.lastSeason
  const you = state.you
  if (!log || !you) return
  const rng = rngOf(state)
  const line = linePerGame(careerOvr(you), won, you.role, rng)
  log.games += 1
  log.kills += Math.max(0, Math.round(line.kills))
  log.deaths += Math.max(0, Math.round(line.deaths))
  log.assists += Math.max(0, Math.round(line.assists))
}

function boxScore(ovr: number, games: number, winP: number, role: Role, rng: () => number) {
  let kills = 0
  let deaths = 0
  let assists = 0
  for (let i = 0; i < games; i++) {
    const line = linePerGame(ovr, rng() < winP, role, rng)
    kills += line.kills
    deaths += line.deaths
    assists += line.assists
  }
  return {
    games,
    kills: Math.max(1, Math.round(kills)),
    deaths: Math.max(1, Math.round(deaths)),
    assists: Math.max(1, Math.round(assists)),
  }
}

export function careerTotals(history: SeasonLog[]) {
  return history.reduce(
    (s, h) => ({
      games: s.games + h.games,
      kills: s.kills + h.kills,
      deaths: s.deaths + h.deaths,
      assists: s.assists + h.assists,
    }),
    { games: 0, kills: 0, deaths: 0, assists: 0 },
  )
}

export function kdaRatio(kills: number, deaths: number, assists: number) {
  return (kills + assists) / Math.max(1, deaths)
}

function seasonLogs(state: CareerState): SeasonLog[] {
  const logs = [...state.history]
  const last = state.lastSeason
  if (last && !logs.some((h) => h.year === last.year && h.age === last.age)) logs.push(last)
  return logs
}

function intlRank(label: string | null) {
  if (!label || label === 'No clasificó' || label === 'Pendiente') return 99
  if (label.startsWith('Campeón')) return 0
  if (label.startsWith('Sub')) return 1
  if (label.startsWith('Semi')) return 2
  if (label.startsWith('Cuartos')) return 3
  if (label.startsWith('Swiss') || label.startsWith('Rumble')) return 4
  if (label.startsWith('Play-In')) return 5
  return 80
}

function bestIntl(labels: (string | null)[]) {
  let best: string | null = null
  let rank = 99
  for (const label of labels) {
    const r = intlRank(label)
    if (r < rank) {
      rank = r
      best = label
    }
  }
  return best
}

export interface CareerClubStint {
  name: string
  short: string
  color: string
  years: number
}

export interface CareerSummary {
  logs: SeasonLog[]
  years: number
  fromYear: number
  toYear: number
  games: number
  kills: number
  deaths: number
  assists: number
  kda: number
  peak: number
  startOvr: number
  endOvr: number
  clubs: CareerClubStint[]
  worlds: CareerTitle[]
  msi: CareerTitle[]
  splits: CareerTitle[]
  worldsApps: number
  worldsBest: string | null
  msiApps: number
  msiBest: string | null
  bestYear: SeasonLog | null
}

export function careerSummary(state: CareerState): CareerSummary {
  const logs = seasonLogs(state)
  const box = careerTotals(logs)
  const first = logs[0]
  const last = logs[logs.length - 1]
  const clubs: CareerClubStint[] = []
  for (const log of logs) {
    const prev = clubs.find((c) => c.short === log.orgShort)
    if (prev) prev.years += 1
    else clubs.push({ name: log.org, short: log.orgShort, color: log.orgColor, years: 1 })
  }
  let bestYear: SeasonLog | null = null
  for (const log of logs) {
    if (!bestYear) {
      bestYear = log
      continue
    }
    if (log.titles.length > bestYear.titles.length) bestYear = log
    else if (log.titles.length === bestYear.titles.length && log.ovr > bestYear.ovr) bestYear = log
  }
  return {
    logs,
    years: logs.length,
    fromYear: first?.year ?? state.year,
    toYear: last?.year ?? state.year,
    ...box,
    kda: kdaRatio(box.kills, box.deaths, box.assists),
    peak: Math.round(state.peak),
    startOvr: Math.round((first?.ovr ?? 0) - (first?.ovrDelta ?? 0)),
    endOvr: state.you ? ovrLabel(careerOvr(state.you)) : ovrLabel(last?.ovr ?? 0),
    clubs,
    worlds: state.titles.filter((t) => t.name === 'Worlds'),
    msi: state.titles.filter((t) => t.name === 'MSI'),
    splits: state.titles.filter((t) => t.name !== 'Worlds' && t.name !== 'MSI'),
    worldsApps: logs.filter((l) => l.worlds && l.worlds !== 'No clasificó').length,
    worldsBest: bestIntl(logs.map((l) => l.worlds)),
    msiApps: logs.filter((l) => l.msi && l.msi !== 'No clasificó').length,
    msiBest: bestIntl(logs.map((l) => l.msi)),
    bestYear,
  }
}

export function careerRecapText(state: CareerState) {
  const you = state.you
  const s = careerSummary(state)
  const titleLine = (t: CareerTitle) => `${t.year} ${t.name} · ${t.org}`
  const lines = [
    `${you?.name ?? 'Prospect'} · ${you ? ROLE_LABEL[you.role] : ''} · ${REGION_LABEL[state.region]} · ${state.verdict}`,
    `${s.fromYear}–${s.toYear} · ${s.years} ${s.years === 1 ? 'temporada' : 'temporadas'} · pico ${s.peak} OVR · final ${s.endOvr}`,
    `${s.games} PJ · ${s.kills} / ${s.deaths} / ${s.assists} · ${s.kda.toFixed(2)} KDA`,
    `Worlds ${s.worlds.length} (${s.worldsApps} ${s.worldsApps === 1 ? 'vez' : 'veces'}) · mejor ${s.worldsBest ?? '—'}`,
    `MSI ${s.msi.length} (${s.msiApps} ${s.msiApps === 1 ? 'vez' : 'veces'}) · mejor ${s.msiBest ?? '—'}`,
    `Splits ${s.splits.length}`,
    `Clubes: ${s.clubs.map((c) => `${c.short} (${c.years})`).join(' · ') || '—'}`,
  ]
  if (s.worlds.length) lines.push(`Copas Worlds: ${s.worlds.map(titleLine).join(', ')}`)
  if (s.msi.length) lines.push(`Copas MSI: ${s.msi.map(titleLine).join(', ')}`)
  if (s.splits.length) lines.push(`Ligas: ${s.splits.map(titleLine).join(', ')}`)
  if (s.bestYear) {
    lines.push(
      `Mejor año: ${s.bestYear.year} ${s.bestYear.orgShort} · ${ovrLabel(s.bestYear.ovr)} OVR · ${s.bestYear.titles.join(', ') || 'sin títulos'}`,
    )
  }
  return lines.join('\n')
}

function offerClubs(state: CareerState): CareerClub[] {
  const rng = rngOf(state)
  const ovr = state.you ? careerOvr(state.you) : 64
  const pool = CAREER_CLUBS.filter((c) => c.region === state.region)
  const academy = pool.filter((c) => c.tier === 'academy')
  const mid = pool.filter((c) => c.tier === 'mid')
  const elite = pool.filter((c) => c.tier === 'elite')
  const pick = (arr: CareerClub[], n: number) => pickN(arr.length ? arr : pool, n, rng)
  if (ovr < 68) return [...pick(academy, 2), ...pick(mid, 1)]
  if (ovr < 74) return [...pick(academy, 1), ...pick(mid, 2)]
  return [...pick(mid, 2), ...pick(elite, 1)]
}

function transferPool(state: CareerState): CareerClub[] {
  if (!state.you || !state.club) return []
  const rng = rngOf(state)
  const ovr = careerOvr(state.you)
  const pool = CAREER_CLUBS.filter((c) => c.region === state.region && c.id !== state.club!.id)
  const want = pool.filter((c) => Math.abs(c.power - ovr) < 14 && (c.power >= state.club!.power - 4 || ovr >= c.power - 6))
  return pickN(want.length >= 2 ? want : pool, 2, rng)
}

const TRAIN: CareerDecision[] = [
  { id: 'lane', title: 'Laboratorio de lane', blurb: 'Extra de lane encima del año.', stat: 'laning', bump: 1.3 },
  { id: 'mech', title: 'Mecánicas a muerte', blurb: 'Extra de mech encima del año.', stat: 'mechanics', bump: 1.3 },
  { id: 'macro', title: 'Film study', blurb: 'Extra de macro encima del año.', stat: 'macro', bump: 1.3 },
  { id: 'fight', title: '5v5 de scrim', blurb: 'Extra de fight encima del año.', stat: 'teamfight', bump: 1.3 },
  { id: 'mental', title: 'Psicólogo del locker', blurb: 'Extra de mental encima del año.', stat: 'mentality', bump: 1.3 },
  { id: 'rest', title: 'Off-season limpio', blurb: 'Forma arriba. El OVR ya lo movió el split.', bump: 0 },
]

function offerDecisions(state: CareerState): CareerDecision[] {
  const rng = rngOf(state)
  return pickN(TRAIN, 3, rng)
}

function verdictOf(state: CareerState) {
  const worlds = state.titles.filter((t) => t.name === 'Worlds').length
  const msi = state.titles.filter((t) => t.name === 'MSI').length
  const splits = state.titles.length - worlds - msi
  const peak = Math.round(state.peak)
  if (worlds >= 2 && peak >= 92) return 'El Fenómeno'
  if (worlds >= 1) return 'Leyenda mundial'
  if (msi >= 1 || splits >= 3) return 'Campeón regional'
  if (state.history.length >= 8 && peak >= 86) return 'All-Pro de hierro'
  if (state.club && CAREER_CLUBS.filter((c) => state.history.some((h) => h.orgShort === c.short)).length >= 4)
    return 'Trotamundos'
  return 'Promesa del circuito'
}

export function initialCareer(seed = Date.now()): CareerState {
  return {
    stage: 'idle',
    seed,
    you: null,
    potential: 88,
    peak: 0,
    age: 18,
    year: 2026,
    retireAge: 30,
    region: 'LCK',
    jersey: 7,
    club: null,
    teammates: [],
    legends: [],
    legendIndex: 0,
    stolen: {},
    offers: [],
    titles: [],
    history: [],
    lastSeason: null,
    form: 0,
    msi: [],
    msiIndex: 0,
    worlds: [],
    worldsIndex: 0,
    decisionOptions: [],
    transferOffers: [],
    recap: '',
    verdict: '',
  }
}

export type CareerAction =
  | { type: 'BEGIN' }
  | { type: 'CREATE'; name: string; role: Role; region: Region; style: Style; jersey: number }
  | { type: 'STEAL'; stat: CareerStat }
  | { type: 'ACCEPT_CLUB'; id: string }
  | { type: 'SIM_YEAR' }
  | { type: 'SIM_SPLIT' }
  | { type: 'WORLDS_PLAN'; plan: CareerPlan }
  | { type: 'PLAY_MAP'; plan: CareerPlan }
  | { type: 'DECIDE'; id: string }
  | { type: 'ACCEPT_TRANSFER'; id: string }
  | { type: 'STAY' }
  | { type: 'RETIRE' }
  | { type: 'TO_HUB' }

function bumpForm(state: CareerState, winP: number, log: SeasonLog) {
  const kda = (log.kills + log.assists) / Math.max(1, log.deaths)
  state.form = clamp((winP - 0.5) * 4 + (kda - 2.2), -4, 5)
}

function simulateSpring(state: CareerState) {
  if (!state.you || !state.club) return
  const rng = rngOf(state)
  const spring = simSplit(teamPower(state), REGION_FLOOR[state.region], rng)
  const titles: string[] = []
  if (spring.champion) {
    titles.push(`${state.region} Spring`)
    state.titles.push({ year: state.year, name: `${state.region} Spring`, org: state.club.short })
  }
  const games = spring.wins + spring.losses
  const winP = spring.wins / Math.max(1, games)
  const box = boxScore(careerOvr(state.you), games, winP, state.you.role, rng)
  const log: SeasonLog = {
    year: state.year,
    org: state.club.name,
    orgShort: state.club.short,
    orgColor: state.club.color,
    age: state.age,
    ovr: careerOvr(state.you),
    ovrDelta: 0,
    spring,
    summer: emptySplit(),
    msi: null,
    worlds: null,
    titles,
    ...box,
  }
  applyPhaseOvr(state, log, splitDelta(state, spring) + kdaDelta(log) * 0.4)
  state.lastSeason = log
  bumpForm(state, winP, log)
  if (msiQualify(state.region, spring)) {
    state.msi = buildMsi(state)
    state.msiIndex = 0
    state.stage = 'msi'
    state.recap = `Spring ${spring.finish}. Clasificaste a MSI.`
  } else {
    log.msi = 'No clasificó'
    state.stage = 'summer'
    state.recap = `Spring ${spring.finish}. Directo a Summer.`
  }
}

function simulateSummer(state: CareerState) {
  const log = state.lastSeason
  if (!state.you || !state.club || !log || log.year !== state.year) return
  const rng = rngOf(state)
  const power = teamPower(state) + (log.spring.champion ? 1.4 : 0) + (log.msi === 'Campeón' ? 1.2 : 0)
  const summer = simSplit(power, REGION_FLOOR[state.region] + 0.6, rng)
  log.summer = summer
  if (summer.champion) {
    log.titles.push(`${state.region} Summer`)
    state.titles.push({ year: state.year, name: `${state.region} Summer`, org: state.club.short })
  }
  const games = summer.wins + summer.losses
  const winP = summer.wins / Math.max(1, games)
  const box = boxScore(careerOvr(state.you), games, winP, state.you.role, rng)
  log.games += box.games
  log.kills += box.kills
  log.deaths += box.deaths
  log.assists += box.assists
  applyPhaseOvr(state, log, splitDelta(state, summer) + kdaDelta(log) * 0.6)
  bumpForm(state, winP, log)
  if (worldsQualify(state.region, summer, log.spring)) {
    const needPlayIn =
      summer.finish === 'Fuera' ||
      (summer.finish === 'Playoffs' && (state.region === 'LEC' || state.region === 'LCS'))
    state.worlds = buildWorlds(state, needPlayIn)
    state.worldsIndex = 0
    state.stage = 'worlds'
    state.recap = `Summer ${summer.finish}. Worlds te espera.`
  } else {
    log.worlds = 'No clasificó'
    finishYear(state, log)
  }
}

function simulateSplit(state: CareerState) {
  if (state.stage === 'season') state.stage = 'spring'
  if (state.stage === 'spring') simulateSpring(state)
  else if (state.stage === 'summer') simulateSummer(state)
}

function finishYear(state: CareerState, log: SeasonLog) {
  applyPhaseOvr(state, log, worldsBonus(log.worlds))
  state.lastSeason = log
  state.history.push(log)
  state.decisionOptions = offerDecisions(state)
  state.transferOffers = transferPool(state)
  state.stage = 'decision'
}

function currentBracket(state: CareerState) {
  if (state.stage === 'msi') return { list: state.msi, index: state.msiIndex, key: 'msi' as const }
  return { list: state.worlds, index: state.worldsIndex, key: 'worlds' as const }
}

function closeMsi(state: CareerState, series: WorldsSeries) {
  const log = state.lastSeason
  if (!log || !state.club) return
  if (series.result === 'win' && series.id === 'finals') {
    log.msi = 'Campeón'
    log.titles.push('MSI')
    state.titles.push({ year: state.year, name: 'MSI', org: state.club.short })
  } else if (series.id === 'finals') log.msi = 'Subcampeón'
  else if (series.id === 'sf') log.msi = 'Semifinal'
  else log.msi = `Rumble ${series.playerScore}-${series.enemyScore}`
  applyPhaseOvr(state, log, msiBonus(log.msi))
  state.stage = 'summer'
  state.recap = `MSI: ${log.msi}. Vuelve ${state.region} Summer.`
}

function closeWorlds(state: CareerState, series: WorldsSeries) {
  const log = state.lastSeason
  if (!log || !state.club) return
  if (series.result === 'win' && series.id === 'finals') {
    log.worlds = 'Campeón del Mundo'
    log.titles.push('Worlds')
    state.titles.push({ year: state.year, name: 'Worlds', org: state.club.short })
  } else if (series.id === 'finals') log.worlds = 'Subcampeón'
  else if (series.id === 'sf') log.worlds = 'Semifinal'
  else if (series.id === 'qf') log.worlds = 'Cuartos'
  else if (series.id === 'playin') log.worlds = `Play-In ${series.playerScore}-${series.enemyScore}`
  else log.worlds = `Swiss ${series.playerScore}-${series.enemyScore}`
  finishYear(state, log)
}

function playIntlMap(state: CareerState, plan: CareerPlan) {
  if ((state.stage !== 'msi' && state.stage !== 'worlds') || !state.you || !state.club) return
  const { list, index, key } = currentBracket(state)
  const series = list[index]
  if (!series || series.result) return
  const rng = rngOf(state)
  const p = 1 / (1 + Math.exp(-(teamPower(state) + planBoost(state.you, plan) - series.power) / 6.4))
  const won = rng() < p
  if (won) series.playerScore += 1
  else series.enemyScore += 1
  tallyMap(state, won)
  const need = Math.ceil(series.bestOf / 2)
  if (series.playerScore < need && series.enemyScore < need) return
  series.result = series.playerScore > series.enemyScore ? 'win' : 'loss'
  if (series.result === 'loss' || series.id === 'finals') {
    if (key === 'msi') closeMsi(state, series)
    else closeWorlds(state, series)
    return
  }
  if (key === 'msi') state.msiIndex += 1
  else state.worldsIndex += 1
}

export function reduceCareer(state: CareerState, action: CareerAction): CareerState {
  const s: CareerState = structuredClone(state)
  switch (action.type) {
    case 'BEGIN': {
      const next = initialCareer((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0)
      next.stage = 'create'
      return next
    }
    case 'CREATE': {
      s.region = action.region
      s.jersey = clamp(action.jersey, 0, 99)
      const rng = rngOf(s)
      s.legends = pickN(legendPool(), 5, rng)
      s.legendIndex = 0
      s.stolen = {}
      s.you = makeYou(action.name, action.role, action.region, action.style, s.jersey, {}, s.year)
      s.stage = 'legends'
      return s
    }
    case 'STEAL': {
      if (s.stage !== 'legends' || s.stolen[action.stat] != null) return s
      const legend = s.legends[s.legendIndex]
      if (!legend) return s
      s.stolen[action.stat] = toRookie(legend[action.stat])
      s.legendIndex += 1
      if (s.legendIndex >= 5) {
        const avg = CAREER_STATS.reduce((n, k) => n + (s.stolen[k] ?? 62), 0) / 5
        s.potential = clamp(Math.round(82 + (avg - 64) * 0.9 + (legendPool()[0] ? 2 : 0)), 84, 97)
        s.you = makeYou(s.you?.name ?? 'Prospect', s.you!.role, s.region, s.you!.style, s.jersey, s.stolen, s.year)
        s.peak = careerOvr(s.you)
        s.offers = offerClubs(s)
        s.stage = 'offer'
      }
      return s
    }
    case 'ACCEPT_CLUB': {
      const club = s.offers.find((c) => c.id === action.id)
      if (!club || !s.you) return s
      s.club = club
      fillRoster(s)
      s.stage = 'spring'
      s.recap = `${club.short} te draftea en el #${s.jersey}. Empieza ${s.year}.`
      return s
    }
    case 'SIM_YEAR':
    case 'SIM_SPLIT': {
      if ((s.stage !== 'season' && s.stage !== 'spring' && s.stage !== 'summer') || !s.you) return s
      simulateSplit(s)
      return s
    }
    case 'WORLDS_PLAN':
    case 'PLAY_MAP': {
      if (s.stage !== 'worlds' && s.stage !== 'msi') return s
      playIntlMap(s, action.plan)
      return s
    }
    case 'DECIDE': {
      const pick = s.decisionOptions.find((d) => d.id === action.id)
      if (!pick || s.stage !== 'decision' || !s.you) return s
      if (pick.stat) {
        s.you[pick.stat] = clamp(s.you[pick.stat] + pick.bump, 48, Math.min(99, s.potential + 4))
      } else {
        s.form = clamp(s.form + 2, -4, 5)
      }
      return advanceYear(s)
    }
    case 'ACCEPT_TRANSFER': {
      const club = s.transferOffers.find((c) => c.id === action.id)
      if (!club || s.stage !== 'decision') return s
      s.club = club
      s.region = club.region
      fillRoster(s)
      s.form = clamp(s.form - 0.5, -4, 5)
      return advanceYear(s)
    }
    case 'STAY': {
      if (s.stage !== 'decision') return s
      return advanceYear(s)
    }
    case 'RETIRE': {
      s.stage = 'retired'
      s.verdict = verdictOf(s)
      return s
    }
    case 'TO_HUB':
      return initialCareer()
    default:
      return s
  }
}

function advanceYear(s: CareerState) {
  s.year += 1
  s.age += 1
  if (s.you) s.you.year = s.year
  fillRoster(s)
  if (s.age >= s.retireAge) {
    s.stage = 'retired'
    s.verdict = verdictOf(s)
    return s
  }
  s.stage = 'spring'
  s.msi = []
  s.msiIndex = 0
  s.worlds = []
  s.worldsIndex = 0
  s.recap = `${s.year} · ${s.club?.short ?? ''} · ${ovrLabel(careerOvr(s.you!))} OVR`
  return s
}

export function careerRail(stage: CareerStage) {
  const map: Record<CareerStage, string> = {
    idle: 'Inicio',
    create: 'Perfil',
    legends: 'Draft',
    offer: 'Cantera',
    season: 'Spring',
    spring: 'Spring',
    msi: 'MSI',
    summer: 'Summer',
    worlds: 'Worlds',
    decision: 'Off-season',
    retired: 'Legado',
  }
  return map[stage]
}

export function seriesNeed(series: WorldsSeries) {
  return Math.ceil(series.bestOf / 2)
}
