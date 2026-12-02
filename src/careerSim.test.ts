import { describe, expect, it } from 'vitest'
import {
  CAREER_CLUBS,
  CAREER_REGIONS,
  buildCareerWorlds,
  careerBlueSide,
  careerOppSide,
  careerOvr,
  hydrateCareer,
  initialCareer,
  msiQualify,
  luckSwing,
  ovrTax,
  reduceCareer,
  shouldOfferTransfers,
  shouldPauseDecision,
  swissRecord,
  worldsPath,
  yearGrowth,
  type CareerState,
  type SeasonLog,
  type WorldsSeries,
} from './careerSim'
import type { Player } from './types'

function you(ovr = 70): Player {
  const stat = ovr
  return {
    id: 'you-probe',
    name: 'Probe',
    role: 'MID',
    year: 2026,
    team: 'T1',
    teamShort: 'T1',
    region: 'LCK',
    finish: 'groups',
    laning: stat,
    teamfight: stat,
    mechanics: stat,
    macro: stat,
    mentality: stat,
    style: 'carry',
    champs: ['Azir'],
    note: '',
  }
}

function logOf(_state: CareerState, orgShort: string, year: number): SeasonLog {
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
  }
}

function playing(stage: CareerState['stage'] = 'spring'): CareerState {
  const state = initialCareer(7)
  state.stage = stage
  state.you = you(72)
  state.club = CAREER_CLUBS.find((c) => c.id === 't1') ?? CAREER_CLUBS[0]
  state.region = 'LCK'
  state.teammates = []
  hydrateCareer(state)
  return state
}

function ko(id: string, bestOf: 1 | 3 | 5, power: number): WorldsSeries {
  return {
    id,
    label: id,
    opponent: 'Opp',
    oppShort: 'OPP',
    power,
    bestOf,
    playerScore: 0,
    enemyScore: 0,
    result: null,
  }
}

describe('worlds and MSI qualification', () => {
  const springChamp = { wins: 14, losses: 4, finish: 'Campeón' as const, champion: true }
  const springOut = { wins: 6, losses: 12, finish: 'Fuera' as const, champion: false }
  const summer = (finish: string, champion = finish === 'Campeón') => ({
    wins: 12,
    losses: 6,
    finish,
    champion,
  })

  it('sends LCK spring champions with a weak summer to Play-In', () => {
    expect(worldsPath('LCK', summer('Fuera'), springChamp)).toBe('playin')
    expect(worldsPath('LCK', summer('Semis'), springOut)).toBe('main')
    expect(worldsPath('LCK', summer('Fuera'), springOut)).toBe('out')
  })

  it('mirrors LCK rules for LPL', () => {
    expect(worldsPath('LPL', summer('Semis'), springOut)).toBe('main')
    expect(worldsPath('LPL', summer('Fuera'), springChamp)).toBe('playin')
    expect(worldsPath('LPL', summer('Fuera'), springOut)).toBe('out')
  })

  it('sends LEC playoffs and LCS finals/semis to Play-In', () => {
    expect(worldsPath('LEC', summer('Campeón'), springOut)).toBe('main')
    expect(worldsPath('LEC', summer('Playoffs'), springOut)).toBe('playin')
    expect(worldsPath('LEC', summer('Semis'), springOut)).toBe('playin')
    expect(worldsPath('LCS', summer('Campeón'), springOut)).toBe('main')
    expect(worldsPath('LCS', summer('Finalista'), springOut)).toBe('playin')
    expect(worldsPath('LCS', summer('Semis'), springOut)).toBe('playin')
    expect(worldsPath('LCS', summer('Playoffs'), springOut)).toBe('out')
  })

  it('sends wildcard league champions to Play-In only', () => {
    expect(worldsPath('VCS', summer('Campeón'), springOut)).toBe('playin')
    expect(worldsPath('CBLOL', summer('Campeón'), springOut)).toBe('playin')
    expect(worldsPath('PCS', summer('Finalista'), springOut)).toBe('out')
    expect(worldsPath('LLA', summer('Semis'), springOut)).toBe('out')
    expect(worldsPath('LJL', summer('Campeón'), springOut)).toBe('playin')
  })

  it('qualifies MSI from spring semis or better', () => {
    expect(msiQualify('LCS', summer('Semis'))).toBe(true)
    expect(msiQualify('LCK', summer('Playoffs'))).toBe(false)
    expect(msiQualify('VCS', summer('Campeón'))).toBe(true)
    expect(msiQualify('PCS', summer('Semis'))).toBe(false)
  })
})

