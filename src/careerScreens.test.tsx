/** @vitest-environment jsdom */
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CAREER_CLUBS, careerOppSide, hydrateCareer, initialCareer, type CareerState } from './careerSim'
import { CareerMode } from './careerScreens'
import type { Player } from './types'

afterEach(() => cleanup())

function you(): Player {
  return {
    id: 'you-probe',
    name: 'Probe',
    role: 'MID',
    year: 2026,
    team: 'T1',
    teamShort: 'T1',
    region: 'LCK',
    finish: 'groups',
    laning: 80,
    teamfight: 80,
    mechanics: 80,
    macro: 80,
    mentality: 80,
    style: 'carry',
    champs: ['Azir'],
    note: '',
  }
}

function worldsDesk(): CareerState {
  const state = initialCareer(11)
  state.stage = 'worlds'
  state.you = you()
  state.club = CAREER_CLUBS.find((c) => c.id === 't1') ?? CAREER_CLUBS[0]
  state.teammates = []
  state.worlds = [
    {
      id: 'qf',
      label: 'Cuartos',
      opponent: 'Gen.G',
      oppShort: 'GEN',
      power: 93,
      bestOf: 5,
      playerScore: 0,
      enemyScore: 0,
      result: null,
    },
  ]
  state.worldsIndex = 0
  hydrateCareer(state)
  return state
}

describe('CareerMode create', () => {
  it('dispatches CREATE with the typed name', async () => {
    const user = userEvent.setup()
    const dispatch = vi.fn()
    const state = initialCareer(3)
    state.stage = 'create'
    render(<CareerMode state={state} dispatch={dispatch} />)
    const name = screen.getByLabelText('Nombre')
    await user.clear(name)
    await user.type(name, 'Fakerito')
    await user.click(screen.getByRole('button', { name: 'Ir al draft de leyendas' }))
    expect(dispatch).toHaveBeenCalledWith({
      type: 'CREATE',
      name: 'Fakerito',
      role: 'MID',
      region: 'LCK',
      style: 'carry',
      jersey: 7,
    })
  })
})

describe('CareerMode worlds rift', () => {
  it('shows the opponent on red side and plays a map after the clash', async () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia
    const user = userEvent.setup()
    const dispatch = vi.fn()
    const state = worldsDesk()
    const rival = careerOppSide(state.worlds[0]!, state.year)
    render(<CareerMode state={state} dispatch={dispatch} />)
    expect(screen.getByLabelText('Mapa de la serie')).toBeInTheDocument()
    expect(screen.getAllByText('Probe').length).toBeGreaterThan(0)
    expect(screen.getByText('GEN · rojo')).toBeInTheDocument()
    for (const p of Object.values(rival)) {
      expect(screen.getAllByText(p!.name).length).toBeGreaterThan(0)
    }
    await user.click(screen.getByRole('button', { name: /Snowball temprano/i }))
    expect(dispatch).toHaveBeenCalledWith({
      type: 'PLAY_MAP',
      plan: 'early',
      seriesId: 'qf',
      map: 0,
    })
  })
})
