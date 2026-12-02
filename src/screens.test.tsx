/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TEAMS } from './data'
import { initialState, reduce } from './engine'
import { Hub } from './hub'
import { DraftPlayer, SeriesScreen } from './screens'
import { authStub, resetAuthStub } from './test/authMock'
import { patchedState } from './test/fixtures'
import { CopyTextButton } from './ui'
import type { GameState } from './types'

afterEach(() => {
  cleanup()
  resetAuthStub()
})

vi.mock('./auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./auth')>()
  return {
    ...actual,
    useAuth: () => authStub,
    AuthProvider: ({ children }: { children: import('react').ReactNode }) => children,
  }
})

describe('Hub states', () => {
  beforeEach(() => {
    resetAuthStub()
    localStorage.clear()
  })

  it('shows a loading session while auth is not ready', () => {
    authStub.ready = false
    authStub.user = null
    render(<Hub onStart={() => {}} onCareer={() => {}} />)
    expect(screen.getByText('Recuperando tu cuenta…')).toBeInTheDocument()
  })

  it('shows auth and cloud errors', () => {
    authStub.error = 'Correo o contraseña incorrectos.'
    authStub.cloudBlocked = true
    render(<Hub onStart={() => {}} onCareer={() => {}} />)
    expect(screen.getByText('Correo o contraseña incorrectos.')).toBeInTheDocument()
    expect(screen.getByText(/bloqueador/i)).toBeInTheDocument()
  })

  it('opens career from the hub button', async () => {
    const user = userEvent.setup()
    const onCareer = vi.fn()
    render(<Hub onStart={() => {}} onCareer={onCareer} />)
    expect(screen.getByRole('button', { name: 'Entrar al draft' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nueva campaña' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Simulador de carrera' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Simulador de carrera' }))
    expect(onCareer).toHaveBeenCalledTimes(1)
  })

  it('offers continue when a career save is waiting', async () => {
    const user = userEvent.setup()
    const onCareer = vi.fn()
    render(<Hub onStart={() => {}} onCareer={onCareer} careerSave />)
    expect(screen.getByText(/temporada guardada/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar temporada' }))
    expect(onCareer).toHaveBeenCalledTimes(1)
  })

  it('offers continue when a GM campaign save is waiting', async () => {
    const user = userEvent.setup()
    const onContinue = vi.fn()
    render(
      <Hub
        onStart={() => {}}
        onCareer={() => {}}
        campaignSave
        campaignStage="Draft · Equipo"
        onContinueCampaign={onContinue}
      />,
    )
    expect(screen.getByText(/campaña guardada/i)).toBeInTheDocument()
    expect(screen.getByText(/Draft · Equipo/)).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Continuar campaña' })[0])
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('offers a new career beside continue when a save exists', async () => {
    const user = userEvent.setup()
    const onCareer = vi.fn()
    const onNewCareer = vi.fn()
    render(<Hub onStart={() => {}} onCareer={onCareer} onNewCareer={onNewCareer} careerSave />)
    const news = screen.getAllByRole('button', { name: 'Nueva carrera' })
    expect(news.length).toBeGreaterThan(0)
    await user.click(news[0])
    expect(onNewCareer).toHaveBeenCalledTimes(1)
    expect(onCareer).not.toHaveBeenCalled()
  })
})

describe('DraftPlayer', () => {
  it('picks an enabled player and can go back', async () => {
    const user = userEvent.setup()
    const dispatch = vi.fn()
    const team = TEAMS[0]
    const state = initialState(4)
    state.stage = 'draftPlayer'
    state.selectedDraftTeam = team
    render(<DraftPlayer state={state} dispatch={dispatch} />)
    await user.click(screen.getByRole('button', { name: new RegExp(team.players[0].name) }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'PICK_PLAYER', id: team.players[0].id })
    await user.click(screen.getByRole('button', { name: 'Volver a los equipos' }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'BACK_DRAFT_TEAM' })
  })

  it('does not pick a locked identity or filled role', async () => {
    const dispatch = vi.fn()
    const team = TEAMS[0]
    const taken = team.players[0]
    const state = initialState(4)
    state.stage = 'draftPlayer'
    state.selectedDraftTeam = team
    state.roster[taken.role] = taken
    render(<DraftPlayer state={state} dispatch={dispatch} />)
    const locked = screen.getAllByRole('button', { name: new RegExp(taken.name) }).find((el) =>
      el.hasAttribute('disabled'),
    )
    expect(locked).toBeTruthy()
    expect(locked).toBeDisabled()
    expect(dispatch).not.toHaveBeenCalled()
  })
})

describe('copy recap', () => {
  it('copies text and shows Copiado', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    render(<CopyTextButton text="Mayhem DLE" label="Copiar recap" />)
    await user.click(screen.getByRole('button', { name: 'Copiar recap' }))
    expect(writeText).toHaveBeenCalledWith('Mayhem DLE')
    expect(await screen.findByRole('button', { name: 'Copiado' })).toBeInTheDocument()
  })
})

function seriesAt(phase: 'prep' | 'call' | 'live'): GameState {
  let state = reduce(patchedState(21), { type: 'ACK_PATCH' })
  state.needsPlayin = false
  state = reduce(state, { type: 'ACK_DRAW' })
  const prep = state.currentMatch?.series?.prepOptions[0]
  state = reduce(state, { type: 'PREP', id: prep! })
  if (phase === 'prep') return state
  state = reduce(state, { type: 'CONFIRM_DRAFT' })
  if (phase === 'call') return state
  return reduce(state, { type: 'MAKE_CALL', id: 'force' })
}

describe('SeriesScreen live desk', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('puts the simulation tape beside the map and hides roster strips', () => {
    const state = seriesAt('live')
    const { container } = render(<SeriesScreen state={state} dispatch={() => {}} />)
    expect(screen.getByLabelText('Mapa de la serie')).toBeInTheDocument()
    expect(container.querySelector('.sim-desk .sim-tape .ticker')).toBeTruthy()
    expect(screen.getByText('Simulación')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Saltar simulación/i })).toBeInTheDocument()
    expect(container.querySelector('.sim-desk')?.querySelector('.roster-strip')).toBeFalsy()
    expect(screen.getByRole('button', { name: 'Pausa' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1x' })).toBeInTheDocument()
  })

  it('renders live pin motion classes after skip', () => {
    const state = seriesAt('live')
    const { container } = render(<SeriesScreen state={state} dispatch={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Saltar simulación/i }))
    expect(container.querySelector('.rift-tactics')).toBeTruthy()
    expect(container.querySelector('.rift-pin.live.move-recall')).toBeTruthy()
    expect(container.querySelector('.pin-fx-recall')).toBeTruthy()
  })

  it('does not advance the series from pause, speed or skip', () => {
    const state = seriesAt('live')
    const dispatch = vi.fn()
    render(<SeriesScreen state={state} dispatch={dispatch} />)
    fireEvent.click(screen.getByRole('button', { name: 'Pausa' }))
    fireEvent.click(screen.getByRole('button', { name: '2x' }))
    fireEvent.click(screen.getByRole('button', { name: /Saltar simulación/i }))
    expect(dispatch).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /Ver resultado de serie|Siguiente mapa/i })).toBeInTheDocument()
  })

  it('keeps timeout calls beside the map', () => {
    const state = seriesAt('call')
    const { container } = render(<SeriesScreen state={state} dispatch={() => {}} />)
    expect(container.querySelector('.sim-desk')).toBeTruthy()
    expect(screen.getByText(/Timeout táctico/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Forzar/i })).toBeInTheDocument()
  })

  it('plays a clash before entering the map', async () => {
    vi.useFakeTimers()
    const state = seriesAt('prep')
    const dispatch = vi.fn()
    render(<SeriesScreen state={state} dispatch={dispatch} />)
    fireEvent.click(screen.getByRole('button', { name: /entrar al mapa/i }))
    expect(screen.getByRole('img', { name: 'Mapa de la serie' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText(/entran al rift/i)).toBeInTheDocument()
    expect(dispatch).not.toHaveBeenCalled()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1300)
    })
    expect(dispatch).toHaveBeenCalledWith({ type: 'CONFIRM_DRAFT' })
  })

  it('plays a clash before simulating the map', async () => {
    vi.useFakeTimers()
    const state = seriesAt('call')
    const dispatch = vi.fn()
    render(<SeriesScreen state={state} dispatch={dispatch} />)
    fireEvent.click(screen.getByRole('button', { name: /Forzar/i }))
    expect(screen.getByText(/entran al rift/i)).toBeInTheDocument()
    expect(dispatch).not.toHaveBeenCalled()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1300)
    })
    expect(dispatch).toHaveBeenCalledWith({ type: 'MAKE_CALL', id: 'force' })
  })
})
