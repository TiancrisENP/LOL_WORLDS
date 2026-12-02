import { REGION_LABEL, ROLE_LABEL, ROLES, TEAMS } from './data'
import { identityOf, mulberry32, pickN } from './rng'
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
export type ClubRole = 'figura' | 'titular' | 'rotacion' | 'proyecto'

export const CLUB_ROLE_LABEL: Record<ClubRole, string> = {
  figura: 'Figura',
  titular: 'Titular',
  rotacion: 'Rotación',
  proyecto: 'Proyecto',
}

export function clubRoleOf(ovr: number, club: CareerClub): ClubRole {
  const d = ovr - club.power
  if (d >= 5) return 'figura'
  if (d >= -2) return 'titular'
  if (d >= -8) return 'rotacion'
  return 'proyecto'
}

export const CAREER_STATS: CareerStat[] = ['laning', 'teamfight', 'mechanics', 'macro', 'mentality']
export const STAT_LABEL: Record<CareerStat, string> = {
  laning: 'Lane',
  teamfight: 'Fight',
  mechanics: 'Mech',
  macro: 'Macro',
  mentality: 'Mental',
}

export const CAREER_REGIONS: Region[] = ['LCK', 'LPL', 'LEC', 'LCS', 'PCS', 'VCS', 'CBLOL', 'LLA', 'LJL']
const WILDCARD_REGIONS: ReadonlySet<Region> = new Set(['PCS', 'VCS', 'CBLOL', 'LLA', 'LJL'])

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

export type CupKind = 'worlds' | 'msi' | 'split'

export interface CupCue {
  name: string
  kind: CupKind
  year: number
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
  performance: number
  luck?: number
}

export interface DecisionOutcome {
  label: string
  chance: number
  ovr: number
  form?: number
  minutes?: number
  growth?: number
  stat?: CareerStat
}

export interface CareerDecision {
  id: string
  title: string
  blurb: string
  outcomes: DecisionOutcome[]
  loan?: boolean
  prize?: boolean
}

export type SpinTone = 'up' | 'flat' | 'down' | 'jackpot'

export interface SpinCue {
  title: string
  outcomes: DecisionOutcome[]
  index: number
  before: number
  after: number
  recap: string
}

export function outcomeTone(ovr: number): SpinTone {
  if (ovr >= 4) return 'jackpot'
  if (ovr > 0) return 'up'
  if (ovr < 0) return 'down'
  return 'flat'
}

export function chancePct(chance: number) {
  return Math.round(chance * 100)
}

export function sliceLayout(outcomes: DecisionOutcome[]) {
  const total = outcomes.reduce((s, o) => s + o.chance, 0) || 1
  let acc = 0
  return outcomes.map((o) => {
    const start = acc
    acc += o.chance / total
    return { ...o, start, end: acc, mid: (start + acc) / 2, tone: outcomeTone(o.ovr) }
  })
}

const TONE_COLOR: Record<SpinTone, string> = {
  jackpot: '#f3de8a',
  up: '#3dd68c',
  flat: '#c9aa71',
  down: '#ff6b5a',
}

export function wheelGradient(outcomes: DecisionOutcome[]) {
  const parts = sliceLayout(outcomes).map((s) => `${TONE_COLOR[s.tone]} ${s.start * 360}deg ${s.end * 360}deg`)
  return `conic-gradient(from 0deg, ${parts.join(', ')})`
}

export function spinToDeg(outcomes: DecisionOutcome[], index: number, turns = 5) {
  const layout = sliceLayout(outcomes)
  const mid = layout[index]?.mid ?? 0.5
  return turns * 360 - mid * 360
}