describe('career leagues', () => {
  it('has a full club ladder for every playable region', () => {
    for (const region of CAREER_REGIONS) {
      const clubs = CAREER_CLUBS.filter((c) => c.region === region)
      expect(clubs.length).toBeGreaterThanOrEqual(6)
      expect(clubs.some((c) => c.tier === 'elite')).toBe(true)
      expect(clubs.some((c) => c.tier === 'mid')).toBe(true)
      expect(clubs.some((c) => c.tier === 'academy')).toBe(true)
    }
    expect(CAREER_REGIONS).toEqual(['LCK', 'LPL', 'LEC', 'LCS', 'PCS', 'VCS', 'CBLOL', 'LLA', 'LJL'])
  })
})

describe('ovr tax', () => {
  it('does not tax 80-84 so a career can climb past 81', () => {
    expect(ovrTax(79)).toBe(0)
    expect(ovrTax(81)).toBe(0)
    expect(ovrTax(84)).toBe(0)
  })

  it('starts taxing at 85 and harder at 91', () => {
    expect(ovrTax(85)).toBe(1)
    expect(ovrTax(90)).toBe(1)
    expect(ovrTax(91)).toBe(2)
  })
})

describe('minutes and loan tenure', () => {
  it('keeps minutesMod through spring so summer can use it', () => {
    const state = playing('spring')
    state.minutesMod = 4
    const next = reduceCareer(state, { type: 'SIM_SPLIT' })
    expect(next.minutesMod).toBe(4)
    expect(['msi', 'summer']).toContain(next.stage)
  })

  it('restores home-club years after a loan return', () => {
    const t1 = CAREER_CLUBS.find((c) => c.id === 't1')!
    const bro = CAREER_CLUBS.find((c) => c.id === 'bro')!
    const state = playing('decision')
    state.club = bro
    state.homeClub = t1
    state.onLoan = true
    state.loanReturn = true
    state.yearsAtClub = 1
    state.history = [logOf(state, 'T1', 2026), logOf(state, 'T1', 2027), logOf(state, 'T1', 2028)]
    state.spinCue = {
      title: 'Cesión',
      outcomes: [{ label: 'ok', chance: 1, ovr: 0 }],
      index: 0,
      before: 70,
      after: 70,
      recap: 'Año puente',
    }
    const next = reduceCareer(state, { type: 'DISMISS_SPIN' })
    expect(next.club?.id).toBe('t1')
    expect(next.onLoan).toBe(false)
    expect(next.yearsAtClub).toBe(4)
  })
})

