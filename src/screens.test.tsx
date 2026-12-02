/** @vitest-environment jsdom */
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TEAMS } from './data'
import { initialState } from './engine'
import { Hub } from './hub'
import { DraftPlayer } from './screens'
import { authStub, resetAuthStub } from './test/authMock'
import { CopyTextButton } from './ui'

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