export function ovrDeltaLabel(ovr: number) {
  if (ovr > 0) return `+${ovr}`
  return `${ovr}`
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
  loanOffer: CareerClub | null
  homeClub: CareerClub | null
  onLoan: boolean
  loanReturn: boolean
  minutesMod: number
  growthMod: number
  yearsAtClub: number
  recap: string
  verdict: string
  cupCue: CupCue | null
  spinCue: SpinCue | null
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
  { id: 'psg', name: 'PSG Talon', short: 'PSG', region: 'PCS', power: 76, color: '#e30613', tier: 'elite' },
  { id: 'cfo', name: 'CTBC Flying Oyster', short: 'CFO', region: 'PCS', power: 74, color: '#c4a35a', tier: 'elite' },
  { id: 'dcg', name: 'Deep Cross Gaming', short: 'DCG', region: 'PCS', power: 68, color: '#1d4ed8', tier: 'mid' },
  { id: 'fak', name: 'Frank Esports', short: 'FAK', region: 'PCS', power: 66, color: '#f97316', tier: 'mid' },
  { id: 'jt', name: 'J Team', short: 'JT', region: 'PCS', power: 62, color: '#111827', tier: 'academy' },
  { id: 'byg', name: 'Beyond Gaming', short: 'BYG', region: 'PCS', power: 60, color: '#7c3aed', tier: 'academy' },
  { id: 'gam', name: 'GAM Esports', short: 'GAM', region: 'VCS', power: 76, color: '#e11d48', tier: 'elite' },
  { id: 'vke', name: 'Vikings Esports', short: 'VKE', region: 'VCS', power: 72, color: '#0f766e', tier: 'elite' },
  { id: 'ces', name: 'CERBERUS', short: 'CES', region: 'VCS', power: 68, color: '#b45309', tier: 'mid' },
  { id: 'tw', name: 'Team Whales', short: 'TW', region: 'VCS', power: 66, color: '#0369a1', tier: 'mid' },
  { id: 'fl', name: 'Team Flash', short: 'FL', region: 'VCS', power: 62, color: '#facc15', tier: 'academy' },
  { id: 'mbe', name: 'MGN Blue Esports', short: 'MBE', region: 'VCS', power: 60, color: '#2563eb', tier: 'academy' },
  { id: 'pain', name: 'paiN Gaming', short: 'PNG', region: 'CBLOL', power: 74, color: '#111111', tier: 'elite' },
  { id: 'loud', name: 'LOUD', short: 'LOUD', region: 'CBLOL', power: 73, color: '#7cfc00', tier: 'elite' },
  { id: 'furia', name: 'FURIA', short: 'FUR', region: 'CBLOL', power: 70, color: '#111111', tier: 'mid' },
  { id: 'vks', name: 'Vivo Keyd Stars', short: 'VKS', region: 'CBLOL', power: 68, color: '#f97316', tier: 'mid' },
  { id: 'red', name: 'RED Canids', short: 'RED', region: 'CBLOL', power: 64, color: '#dc2626', tier: 'academy' },
  { id: 'intz', name: 'INTZ', short: 'ITZ', region: 'CBLOL', power: 61, color: '#1d4ed8', tier: 'academy' },
  { id: 'estral', name: 'Estral Esports', short: 'EST', region: 'LLA', power: 70, color: '#e11d48', tier: 'elite' },
  { id: 'isg', name: 'Isurus', short: 'ISG', region: 'LLA', power: 69, color: '#22c55e', tier: 'elite' },
  { id: 'r7', name: 'Rainbow7', short: 'R7', region: 'LLA', power: 65, color: '#a855f7', tier: 'mid' },
  { id: 'inf', name: 'Infinity', short: 'INF', region: 'LLA', power: 64, color: '#0ea5e9', tier: 'mid' },
  { id: 'ak', name: 'All Knights', short: 'AK', region: 'LLA', power: 60, color: '#eab308', tier: 'academy' },
  { id: 'skarma', name: 'Six Karma', short: '6K', region: 'LLA', power: 58, color: '#6366f1', tier: 'academy' },
  { id: 'dfm', name: 'DetonatioN FM', short: 'DFM', region: 'LJL', power: 70, color: '#2563eb', tier: 'elite' },
  { id: 'sengoku', name: 'Sengoku Gaming', short: 'SG', region: 'LJL', power: 68, color: '#b91c1c', tier: 'elite' },
  { id: 'shg', name: 'SoftBank HAWKS', short: 'SHG', region: 'LJL', power: 65, color: '#fbbf24', tier: 'mid' },
  { id: 'axiz', name: 'AXIZ', short: 'AXZ', region: 'LJL', power: 62, color: '#0f766e', tier: 'mid' },
  { id: 'bc', name: 'Burning Core', short: 'BC', region: 'LJL', power: 58, color: '#ea580c', tier: 'academy' },
  { id: 'cga', name: 'Crest Gaming Act', short: 'CGA', region: 'LJL', power: 57, color: '#64748b', tier: 'academy' },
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

const REGION_FLOOR: Record<Region, number> = {
  LCK: 76,
  LPL: 75,
  LEC: 72,
  LCS: 71,
  PCS: 67,
  VCS: 66,
  CBLOL: 66,
  LLA: 64,
  LJL: 63,
  LMS: 67,
  INT: 70,
}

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
  return clamp(Math.round(52 + (stat - 70) * 0.82), 54, 82)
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

function bindYou(state: CareerState) {
  if (!state.you || !state.club) return
  state.you.team = state.club.name
  state.you.teamShort = state.club.short
  state.you.year = state.year
  state.you.region = state.club.region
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
  bindYou(state)
}

function tickRoster(state: CareerState) {
  if (!state.you || !state.club) return
  if (!state.teammates.length) {
    fillRoster(state)
    return
  }
  const rng = rngOf(state)
  if (rng() < 0.32) {
    const i = Math.floor(rng() * state.teammates.length)
    const role = state.teammates[i].role
    const p = makeTeammate(role, state.club, state.year, rng)
    state.teammates[i] = p
  }
  bindYou(state)
}

function youSlot(state: CareerState): ClubRole {
  if (!state.you || !state.club) return 'titular'
  return clubRoleOf(careerOvr(state.you), state.club)
}

function splitAppearances(state: CareerState, rng: () => number) {
  const slot = youSlot(state)
  const base = { figura: 18, titular: 16, rotacion: 12, proyecto: 7 }[slot]
  const extra = state.minutesMod ?? 0
  const jitter = slot === 'figura' ? 0 : Math.floor(rng() * 3) - 1
  return clamp(base + extra + jitter, 4, 18)
}

function teamPower(state: CareerState) {
  if (!state.you || !state.club) return 60
  const you = careerOvr(state.you)
  const mates = state.teammates.reduce((s, p) => s + careerOvr(p), 0) / Math.max(1, state.teammates.length)
  const youW = { figura: 0.18, titular: 0.13, rotacion: 0.08, proyecto: 0.04 }[youSlot(state)]
  return state.club.power * 0.7 + you * youW + mates * 0.14 + state.form * 0.35
}

function simSplit(power: number, floor: number, rng: () => number): SplitResult {
  let wins = 0
  const games = 18
  const p = 1 / (1 + Math.exp(-(power - floor) / 5.4))
  for (let i = 0; i < games; i++) if (rng() < p) wins += 1
  const losses = games - wins
  const champion = wins >= 14 && rng() < p * 0.5
  const finish = champion
    ? 'Campeón'
    : wins >= 13
      ? 'Finalista'
      : wins >= 11
        ? 'Semis'
        : wins >= 9
          ? 'Playoffs'
          : 'Fuera'
  return { wins, losses, finish, champion }
}

export type WorldsPath = 'main' | 'playin' | 'out'

function deepFinish(finish: string) {
  return finish === 'Campeón' || finish === 'Finalista' || finish === 'Semis'
}

export function worldsPath(region: Region, summer: SplitResult, spring: SplitResult): WorldsPath {
  if (region === 'LCK' || region === 'LPL') {
    if (deepFinish(summer.finish)) return 'main'
    if (spring.champion) return 'playin'
    return 'out'
  }
  if (region === 'LEC') {
    if (summer.finish === 'Campeón' || summer.finish === 'Finalista') return 'main'
    if (summer.finish === 'Semis' || summer.finish === 'Playoffs') return 'playin'
    return 'out'
  }
  if (WILDCARD_REGIONS.has(region)) {
    if (summer.champion || summer.finish === 'Campeón') return 'playin'
    return 'out'
  }
  if (summer.finish === 'Campeón') return 'main'
  if (summer.finish === 'Finalista' || summer.finish === 'Semis') return 'playin'
  return 'out'
}

export function msiQualify(region: Region, spring: SplitResult) {
  if (WILDCARD_REGIONS.has(region)) return spring.champion || spring.finish === 'Campeón'
  return spring.finish === 'Campeón' || spring.finish === 'Finalista' || spring.finish === 'Semis'
}

export function msiQualifyHint() {
  return 'MSI: campeón, finalista o semis de Spring. Se juega mapa a mapa.'
}

export function worldsQualifyHint(region: Region) {
  if (region === 'LCK' || region === 'LPL') {
    return 'Worlds: semis o mejor de Summer entran directo. Campeón de Spring con Summer flojo va a Play-In.'
  }
  if (region === 'LEC') {
    return 'Worlds: campeón o finalista de Summer directo; playoffs o semis van a Play-In.'
  }
  if (WILDCARD_REGIONS.has(region)) {
    return 'Worlds: el campeón de Summer entra a Play-In. El resto se queda en casa.'
  }
  return 'Worlds: campeón de Summer directo; finalista o semis van a Play-In.'
}

function emptySplit(): SplitResult {
  return { wins: 0, losses: 0, finish: 'Pendiente', champion: false }
}

function worldOpp(state: CareerState, minPower: number) {
  const rng = rngOf(state)
  const tight = CAREER_CLUBS.filter((c) => c.id !== state.club?.id && c.power >= minPower - 3 && c.power <= minPower + 8)
  const pool = tight.length ? tight : CAREER_CLUBS.filter((c) => c.id !== state.club?.id && c.power >= minPower - 6)
  const pick = pool[Math.floor(rng() * pool.length)] ?? CAREER_CLUBS[0]
  return pick
}

export function swissRecord(list: WorldsSeries[]) {
  const swiss = list.filter((s) => s.id.startsWith('swiss') && s.result)
  return {
    wins: swiss.filter((s) => s.result === 'win').length,
    losses: swiss.filter((s) => s.result === 'loss').length,
  }
}

export function buildCareerWorlds(state: CareerState, needPlayIn: boolean): WorldsSeries[] {
  const series: WorldsSeries[] = []
  if (needPlayIn) series.push(makeKo('playin', 'Play-In', worldOpp(state, 74), 5))
  const swissPower = [78, 80, 82, 84, 86]
  swissPower.forEach((power, i) => {
    series.push(makeKo(`swiss-${i + 1}`, `Swiss #${i + 1}`, worldOpp(state, power), 1))
  })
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

function hashSeed(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Blue-side lineup for the rift. Display-only; does not mutate saves. */
export function careerBlueSide(state: CareerState): Partial<Record<Role, Player>> {
  const map: Partial<Record<Role, Player>> = {}
  if (state.you) map[state.you.role] = state.you
  for (const p of state.teammates) map[p.role] = p
  return map
}

/** Red-side opponent lineup. Seeded from the series so it stays stable without storing a roster. */
export function careerOppSide(series: WorldsSeries, year: number): Partial<Record<Role, Player>> {
  const club =
    CAREER_CLUBS.find((c) => c.short === series.oppShort) ??
    CAREER_CLUBS.find((c) => c.name === series.opponent)
  const stub: CareerClub = club ?? {
    id: series.oppShort.toLowerCase(),
    name: series.opponent,
    short: series.oppShort,
    region: 'INT',
    power: series.power,
    color: '#c41e3a',
    tier: series.power >= 86 ? 'elite' : series.power >= 74 ? 'mid' : 'academy',
  }
  const rng = mulberry32(hashSeed(`${year}|${series.id}|${stub.short}|${stub.name}`))
  const names = pickN(NICKS, ROLES.length, rng)
  const map: Partial<Record<Role, Player>> = {}
  ROLES.forEach((role, i) => {
    const p = makeTeammate(role, stub, year, rng)
    p.name = names[i] ?? p.name
    p.id = `${stub.short}-${role}-${year}-${p.name}`.toLowerCase()
    map[role] = p
  })
  return map
}

function stealBias(state: CareerState, k: CareerStat) {
  const stolen = state.stolen[k] ?? 62
  return 0.55 + (stolen - 54) / 28
}

function applyOvr(state: CareerState, delta: number) {
  if (!state.you) return 0
  const before = careerOvr(state.you)
  if (delta > 0) {
    const weights = CAREER_STATS.map((k) => stealBias(state, k))
    const mean = weights.reduce((s, w) => s + w, 0) / Math.max(1, weights.length)
    CAREER_STATS.forEach((k, i) => {
      const share = (weights[i] / mean) * delta
      state.you![k] = clamp(state.you![k] + share, 48, 99)
    })
  } else {
    for (const k of CAREER_STATS) {
      state.you[k] = clamp(state.you[k] + delta, 48, 99)
    }
  }
  const now = careerOvr(state.you)
  state.peak = Math.max(state.peak, now)
  return now - before
}

function finishWeight(finish: string) {
  if (finish === 'Campeón') return 0.05
  if (finish === 'Finalista') return 0.03
  if (finish === 'Semis') return 0.015
  return 0
}

function intlWeight(label: string | null) {
  if (!label || label === 'No clasificó' || label === 'Pendiente') return 0
  if (label.startsWith('Campeón')) return 0.07
  if (label.startsWith('Sub')) return 0.04
  if (label.startsWith('Semi')) return 0.02
  return 0
}

export function seasonPerformance(state: CareerState, log: SeasonLog) {
  const ovr = state.you ? careerOvr(state.you) : log.ovr
  const club = state.club?.power ?? 70
  const apps = clamp(log.games / 36, 0, 1) * 0.4
  const kda = kdaRatio(log.kills, log.deaths, log.assists)
  const prod = clamp((kda - 1.8) / 4.4, 0, 1) * 0.3
  const regionHard = clamp((REGION_FLOOR[state.region] - 68) / 14, 0, 1) * 0.12
  const fit = clamp((ovr - club) / 28, 0, 1) * 0.12
  const cups =
    finishWeight(log.spring.finish) + finishWeight(log.summer.finish) + intlWeight(log.msi) + intlWeight(log.worlds)
  return clamp(apps + prod + regionHard + fit + cups * 0.55, 0, 1)
}

export function perfPct(log: SeasonLog | null | undefined) {
  return Math.round((log?.performance ?? 0) * 100)
}

function ageBand(age: number, rng: () => number) {
  const roll = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1))
  if (age <= 19) return roll(2, 4)
  if (age <= 21) return roll(1, 3)
  if (age <= 23) return roll(1, 2)
  if (age <= 26) return roll(0, 1)
  if (age <= 28) return roll(-1, 0)
  return roll(-2, -1)
}

export function ovrTax(ovr: number) {
  if (ovr >= 91) return 2
  if (ovr >= 85) return 1
  return 0
}

export function luckSwing(age: number, rng: () => number) {
  const r = rng()
  if (age <= 21) {
    if (r < 0.45) return 0
    if (r < 0.65) return 1
    if (r < 0.78) return 2
    if (r < 0.92) return -1
    return -2
  }
  if (age <= 26) {
    if (r < 0.5) return 0
    if (r < 0.68) return 1
    if (r < 0.74) return 2
    if (r < 0.9) return -1
    return -2
  }
  if (r < 0.5) return 0
  if (r < 0.6) return 1
  if (r < 0.63) return 2
  if (r < 0.88) return -1
  return -2
}

function luckNote(luck: number | undefined) {
  if (!luck) return ''
  if (luck >= 2) return ' · explosión'
  if (luck === 1) return ' · racha'
  if (luck === -1) return ' · mala suerte'
  return ' · año negro'
}

export function rollYearGrowth(state: CareerState, perf: number, rng: () => number) {
  const ovr = state.you ? careerOvr(state.you) : 70
  let g = ageBand(state.age, rng) - ovrTax(ovr)
  if (perf >= 0.76) g += 2
  else if (perf >= 0.48) g += 1
  else if (perf < 0.34) g -= 1
  g += state.growthMod ?? 0
  state.growthMod = 0
  if ((state.form ?? 0) <= -2.5) g -= 1
  const luck = luckSwing(state.age, rng)
  return { delta: g + luck, luck }
}

export function yearGrowth(state: CareerState, perf: number, rng: () => number) {
  return rollYearGrowth(state, perf, rng).delta
}

function settleYearOvr(state: CareerState, log: SeasonLog) {
  if (!state.you) return
  const rng = rngOf(state)
  const perf = seasonPerformance(state, log)
  log.performance = perf
  const before = ovrLabel(careerOvr(state.you))
  const rolled = rollYearGrowth(state, perf, rng)
  applyOvr(state, rolled.delta)
  log.luck = rolled.luck
  log.ovr = careerOvr(state.you)
  log.ovrDelta = ovrLabel(log.ovr) - before
}

function planBoost(you: Player, plan: CareerPlan) {
  if (plan === 'early') return you.style === 'aggressive' || you.style === 'tempo' ? 2.2 : -1
  if (plan === 'scaling') return you.style === 'carry' || you.style === 'control' ? 2.2 : -0.8
  return 1.1
}

function linePerGame(ovr: number, won: boolean, role: Role, rng: () => number) {
  const base = ROLE_LINE[role]
  const skill = clamp(0.84 + (ovr - 64) * 0.01, 0.74, 1.16)
  const winN = won ? 1.1 : 0.9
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

const DECISION_EVERY = 2
const TRANSFER_EVERY = 4

export function shouldPauseDecision(state: CareerState) {
  const n = state.history.length
  return n > 0 && n % DECISION_EVERY === 0
}

export function shouldOfferTransfers(state: CareerState) {
  const n = state.history.length
  return n > 0 && n % TRANSFER_EVERY === 0
}

function transferPool(state: CareerState): CareerClub[] {
  if (!state.you || !state.club) return []
  const rng = rngOf(state)
  const ovr = careerOvr(state.you)
  const fit = (c: CareerClub) => c.id !== state.club!.id && c.power >= ovr - 7 && c.power <= ovr + 14
  const same = CAREER_CLUBS.filter((c) => c.region === state.region && fit(c))
  const other = CAREER_CLUBS.filter((c) => c.region !== state.region && fit(c))
  const local = pickN(same, Math.min(2, same.length), rng)
  return [...local, ...pickN(other, Math.max(0, 3 - local.length), rng)].slice(0, 3)
}

function loanTarget(state: CareerState): CareerClub | null {
  if (!state.you || !state.club) return null
  const rng = rngOf(state)
  const ovr = careerOvr(state.you)
  const pool = CAREER_CLUBS.filter(
    (c) => c.id !== state.club!.id && c.power <= ovr + 7 && c.power >= ovr - 12 && c.power <= state.club!.power - 3,
  )
  if (!pool.length) return null
  const same = pool.filter((c) => c.region === state.region)
  const pickFrom = same.length ? same : pool
  return pickFrom[Math.floor(rng() * pickFrom.length)] ?? null
}

function rollIndex(outcomes: DecisionOutcome[], rng: () => number) {
  let r = rng()
  for (let i = 0; i < outcomes.length; i++) {
    r -= outcomes[i].chance
    if (r <= 0) return i
  }
  return Math.max(0, outcomes.length - 1)
}

function odds(
  upChance: number,
  extra?: { up?: Partial<DecisionOutcome>; down?: Partial<DecisionOutcome> },
): DecisionOutcome[] {
  const up = extra?.up ?? {}
  const down = extra?.down ?? {}
  return [
    { label: 'Subes +1', ovr: 1, ...up, chance: upChance },
    { label: 'Bajas -1', ovr: -1, ...down, chance: Math.max(0, Number((1 - upChance).toFixed(4))) },
  ]
}

function decisionPool(state: CareerState): CareerDecision[] {
  const role = state.you?.role ?? 'MID'
  return [
    {
      id: 'awards',
      prize: true,
      title: 'Gala All-Pro',
      blurb: 'Votos, clips y stage. Como Copero: subes o bajas, sin quedarte en medio.',
      outcomes: odds(0.62, {
        up: { label: 'All-Pro +1', stat: 'mentality', form: 0.6 },
        down: { label: 'Bochorno -1', form: -0.5 },
      }),
    },
    {
      id: 'bootcamp',
      prize: true,
      title: 'Bootcamp de 6 semanas',
      blurb: 'Campo coreano. La ruleta solo tiene dos caras: pegas o te pasas.',
      outcomes: odds(0.68, {
        up: { label: 'Mecánicas +1', stat: 'mechanics' },
        down: { label: 'Overtraining -1', form: -0.4 },
      }),
    },
    {
      id: 'soloq',
      prize: true,
      title: 'SoloQ hasta las 4',
      blurb: `Grind de ${ROLE_LABEL[role]}. Challenger o hábitos malos; no hay elo inflado.`,
      outcomes: odds(0.58, {
        up: { label: 'Lane +1', stat: 'laning' },
        down: { label: 'Hábitos malos -1' },
      }),
    },
    {
      id: 'skip',
      prize: true,
      title: 'Saltar scrims',
      blurb: 'Reset de oro o guerra con el staff. +4 o −2, nada en medio.',
      outcomes: odds(0.26, {
        up: { label: 'Reset +4', ovr: 4, form: 1 },
        down: { label: 'Multa y banco -2', ovr: -2, minutes: -3, form: -1.2 },
      }),
    },
    {
      id: 'rest',
      title: 'Vacaciones limpias',
      blurb: 'Cero ranked. El cuerpo agradece o el server no te espera.',
      outcomes: odds(0.55, {
        up: { label: 'Vuelves fresco +1', form: 1.4 },
        down: { label: 'Te oxidaste -1', form: -0.4 },
      }),
    },
    {
      id: 'film',
      title: 'Film study con el coach',
      blurb: 'Horas de VOD. Clicás el patrón o te paralizas.',
      outcomes: odds(0.7, {
        up: { label: 'Macro +1', stat: 'macro' },
        down: { label: 'Parálisis -1' },
      }),
    },
    {
      id: 'scrim',
      title: '5v5 a muerte',
      blurb: 'Bloque extra contra un mid-tier. Teamfight o tilt.',
      outcomes: odds(0.6, {
        up: { label: 'Fight +1', stat: 'teamfight', form: -0.2 },
        down: { label: 'Tilt -1', form: -0.8 },
      }),
    },
    {
      id: 'start',
      title: 'Pelear el puesto',
      blurb: 'Le pides al coach más mapas. Titular o conflicto.',
      outcomes: odds(0.58, {
        up: { label: 'Titular +1', minutes: 3, stat: 'mentality' },
        down: { label: 'Conflicto -1', minutes: -2, form: -0.8 },
      }),
    },
    {
      id: 'gym',
      title: 'Gym y sueño',
      blurb: 'Horario de pro. Cuerpo a punto o una lumbar.',
      outcomes: odds(0.7, {
        up: { label: 'Cuerpo +1', stat: 'mentality', form: 0.6 },
        down: { label: 'Molestia -1', form: -0.6 },
      }),
    },
    {
      id: 'stream',
      title: 'Contenido y marca',
      blurb: 'Clips y face-cam. El club mira el reloj.',
      outcomes: odds(0.55, {
        up: { label: 'Marca +1', stat: 'mentality' },
        down: { label: 'El coach se cabrea -1', form: -0.5 },
      }),
    },
    {
      id: 'night',
      title: 'Noche de ranked con amigos',
      blurb: 'Desconectar o tiltear el server. Ruleta de verdad.',
      outcomes: odds(0.32, {
        up: { label: 'Cabeza fría +1', form: 0.8 },
        down: { label: 'Resaca de elo -1', form: -1 },
      }),
    },
    {
      id: 'champs',
      title: 'Abrir el pool de champs',
      blurb: 'Dos picks nuevos para el meta. Flex o int en scrim.',
      outcomes: odds(0.68, {
        up: { label: 'Pool +1', stat: 'mechanics' },
        down: { label: 'Int de laboratorio -1' },
      }),
    },
    {
      id: 'mental',
      title: 'Coach mental',
      blurb: 'Sesiones cortas. Cierras la racha o te pones filosófico.',
      outcomes: odds(0.68, {
        up: { label: 'Mental +1', stat: 'mentality', form: 0.8 },
        down: { label: 'Sobrepensar -1' },
      }),
    },
    {
      id: 'vod-enemy',
      title: 'Estudiar al rival',
      blurb: 'Tres series del primer seed. Ventaja de draft o te leen.',
      outcomes: odds(0.68, {
        up: { label: 'Macro +1', stat: 'macro' },
        down: { label: 'Te leen -1' },
      }),
    },
    {
      id: 'duo',
      title: 'Duo con el companion',
      blurb: 'Synergy de calle. Encajáis o os peleáis por el lado.',
      outcomes: odds(0.64, {
        up: { label: 'Química +1', stat: 'teamfight', form: 0.5 },
        down: { label: 'Vestuario frío -1', form: -0.6 },
      }),
    },
  ]
}

function offerDecisions(state: CareerState): CareerDecision[] {
  const rng = rngOf(state)
  const club = state.club
  const slot = youSlot(state)
  const loan = loanTarget(state)
  const pool = decisionPool(state)
  const prizes = pool.filter((d) => d.prize)
  const rest = pool.filter((d) => !d.prize)
  const prize = prizes.length ? pickN(prizes, 1, rng)[0] : undefined
  const others = pickN(
    rest.filter((d) => d.id !== prize?.id),
    prize ? 2 : 3,
    rng,
  )
  let picks = prize ? [prize, ...others] : others
  if (loan && club && (slot === 'proyecto' || slot === 'rotacion') && state.age <= 23) {
    const keptPrize = picks.filter((d) => d.prize).slice(0, 1)
    const fill = picks.filter((d) => !d.prize)
    picks = [
      {
        id: 'loan',
        title: `Cesión a ${loan.short}`,
        blurb: `Un año de minutos en plantilla ${loan.power}. La ruleta decide si encajas. Luego vuelves a ${club.short}.`,
        loan: true,
        outcomes: odds(0.7, {
          up: { label: 'Encajas +1', minutes: 2, growth: 1 },
          down: { label: 'No encajas -1', form: -0.5 },
        }),
      },
      ...keptPrize,
      ...fill,
    ].slice(0, 3)
    state.loanOffer = loan
  } else {
    state.loanOffer = null
  }
  return picks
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
    loanOffer: null,
    homeClub: null,
    onLoan: false,
    loanReturn: false,
    minutesMod: 0,
    growthMod: 0,
    yearsAtClub: 0,
    recap: '',
    verdict: '',
    cupCue: null,
    spinCue: null,
  }
}

export function hydrateCareer(state: CareerState) {
  if (!state.stage) state.stage = 'idle'
  if (state.seed == null || !Number.isFinite(state.seed)) state.seed = Date.now()
  if (state.you === undefined) state.you = null
  if (state.potential == null || !Number.isFinite(state.potential)) state.potential = 99
  if (state.peak == null || !Number.isFinite(state.peak)) state.peak = 0
  if (state.age == null || !Number.isFinite(state.age)) state.age = 18
  if (state.year == null || !Number.isFinite(state.year)) state.year = 2026
  if (state.retireAge == null || !Number.isFinite(state.retireAge) || state.retireAge < 18) state.retireAge = 30
  if (!state.region) state.region = 'LCK'
  if (state.jersey == null || !Number.isFinite(state.jersey)) state.jersey = 7
  if (state.club === undefined) state.club = null
  if (!state.teammates) state.teammates = []
  if (!state.legends) state.legends = []
  if (state.legendIndex == null || !Number.isFinite(state.legendIndex)) state.legendIndex = 0
  if (!state.stolen) state.stolen = {}
  if (!state.offers) state.offers = []
  if (!state.titles) state.titles = []
  if (!state.history) state.history = []
  if (state.lastSeason === undefined) state.lastSeason = null
  if (state.form == null || !Number.isFinite(state.form)) state.form = 0
  if (!state.msi) state.msi = []
  if (state.msiIndex == null || !Number.isFinite(state.msiIndex)) state.msiIndex = 0
  if (!state.worlds) state.worlds = []
  if (state.worldsIndex == null || !Number.isFinite(state.worldsIndex)) state.worldsIndex = 0
  if (!state.decisionOptions) state.decisionOptions = []
  if (!state.transferOffers) state.transferOffers = []
  if (state.loanOffer === undefined) state.loanOffer = null
  if (state.homeClub === undefined) state.homeClub = null
  if (state.onLoan == null) state.onLoan = false
  if (state.loanReturn == null) state.loanReturn = false
  if (state.minutesMod == null || !Number.isFinite(state.minutesMod)) state.minutesMod = 0
  if (state.growthMod == null || !Number.isFinite(state.growthMod)) state.growthMod = 0
  if (state.yearsAtClub == null || !Number.isFinite(state.yearsAtClub)) {
    const short = state.club?.short
    state.yearsAtClub = short ? Math.max(1, state.history.filter((h) => h.orgShort === short).length) : 0
  }
  if (state.recap == null) state.recap = ''
  if (state.verdict == null) state.verdict = ''
  if (state.cupCue === undefined) state.cupCue = null
  if (state.spinCue === undefined) state.spinCue = null
}

export type CareerAction =
  | { type: 'BEGIN' }
  | { type: 'CREATE'; name: string; role: Role; region: Region; style: Style; jersey: number }
  | { type: 'STEAL'; stat: CareerStat }
  | { type: 'ACCEPT_CLUB'; id: string }
  | { type: 'SIM_YEAR' }
  | { type: 'SIM_SPLIT'; stage?: 'spring' | 'summer' }
  | { type: 'WORLDS_PLAN'; plan: CareerPlan; seriesId?: string; map?: number }
  | { type: 'PLAY_MAP'; plan: CareerPlan; seriesId?: string; map?: number }
  | { type: 'DECIDE'; id: string }
  | { type: 'ACCEPT_TRANSFER'; id: string }
  | { type: 'STAY' }
  | { type: 'RETIRE' }
  | { type: 'DISMISS_CUP' }
  | { type: 'DISMISS_SPIN' }
  | { type: 'RESUME'; state: CareerState }
  | { type: 'TO_HUB' }

function raiseCup(state: CareerState, name: string) {
  const kind: CupKind = name === 'Worlds' ? 'worlds' : name === 'MSI' ? 'msi' : 'split'
  state.cupCue = {
    name,
    kind,
    year: state.year,
    org: state.club?.short ?? '',
  }
}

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
    raiseCup(state, `${state.region} Spring`)
  }
  const games = splitAppearances(state, rng)
  const winP = spring.wins / Math.max(1, spring.wins + spring.losses)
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
    performance: 0,
    ...box,
  }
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
  const summer = simSplit(power, REGION_FLOOR[state.region] + 1.2, rng)
  log.summer = summer
  if (summer.champion) {
    log.titles.push(`${state.region} Summer`)
    state.titles.push({ year: state.year, name: `${state.region} Summer`, org: state.club.short })
    raiseCup(state, `${state.region} Summer`)
  }
  const games = splitAppearances(state, rng)
  const winP = summer.wins / Math.max(1, summer.wins + summer.losses)
  const box = boxScore(careerOvr(state.you), games, winP, state.you.role, rng)
  log.games += box.games
  log.kills += box.kills
  log.deaths += box.deaths
  log.assists += box.assists
  bumpForm(state, winP, log)
  const path = worldsPath(state.region, summer, log.spring)
  if (path === 'out') {
    log.worlds = 'No clasificó'
    finishYear(state, log)
  } else {
    state.worlds = buildCareerWorlds(state, path === 'playin')
    state.worldsIndex = 0
    state.stage = 'worlds'
    state.recap =
      path === 'playin' ? `Summer ${summer.finish}. Play-In de Worlds.` : `Summer ${summer.finish}. Worlds te espera.`
  }
}

