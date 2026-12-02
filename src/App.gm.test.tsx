/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { saveLocalGm } from './gmPersist'
import { authStub, resetAuthStub } from './test/authMock'
import { playingGm } from './test/fixtures'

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

describe('App GM campaign slot', () => {
  afterEach(() => cleanup())
  beforeEach(() => {
    resetAuthStub()
    localStorage.clear()
  })

  it('stays on the hub when a campaign save exists', async () => {
    saveLocalGm('uid-a', playingGm('draftTeam'))
    render(<App />)
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Continuar campaña' }).length).toBeGreaterThan(0)
    })
    expect(screen.queryByRole('heading', { name: /Tres Worlds, una ficha/i })).not.toBeInTheDocument()
  })

  it('resumes the save from continuar campaña', async () => {
    const user = userEvent.setup()
    saveLocalGm('uid-a', playingGm('draftTeam', 4))
    render(<App />)
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Continuar campaña' })[0]).toBeInTheDocument()
    })
    await user.click(screen.getAllByRole('button', { name: 'Continuar campaña' })[0])
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Tres Worlds, una ficha/i })).toBeInTheDocument()
    })
  })

  it('keeps the save when the player cancels a new campaign', async () => {
    const user = userEvent.setup()
    saveLocalGm('uid-a', playingGm('coach'))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<App />)
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Continuar campaña' })[0]).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Nueva campaña' }))
    expect(confirm).toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Campaña Worlds' })).toBeInTheDocument()
    confirm.mockRestore()
  })

  it('starts a new campaign after confirm', async () => {
    const user = userEvent.setup()
    saveLocalGm('uid-a', playingGm('swiss'))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Nueva campaña' })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Nueva campaña' }))
    expect(confirm).toHaveBeenCalled()
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Tres Worlds, una ficha/i })).toBeInTheDocument()
    })
    confirm.mockRestore()
  })
})
