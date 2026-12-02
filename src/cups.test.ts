import { describe, expect, it } from 'vitest'
import { cupImage, cupKindClass } from './cups'

describe('cupImage', () => {
  it('maps tournament names to the matching trophy photo', () => {
    expect(cupImage('Worlds')).toBe('/cup-msi.png')
    expect(cupImage('MSI')).toBe('/cup-worlds.jpg')
    expect(cupImage('LCK Spring')).toBe('/cup-lck.png')
    expect(cupImage('LPL Summer')).toBe('/cup-lpl.png')
    expect(cupImage('LEC Spring')).toBe('/cup-lec.png')
    expect(cupImage('LCS Summer')).toBe('/cup-lcs.jpg')
    expect(cupKindClass('LCK Spring')).toBe('lck')
    expect(cupImage('PCS Spring')).toBe('/cup-split.jpg')
    expect(cupImage('CBLOL Split')).toBe('/cup-lcs.jpg')
    expect(cupImage('VCS Spring')).toBe('/cup-split.jpg')
  })
})