function simulateSplit(state: CareerState) {
  if (state.stage === 'season') state.stage = 'spring'
  if (state.stage === 'spring') simulateSpring(state)
  else if (state.stage === 'summer') simulateSummer(state)
}

function finishYear(state: CareerState, log: SeasonLog) {
  settleYearOvr(state, log)
  state.lastSeason = log
  state.history.push(log)
  if (state.onLoan) state.loanReturn = true
  const signed = log.ovrDelta >= 0 ? `+${log.ovrDelta.toFixed(0)}` : log.ovrDelta.toFixed(0)
  const rend = `${perfPct(log)}%`
  const luck = luckNote(log.luck)
  if (state.age + 1 >= state.retireAge) {
    advanceYear(state)
    return
  }
  if (!shouldPauseDecision(state)) {
    advanceYear(state)
    state.recap = `Rendimiento ${rend} · OVR ${signed}${luck}. Sigues en ${state.club?.short}. Empieza ${state.year}.`
    return
  }
  const transfers = shouldOfferTransfers(state) ? transferPool(state) : []
  state.transferOffers = transfers
  state.loanOffer = null
  if (transfers.length) {
    state.decisionOptions = []
    state.recap = `Rendimiento ${rend} · OVR ${signed}${luck}. Ventana de traspasos: mismo nivel, o te quedas. Luego off-season de OVR.`
  } else {
    state.decisionOptions = offerDecisions(state)
    state.recap = `Rendimiento ${rend} · OVR ${signed}${luck}. Una decisión para el año que viene.`
  }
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
    raiseCup(state, 'MSI')
  } else if (series.id === 'finals') log.msi = 'Subcampeón'
  else if (series.id === 'sf') log.msi = 'Semifinal'
  else log.msi = `Rumble ${series.playerScore}-${series.enemyScore}`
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
    raiseCup(state, 'Worlds')
  } else if (series.id === 'finals') log.worlds = 'Subcampeón'
  else if (series.id === 'sf') log.worlds = 'Semifinal'
  else if (series.id === 'qf') log.worlds = 'Cuartos'
  else if (series.id === 'playin') log.worlds = `Play-In ${series.playerScore}-${series.enemyScore}`
  else if (series.id.startsWith('swiss')) {
    const { wins, losses } = swissRecord(state.worlds)
    log.worlds = `Swiss ${wins}-${losses}`
  } else log.worlds = `Swiss ${series.playerScore}-${series.enemyScore}`
  finishYear(state, log)
}

