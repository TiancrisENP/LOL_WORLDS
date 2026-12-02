/** @vitest-environment jsdom */
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { initialCareer } from './careerSim'
import { CareerMode } from './careerScreens'

afterEach(() => cleanup())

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