describe('market years still get OVR decisions', () => {
  it('pauses every two seasons and opens the market every four', () => {
    const state = playing()
    state.history = [logOf(state, 'T1', 2026), logOf(state, 'T1', 2027)]
    expect(shouldPauseDecision(state)).toBe(true)
    expect(shouldOfferTransfers(state)).toBe(false)
    state.history.push(logOf(state, 'T1', 2028), logOf(state, 'T1', 2029))
    expect(shouldPauseDecision(state)).toBe(true)
    expect(shouldOfferTransfers(state)).toBe(true)
  })

  it('after staying in a market window, still offers three roulette decisions', () => {
    const state = playing('decision')
    state.transferOffers = [CAREER_CLUBS.find((c) => c.id === 'gen')!]
    state.decisionOptions = []
    const next = reduceCareer(state, { type: 'STAY' })
    expect(next.stage).toBe('decision')
    expect(next.year).toBe(state.year)
    expect(next.transferOffers).toEqual([])
    expect(next.decisionOptions).toHaveLength(3)
  })

  it('each off-season roulette only goes up or down', () => {
    const state = playing('decision')
    state.decisionOptions = []
    const next = reduceCareer(state, { type: 'STAY' })
    expect(next.decisionOptions.length).toBeGreaterThan(0)
    for (const d of next.decisionOptions) {
      expect(d.outcomes).toHaveLength(2)
      const [a, b] = d.outcomes
      expect(a && b).toBeTruthy()
      expect([a!.ovr, b!.ovr].some((n) => n > 0)).toBe(true)
      expect([a!.ovr, b!.ovr].some((n) => n < 0)).toBe(true)
      expect(d.outcomes.every((o) => o.ovr !== 0)).toBe(true)
      expect(d.outcomes.reduce((sum, o) => sum + o.chance, 0)).toBeCloseTo(1, 5)
    }
  })
})

describe('career worlds swiss', () => {
  it('builds a 3-win Swiss of Bo1 matches plus knockout', () => {
    const state = playing('worlds')
    const bracket = buildCareerWorlds(state, false)
    const swiss = bracket.filter((s) => s.id.startsWith('swiss-'))
    expect(swiss).toHaveLength(5)
    expect(swiss.every((s) => s.bestOf === 1)).toBe(true)
    expect(bracket.some((s) => s.id === 'qf')).toBe(true)
    expect(bracket.some((s) => s.id === 'playin')).toBe(false)
    expect(buildCareerWorlds(state, true)[0]?.id).toBe('playin')
  })

  it('goes to quarters at 3-0 and is eliminated at 0-3', () => {
    const easy = playing('worlds')
    easy.lastSeason = logOf(easy, 'T1', 2026)
    easy.worlds = buildCareerWorlds(easy, false).map((s) =>
      s.id.startsWith('swiss-') ? { ...s, power: 1 } : s,
    )
    let cur = easy
    for (let i = 0; i < 3; i++) cur = reduceCareer(cur, { type: 'PLAY_MAP', plan: 'flex' })
    expect(swissRecord(cur.worlds)).toEqual({ wins: 3, losses: 0 })
    expect(cur.worlds[cur.worldsIndex]?.id).toBe('qf')

    const hard = playing('worlds')
    hard.lastSeason = logOf(hard, 'T1', 2026)
    hard.worlds = buildCareerWorlds(hard, false).map((s) =>
      s.id.startsWith('swiss-') ? { ...s, power: 200 } : s,
    )
    cur = hard
    for (let i = 0; i < 3; i++) cur = reduceCareer(cur, { type: 'PLAY_MAP', plan: 'flex' })
    expect(cur.stage).not.toBe('worlds')
    expect(cur.lastSeason?.worlds).toMatch(/Swiss 0-3/)
  })

  it('makes the 2-2 Swiss match a Bo3', () => {
    const state = playing('worlds')
    state.lastSeason = logOf(state, 'T1', 2026)
    state.worlds = [
      ko('swiss-1', 1, 1),
      ko('swiss-2', 1, 1),
      ko('swiss-3', 1, 200),
      ko('swiss-4', 1, 200),
      ko('swiss-5', 1, 80),
      ko('qf', 5, 84),
    ]
    let cur = state
    cur = reduceCareer(cur, { type: 'PLAY_MAP', plan: 'flex' })
    cur = reduceCareer(cur, { type: 'PLAY_MAP', plan: 'flex' })
    cur = reduceCareer(cur, { type: 'PLAY_MAP', plan: 'flex' })
    cur = reduceCareer(cur, { type: 'PLAY_MAP', plan: 'flex' })
    expect(swissRecord(cur.worlds)).toEqual({ wins: 2, losses: 2 })
    expect(cur.worlds[cur.worldsIndex]?.id).toBe('swiss-5')
    expect(cur.worlds[cur.worldsIndex]?.bestOf).toBe(3)
  })

  it('keeps a legacy single Bo5 Swiss as one-and-done', () => {
    const state = playing('worlds')
    state.lastSeason = logOf(state, 'T1', 2026)
    state.worlds = [ko('swiss', 5, 200), ko('qf', 5, 84)]
    let lost = state
    for (let i = 0; i < 8; i++) {
      if (lost.stage !== 'worlds') break
      lost = reduceCareer(lost, { type: 'PLAY_MAP', plan: 'flex' })
    }
    expect(lost.stage).not.toBe('worlds')
  })

  it('ignores a stale SIM_SPLIT for a split already played', () => {
    const state = playing('spring')
    const once = reduceCareer(state, { type: 'SIM_SPLIT', stage: 'spring' })
    const twice = reduceCareer(once, { type: 'SIM_SPLIT', stage: 'spring' })
    expect(['msi', 'summer']).toContain(once.stage)
    expect(twice.stage).toBe(once.stage)
    expect(twice.year).toBe(once.year)
    expect(twice.seed).toBe(once.seed)
  })

  it('ignores a PLAY_MAP for a series that already moved on', () => {
    const state = playing('worlds')
    state.lastSeason = logOf(state, 'T1', 2026)
    state.worlds = buildCareerWorlds(state, false).map((s) =>
      s.id.startsWith('swiss-') ? { ...s, power: 1 } : s,
    )
    const firstId = state.worlds[0]?.id
    const once = reduceCareer(state, { type: 'PLAY_MAP', plan: 'flex', seriesId: firstId, map: 0 })
    const twice = reduceCareer(once, { type: 'PLAY_MAP', plan: 'flex', seriesId: firstId, map: 0 })
    expect(once.worlds[0]?.result).toBe('win')
    expect(twice.worldsIndex).toBe(once.worldsIndex)
    expect(twice.worlds[1]?.result ?? null).toBe(once.worlds[1]?.result ?? null)
  })
})

