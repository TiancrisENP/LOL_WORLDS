/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { saveLocalCareer } from './careerPersist'
import { authStub, resetAuthStub } from './test/authMock'
import { playingCareer } from './test/fixtures'

vi.mock('./auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./auth')>()
  return {
    ...actual,
    useAuth: () => authStub,
    AuthProvider: ({ children }: { children: import('react').ReactNode }) => children,
  }
})

vi.mock('./firebase', () => ({
  getFirebase: () => ({ app: null, auth: null, db: null }),
  isFirebaseConfigured: () => false,
}))

describe('App career slot', () => {
  afterEach(() => cleanup())
  beforeEach(() => {
    resetAuthStub()
    localStorage.clear()
  })

  it('stays on the hub when a career save exists', async () => {
    saveLocalCareer('uid-a', playingCareer('spring'))
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Simulador de carrera' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Continuar temporada' })).toBeInTheDocument()
    })
    expect(screen.queryByRole('heading', { name: /Simula el split de primavera/i })).not.toBeInTheDocument()
  })

  it('resumes the save from the hub career button', async () => {
    const user = userEvent.setup()
    saveLocalCareer('uid-a', playingCareer('spring'))
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Simulador de carrera' })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Simulador de carrera' }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Simula el split de primavera/i })).toBeInTheDocument()
    })
  })

  it('starts a new career from the hub without opening the save', async () => {
    const user = userEvent.setup()
    saveLocalCareer('uid-a', playingCareer('spring'))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Continuar temporada' })).toBeInTheDocument()
    })
    await user.click(screen.getAllByRole('button', { name: 'Nueva carrera' })[0])
    expect(confirm).toHaveBeenCalled()
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Tu carta, tu región, tu lane/i })).toBeInTheDocument()
    })
    expect(screen.queryByRole('heading', { name: /Simula el split de primavera/i })).not.toBeInTheDocument()
    confirm.mockRestore()
  })

  it('keeps the save when the player cancels a new career', async () => {
    const user = userEvent.setup()
    const retired = playingCareer('retired')
    retired.verdict = 'Promesa del circuito'
    saveLocalCareer('uid-a', retired)
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Simulador de carrera' })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Simulador de carrera' }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Promesa del circuito' })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Nueva carrera' }))
    expect(confirm).toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Promesa del circuito' })).toBeInTheDocument()
    confirm.mockReturnValue(true)
    await user.click(screen.getByRole('button', { name: 'Nueva carrera' }))
    expect(screen.getByRole('heading', { name: /Tu carta, tu región, tu lane/i })).toBeInTheDocument()
  })
})