function playIntlMap(state: CareerState, plan: CareerPlan) {
  if ((state.stage !== 'msi' && state.stage !== 'worlds') || !state.you || !state.club) return
  const { list, index, key } = currentBracket(state)
  const series = list[index]
  if (!series || series.result) return
  const rng = rngOf(state)
  const p = 1 / (1 + Math.exp(-(teamPower(state) + planBoost(state.you, plan) * 0.5 - series.power - 2.2) / 5.1))
  const won = rng() < p
  if (won) series.playerScore += 1
  else series.enemyScore += 1
  tallyMap(state, won)
  const need = Math.ceil(series.bestOf / 2)
  if (series.playerScore < need && series.enemyScore < need) return
  series.result = series.playerScore > series.enemyScore ? 'win' : 'loss'
  if (key === 'msi') {
    if (series.result === 'loss' || series.id === 'finals') closeMsi(state, series)
    else state.msiIndex += 1
    return
  }
  if (series.id === 'playin' || series.id === 'swiss') {
    if (series.result === 'loss') closeWorlds(state, series)
    else state.worldsIndex += 1
    return
  }
  if (series.id.startsWith('swiss-')) {
    const { wins, losses } = swissRecord(list)
    if (losses >= 3) {
      closeWorlds(state, series)
      return
    }
    if (wins >= 3) {
      const qf = list.findIndex((s) => s.id === 'qf')
      state.worldsIndex = qf >= 0 ? qf : state.worldsIndex + 1
      return
    }
    state.worldsIndex += 1
    const next = list[state.worldsIndex]
    if (next?.id.startsWith('swiss-') && wins === 2 && losses === 2) next.bestOf = 3
    return
  }
  if (series.result === 'loss' || series.id === 'finals') {
    closeWorlds(state, series)
    return
  }
  state.worldsIndex += 1
}

