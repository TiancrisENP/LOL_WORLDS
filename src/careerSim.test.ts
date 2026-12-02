import { describe, expect, it } from 'vitest'
import {
  CAREER_CLUBS,
  buildCareerWorlds,
  hydrateCareer,
  initialCareer,
  msiQualify,
  ovrTax,
  reduceCareer,
  shouldOfferTransfers,
  shouldPauseDecision,
  swissRecord,
  worldsPath,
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

  it('sends LEC playoffs and LCS finals/semis to Play-In', () => {
    expect(worldsPath('LEC', summer('Campeón'), springOut)).toBe('main')
    expect(worldsPath('LEC', summer('Playoffs'), springOut)).toBe('playin')
    expect(worldsPath('LEC', summer('Semis'), springOut)).toBe('playin')
    expect(worldsPath('LCS', summer('Campeón'), springOut)).toBe('main')
    expect(worldsPath('LCS', summer('Finalista'), springOut)).toBe('playin')
    expect(worldsPath('LCS', summer('Semis'), springOut)).toBe('playin')
    expect(worldsPath('LCS', summer('Playoffs'), springOut)).toBe('out')
  })

  it('qualifies MSI from spring semis or better', () => {
    expect(msiQualify('LCS', summer('Semis'))).toBe(true)
    expect(msiQualify('LCK', summer('Playoffs'))).toBe(false)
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
})
