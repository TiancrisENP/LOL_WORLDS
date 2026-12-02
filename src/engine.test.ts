import { describe, expect, it } from 'vitest'
import { BOOTCAMP, COACHES, PATCHES, ROLES, TEAMS } from './data'
import {
  identityOf,
  initialState,
  playerPickable,
  playerPower,
  reduce,
  rosterList,
  shareText,
  teamPower,
} from './engine'
import type { GameState, Player, Role } from './types'

function fullRoster(): Partial<Record<Role, Player>> {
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

function patched(seed = 9): GameState {
  const state = initialState(seed)
  state.stage = 'patch'
  state.roster = fullRoster()
  state.coach = COACHES[0]
  state.patch = PATCHES[0]
  return state
}

function fakers(): Player[] {
  return TEAMS.flatMap((t) => t.players).filter((p) => identityOf(p) === 'faker')
}

describe('draft identity lock', () => {
  it('only offers teams with at least one pickable player', () => {
    let state = initialState(11)
    state.stage = 'draftTeam'
    const faker = fakers()[0]
    expect(faker).toBeTruthy()
    state.roster[faker.role] = faker
    state = reduce(state, { type: 'SPIN_TEAMS' })
    expect(state.offeredTeams.length).toBeGreaterThan(0)
    expect(state.offeredTeams.every((team) => team.players.some((p) => playerPickable(state, p)))).toBe(true)
  })

  it('rejects picking a locked identity', () => {
    const copies = fakers()
    expect(copies.length).toBeGreaterThan(1)
    let state = initialState(3)
    state.stage = 'draftPlayer'
    state.roster[copies[0].role] = copies[0]
    state.selectedDraftTeam = TEAMS.find((t) => t.players.some((p) => p.id === copies[1].id)) ?? null
    const next = reduce(state, { type: 'PICK_PLAYER', id: copies[1].id })
    expect(next.roster[copies[0].role]?.id).toBe(copies[0].id)
    expect(rosterList(next)).toHaveLength(1)
  })

  it('returns to team offers without duplicating the roster', () => {
    let state = initialState(5)
    state.stage = 'draftTeam'
    state = reduce(state, { type: 'SPIN_TEAMS' })
    const team = state.offeredTeams[0]
    state = reduce(state, { type: 'PICK_TEAM', id: team.id })
    expect(state.stage).toBe('draftPlayer')
    const next = reduce(state, { type: 'BACK_DRAFT_TEAM' })
    expect(next.stage).toBe('draftTeam')
    expect(next.selectedDraftTeam).toBeNull()
    expect(next.usedTeamIds).toEqual([])
    expect(rosterList(next)).toHaveLength(0)
  })

  it('does not undo a finished roster from coach', () => {
    const state = initialState(2)
    state.stage = 'coach'
    state.roster = fullRoster()
    const next = reduce(state, { type: 'BACK_DRAFT_TEAM' })
    expect(next.stage).toBe('coach')
    expect(rosterList(next)).toHaveLength(5)
  })
})

describe('duplicate actions', () => {
  it('ignores a second bootcamp click of the same id', () => {
    const mental = BOOTCAMP.find((b) => b.id === 'mental')!
    const state = initialState(4)
    state.stage = 'bootcamp'
    state.roster = fullRoster()
    state.bootcampOptions = [mental, ...BOOTCAMP.filter((b) => b.id !== 'mental').slice(0, 2)]
    const once = reduce(state, { type: 'BOOTCAMP', id: 'mental' })
    const twice = reduce(once, { type: 'BOOTCAMP', id: 'mental' })
    expect(once.bootcampLog).toEqual(['mental'])
    expect(twice.bootcampDay).toBe(once.bootcampDay)
    expect(twice.bonuses.mental).toBe(once.bonuses.mental)
  })

  it('does not simulate a map twice from MAKE_CALL', () => {
    let state = reduce(patched(21), { type: 'ACK_PATCH' })
    state.needsPlayin = false
    state = reduce(state, { type: 'ACK_DRAW' })
    const prep = state.currentMatch?.series?.prepOptions[0]
    expect(prep).toBeTruthy()
    state = reduce(state, { type: 'PREP', id: prep! })
    state = reduce(state, { type: 'CONFIRM_DRAFT' })
    const live = reduce(state, { type: 'MAKE_CALL', id: 'force' })
    const again = reduce(live, { type: 'MAKE_CALL', id: 'force' })
    expect(live.currentMatch?.series?.phase).toBe('live')
    expect(live.currentMatch?.series?.games).toHaveLength(1)
    expect(again.currentMatch?.series?.games).toHaveLength(1)
  })

  it('ADVANCE from live does not skip the series recap', () => {
    let state = reduce(patched(8), { type: 'ACK_PATCH' })
    state.needsPlayin = false
    state = reduce(state, { type: 'ACK_DRAW' })
    const prep = state.currentMatch?.series?.prepOptions[0]
    state = reduce(state, { type: 'PREP', id: prep! })
    state = reduce(state, { type: 'CONFIRM_DRAFT' })
    state = reduce(state, { type: 'MAKE_CALL', id: 'force' })
    const done = reduce(state, { type: 'ADVANCE' })
    const skipped = reduce(done, { type: 'ADVANCE' })
    expect(['done', 'crisis']).toContain(done.currentMatch?.series?.phase)
    expect(skipped.currentMatch?.id).toBe(done.currentMatch?.id)
    expect(skipped.swissWins).toBe(done.swissWins)
    expect(skipped.currentMatch?.series?.phase).toBe(done.currentMatch?.series?.phase)
  })
})

describe('swiss generation vs execution', () => {
  it('prepares five Swiss slots without consuming unused identities', () => {
    let state = reduce(patched(14), { type: 'ACK_PATCH' })
    state.needsPlayin = false
    expect(state.matchQueue.filter((m) => m.stage === 'swiss')).toHaveLength(5)
    expect(state.matchQueue.every((m) => m.opponent === null)).toBe(true)
    state = reduce(state, { type: 'ACK_DRAW' })
    expect(state.currentMatch?.opponent).toBeTruthy()
    expect(state.matchQueue.filter((m) => m.id !== state.currentMatch?.id).every((m) => m.opponent === null)).toBe(
      true,
    )
  })

  it('goes to quarters at 3-0 without materializing Swiss 4 and 5', () => {
    let state = reduce(patched(17), { type: 'ACK_PATCH' })
    state.needsPlayin = false
    state = reduce(state, { type: 'ACK_DRAW' })
    for (let i = 0; i < 3; i++) {
      state.currentMatch!.series!.phase = 'done'
      state.currentMatch!.outcome = 'win'
      state.currentMatch!.series!.playerScore = 1
      state.currentMatch!.series!.enemyScore = 0
      state = reduce(state, { type: 'ACK_SERIES' })
    }
    expect(state.swissWins).toBe(3)
    expect(state.swissLosses).toBe(0)
    expect(state.currentMatch?.stage).toBe('qf')
    expect(state.matchQueue.find((m) => m.id === 'swiss-4')?.opponent).toBeNull()
    expect(state.matchQueue.find((m) => m.id === 'swiss-5')?.opponent).toBeNull()
    const played = state.matchQueue.filter((m) => m.opponent)
    const locked = new Set(played.flatMap((m) => m.opponent!.players.map(identityOf)))
    for (const you of rosterList(state)) expect(locked.has(identityOf(you))).toBe(false)
  })

  it('eliminates at 0-3 without entering knockout', () => {
    let state = reduce(patched(18), { type: 'ACK_PATCH' })
    state.needsPlayin = false
    state = reduce(state, { type: 'ACK_DRAW' })
    for (let i = 0; i < 3; i++) {
      state.currentMatch!.series!.phase = 'done'
      state.currentMatch!.outcome = 'loss'
      state.currentMatch!.series!.playerScore = 0
      state.currentMatch!.series!.enemyScore = 1
      state = reduce(state, { type: 'ACK_SERIES' })
    }
    expect(state.stage).toBe('eliminated')
    expect(state.swissLosses).toBe(3)
    expect(state.matchQueue.find((m) => m.id === 'qf')?.opponent).toBeNull()
  })
})

describe('coach and bootcamp formula', () => {
  it('counts coach stats once through teamPower, not bonuses', () => {
    const state = initialState(6)
    state.stage = 'coach'
    state.roster = fullRoster()
    state.offeredCoaches = [COACHES[0]]
    const next = reduce(state, { type: 'PICK_COACH', id: 'kkoma' })
    expect(next.bonuses.mental).toBe(0)
    expect(next.bonuses.macro).toBe(0)
    expect(next.bonuses.early).toBe(0)
    const power = teamPower(rosterList(next), next, next.coach, true)
    expect(power.parts.coach).toBeCloseTo((9 + 10 + 10 + 6 + 8) / 8)
  })

  it('applies bootcamp mental to playerPower and early to team bonus only', () => {
    const mental = BOOTCAMP.find((b) => b.id === 'mental')!
    const early = BOOTCAMP.find((b) => b.id === 'early')!
    const rest = BOOTCAMP.find((b) => b.id === 'pool')!
    const state = initialState(6)
    state.stage = 'bootcamp'
    state.roster = fullRoster()
    state.coach = COACHES[0]
    state.bootcampOptions = [mental, early, rest]
    const you = rosterList(state)[0]
    const before = playerPower(you, state)
    const afterMental = reduce(state, { type: 'BOOTCAMP', id: 'mental' })
    expect(playerPower(you, afterMental)).toBeGreaterThan(before)

    state.bootcampOptions = [mental, early, rest]
    const teamBefore = teamPower(rosterList(state), state, state.coach, true)
    const afterEarly = reduce(state, { type: 'BOOTCAMP', id: 'early' })
    expect(playerPower(you, afterEarly)).toBe(before)
    expect(teamPower(rosterList(afterEarly), afterEarly, afterEarly.coach, true).parts.bonus).toBeGreaterThan(
      teamBefore.parts.bonus,
    )
  })
})

describe('reroll recap', () => {
  it('reports zero used for a veteran who still has both rerolls', () => {
    const state = initialState(1)
    state.difficulty = 'veteran'
    state.rerolls = 2
    state.rerollsStart = 2
    expect(shareText(state)).toMatch(/Rerolls: 0 usados/)
  })

  it('reports two used when a veteran has none left', () => {
    const state = initialState(1)
    state.difficulty = 'veteran'
    state.rerolls = 0
    state.rerollsStart = 2
    expect(shareText(state)).toMatch(/Rerolls: 2 usados/)
  })

  it('reports one used on classic after a single reroll', () => {
    let state = initialState(12)
    state.stage = 'draftTeam'
    state.rerolls = 3
    state.rerollsStart = 3
    state = reduce(state, { type: 'SPIN_TEAMS' })
    state = reduce(state, { type: 'REROLL_TEAMS' })
    expect(state.rerolls).toBe(2)
    expect(shareText(state)).toMatch(/Rerolls: 1 usados/)
  })

  it('does not spend a reroll at zero', () => {
    let state = initialState(12)
    state.stage = 'draftTeam'
    state.rerolls = 0
    state.rerollsStart = 3
    state = reduce(state, { type: 'SPIN_TEAMS' })
    const seed = state.seed
    const next = reduce(state, { type: 'REROLL_TEAMS' })
    expect(next.rerolls).toBe(0)
    expect(next.seed).toBe(seed)
    expect(next.offeredTeams).toEqual(state.offeredTeams)
  })
})

describe('invalid transitions', () => {
  it('rejects picking a team with no legal player', () => {
    const state = initialState(4)
    state.stage = 'draftTeam'
    state.roster = fullRoster()
    state.offeredTeams = [TEAMS[0]]
    const next = reduce(state, { type: 'PICK_TEAM', id: TEAMS[0].id })
    expect(next.stage).toBe('draftTeam')
    expect(next.selectedDraftTeam).toBeNull()
  })

  it('TO_HUB dumps the in-memory GM run', () => {
    let state = reduce(patched(3), { type: 'ACK_PATCH' })
    state = reduce(state, { type: 'TO_HUB' })
    expect(state.stage).toBe('hub')
    expect(rosterList(state)).toHaveLength(0)
    expect(state.matchQueue).toEqual([])
  })

  it('RESUME hydrates a saved campaign and clears spinning', () => {
    const saved = patched(11)
    saved.spinning = true
    saved.seasonKda = undefined as unknown as GameState['seasonKda']
    const next = reduce(initialState(1), { type: 'RESUME', state: saved })
    expect(next.stage).toBe('patch')
    expect(next.spinning).toBe(false)
    expect(next.seasonKda).toEqual({})
    expect(rosterList(next).length).toBe(5)
    expect(next.seed).toBe(11)
  })

  it('reaches quarters after a 3-2 Swiss', () => {
    let state = reduce(patched(19), { type: 'ACK_PATCH' })
    state.needsPlayin = false
    state = reduce(state, { type: 'ACK_DRAW' })
    const outcomes: Array<'win' | 'loss'> = ['win', 'win', 'loss', 'loss', 'win']
    for (const outcome of outcomes) {
      state.currentMatch!.series!.phase = 'done'
      state.currentMatch!.outcome = outcome
      state.currentMatch!.series!.playerScore = outcome === 'win' ? 1 : 0
      state.currentMatch!.series!.enemyScore = outcome === 'win' ? 0 : 1
      state = reduce(state, { type: 'ACK_SERIES' })
    }
    expect(state.swissWins).toBe(3)
    expect(state.swissLosses).toBe(2)
    expect(state.currentMatch?.stage).toBe('qf')
    expect(state.matchQueue.filter((m) => m.stage === 'swiss' && m.opponent)).toHaveLength(5)
  })
})