export function reduceCareer(state: CareerState, action: CareerAction): CareerState {
  const s: CareerState = structuredClone(state)
  hydrateCareer(s)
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
        s.you = makeYou(s.you?.name ?? 'Prospect', s.you!.role, s.region, s.you!.style, s.jersey, s.stolen, s.year)
        s.peak = careerOvr(s.you)
        s.potential = 99
        s.offers = offerClubs(s)
        s.stage = 'offer'
      }
      return s
    }
    case 'ACCEPT_CLUB': {
      const club = s.offers.find((c) => c.id === action.id)
      if (!club || !s.you) return s
      s.club = club
      s.yearsAtClub = 1
      s.onLoan = false
      s.homeClub = null
      fillRoster(s)
      s.stage = 'spring'
      s.recap = `${club.short} te draftea en el #${s.jersey} como ${CLUB_ROLE_LABEL[youSlot(s)].toLowerCase()}. Empieza ${s.year}.`
      return s
    }
    case 'SIM_YEAR':
    case 'SIM_SPLIT': {
      if ((s.stage !== 'season' && s.stage !== 'spring' && s.stage !== 'summer') || !s.you) return s
      if (action.type === 'SIM_SPLIT' && action.stage) {
        const current = s.stage === 'season' ? 'spring' : s.stage
        if (action.stage !== current) return s
      }
      simulateSplit(s)
      return s
    }
    case 'WORLDS_PLAN':
    case 'PLAY_MAP': {
      if (s.stage !== 'worlds' && s.stage !== 'msi') return s
      const { list, index } = currentBracket(s)
      const series = list[index]
      if (!series || series.result) return s
      if (action.seriesId && action.seriesId !== series.id) return s
      if (action.map != null && series.playerScore + series.enemyScore !== action.map) return s
      playIntlMap(s, action.plan)
      return s
    }
    case 'DECIDE': {
      const pick = s.decisionOptions.find((d) => d.id === action.id)
      if (!pick || s.stage !== 'decision' || !s.you || s.spinCue) return s
      const index = rollIndex(pick.outcomes, rngOf(s))
      const outcome = pick.outcomes[index] ?? pick.outcomes[0]
      if (!outcome) return s
      const before = ovrLabel(careerOvr(s.you))
      applyOvr(s, outcome.ovr)
      if (outcome.form) s.form = clamp(s.form + outcome.form, -4, 5)
      if (outcome.minutes) s.minutesMod = clamp((s.minutesMod ?? 0) + outcome.minutes, -4, 6)
      if (outcome.growth) s.growthMod = clamp((s.growthMod ?? 0) + outcome.growth, -3, 4)
      if (pick.loan && s.loanOffer && s.club) {
        s.homeClub = s.club
        s.club = s.loanOffer
        s.region = s.loanOffer.region
        s.onLoan = true
        s.yearsAtClub = 0
        fillRoster(s)
      }
      const after = ovrLabel(careerOvr(s.you))
      s.spinCue = {
        title: pick.title,
        outcomes: pick.outcomes,
        index,
        before,
        after,
        recap: outcome.label,
      }
      s.decisionOptions = []
      return s
    }
    case 'ACCEPT_TRANSFER': {
      const club = s.transferOffers.find((c) => c.id === action.id)
      if (!club || s.stage !== 'decision' || s.spinCue) return s
      s.club = club
      s.region = club.region
      s.homeClub = null
      s.onLoan = false
      s.yearsAtClub = 0
      fillRoster(s)
      s.form = clamp(s.form - 0.5, -4, 5)
      s.transferOffers = []
      s.decisionOptions = offerDecisions(s)
      if (s.decisionOptions.length) return s
      return advanceYear(s)
    }
    case 'STAY': {
      if (s.stage !== 'decision' || s.spinCue) return s
      s.transferOffers = []
      if (!s.decisionOptions.length) s.decisionOptions = offerDecisions(s)
      if (s.decisionOptions.length) return s
      return advanceYear(s)
    }
    case 'DISMISS_SPIN': {
      if (!s.spinCue) return s
      const delta = s.spinCue.after - s.spinCue.before
      const signed = delta >= 0 ? `+${delta}` : `${delta}`
      const note = `${s.spinCue.title}: ${s.spinCue.recap} · OVR ${signed}`
      s.spinCue = null
      const next = advanceYear(s)
      next.recap = `${note}. Empieza ${next.year}.`
      return next
    }
    case 'RETIRE': {
      s.stage = 'retired'
      s.verdict = verdictOf(s)
      return s
    }
    case 'DISMISS_CUP': {
      s.cupCue = null
      return s
    }
    case 'RESUME': {
      const next = structuredClone(action.state)
      hydrateCareer(next)
      return next
    }
    case 'TO_HUB': {
      s.stage = 'idle'
      return s
    }
    default:
      return s
  }
}

function advanceYear(s: CareerState) {
  if (s.loanReturn && s.homeClub) {
    const home = s.homeClub
    s.club = home
    s.region = home.region
    s.homeClub = null
    s.onLoan = false
    s.loanReturn = false
    s.yearsAtClub = s.history.filter((h) => h.orgShort === home.short).length
    fillRoster(s)
  }
  s.year += 1
  s.age += 1
  if (s.you) s.you.year = s.year
  s.yearsAtClub = (s.yearsAtClub ?? 0) + 1
  s.minutesMod = 0
  tickRoster(s)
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
  s.decisionOptions = []
  s.transferOffers = []
  s.loanOffer = null
  const slot = s.club && s.you ? CLUB_ROLE_LABEL[youSlot(s)] : ''
  s.recap = `${s.year} · ${s.club?.short ?? ''} · ${slot} · ${ovrLabel(careerOvr(s.you!))} OVR`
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