describe('ovr growth and potential', () => {
  it('weights MID mechanics and laning above macro', () => {
    const base = you(80)
    const lane = { ...base, laning: 90, mechanics: 90, macro: 70 }
    const macro = { ...base, laning: 70, mechanics: 70, macro: 90 }
    expect(careerOvr(lane)).toBeGreaterThan(careerOvr(macro))
  })

  it('applies age, tax, form and growthMod with a fixed rng', () => {
    const rng = () => 0
    const young = playing('spring')
    young.age = 18
    young.growthMod = 0
    young.form = 0
    expect(yearGrowth(young, 0.5, rng)).toBe(3)

    const taxed = playing('spring')
    taxed.age = 18
    taxed.you = you(95)
    taxed.growthMod = 0
    taxed.form = 0
    expect(ovrTax(careerOvr(taxed.you))).toBe(2)
    expect(yearGrowth(taxed, 0.5, rng)).toBe(2 + 1 - ovrTax(careerOvr(taxed.you)))

    const boost = playing('spring')
    boost.age = 18
    boost.growthMod = 2
    boost.form = -3
    expect(yearGrowth(boost, 0.9, rng)).toBe(5)
    expect(boost.growthMod).toBe(0)
  })

  it('grows fastest in the earliest years, like a footballer', () => {
    const rng = () => 0
    const at = (age: number, ovr = 72) => {
      const state = playing('spring')
      state.age = age
      state.you = you(ovr)
      state.growthMod = 0
      state.form = 0
      return yearGrowth(state, 0.55, rng)
    }
    expect(at(18)).toBeGreaterThan(at(21))
    expect(at(21)).toBeGreaterThan(at(25))
    expect(at(18)).toBeGreaterThanOrEqual(3)
    expect(at(21)).toBe(2)
    expect(at(25)).toBe(1)
  })

  it('luck can explode or stall a young season', () => {
    const young = () => {
      const state = playing('spring')
      state.age = 18
      state.you = you(72)
      state.growthMod = 0
      state.form = 0
      return state
    }
    const seq = (...values: number[]) => {
      let i = 0
      return () => values[i++] ?? 0
    }
    expect(luckSwing(18, () => 0)).toBe(0)
    expect(luckSwing(18, () => 0.7)).toBe(2)
    expect(luckSwing(18, () => 0.95)).toBe(-2)
    expect(yearGrowth(young(), 0.55, seq(0, 0.7))).toBe(5)
    expect(yearGrowth(young(), 0.55, seq(0, 0.95))).toBe(1)
  })

  it('clamps stats at 99 and never lowers peak', () => {
    const state = playing('decision')
    state.you = you(99)
    state.peak = careerOvr(state.you)
    state.decisionOptions = [
      {
        id: 'boost',
        title: 'Boost',
        blurb: '',
        outcomes: [{ label: 'up', chance: 1, ovr: 5 }],
      },
    ]
    const next = reduceCareer(state, { type: 'DECIDE', id: 'boost' })
    expect(next.you?.laning).toBeLessThanOrEqual(99)
    expect(next.peak).toBeGreaterThanOrEqual(state.peak)
    expect(careerOvr(next.you!)).toBeLessThanOrEqual(99)
  })
})

describe('year transitions and hydration', () => {
  it('resets minutesMod when the year actually advances', () => {
    const state = playing('decision')
    state.minutesMod = 4
    state.spinCue = {
      title: 'Off-season',
      outcomes: [{ label: 'ok', chance: 1, ovr: 0 }],
      index: 0,
      before: 72,
      after: 72,
      recap: 'Nada',
    }
    const next = reduceCareer(state, { type: 'DISMISS_SPIN' })
    expect(next.minutesMod).toBe(0)
    expect(next.year).toBe(state.year + 1)
    expect(next.stage).toBe('spring')
  })

  it('puts you on blue side in your lane', () => {
    const state = playing('worlds')
    const blue = careerBlueSide(state)
    expect(blue.MID?.name).toBe('Probe')
    expect(blue.TOP).toBeUndefined()
  })

  it('builds a stable red-side roster without storing it on the series', () => {
    const series: WorldsSeries = {
      id: 'qf',
      label: 'Cuartos',
      opponent: 'Gen.G',
      oppShort: 'GEN',
      power: 93,
      bestOf: 5,
      playerScore: 0,
      enemyScore: 0,
      result: null,
    }
    const a = careerOppSide(series, 2026)
    const b = careerOppSide(series, 2026)
    expect(Object.keys(a)).toEqual(['TOP', 'JGL', 'MID', 'ADC', 'SUP'])
    expect(Object.values(a).map((p) => p?.name)).toEqual(Object.values(b).map((p) => p?.name))
    expect(Object.values(a).every((p) => p?.teamShort === 'GEN')).toBe(true)
    const other = careerOppSide({ ...series, id: 'sf' }, 2026)
    expect(Object.values(other).map((p) => p?.name).join()).not.toBe(
      Object.values(a)
        .map((p) => p?.name)
        .join(),
    )
  })

  it('hydrates missing career fields without wiping progress', () => {
    const raw = playing('summer')
    const stripped = {
      ...raw,
      retireAge: undefined,
      minutesMod: undefined,
      growthMod: undefined,
      potential: undefined,
      spinCue: undefined,
      history: undefined,
    } as unknown as CareerState
    hydrateCareer(stripped)
    expect(stripped.retireAge).toBe(30)
    expect(stripped.minutesMod).toBe(0)
    expect(stripped.growthMod).toBe(0)
    expect(stripped.potential).toBe(99)
    expect(stripped.spinCue).toBeNull()
    expect(stripped.history).toEqual([])
    expect(stripped.stage).toBe('summer')
    expect(stripped.you?.name).toBe('Probe')
  })
})
