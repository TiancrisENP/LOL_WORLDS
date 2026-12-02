import { describe, expect, it } from 'vitest'
import { CAREER_CLUBS } from './careerSim'
import { applyRosterNames, parseRosterRows, starterRoleOf } from './clubRoster'
import type { Player } from './types'

function mid(name = 'Probe'): Player {
  return {
    id: 'you',
    name,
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

describe('clubRoster', () => {
  it('maps wiki lanes to simulator roles', () => {
    expect(starterRoleOf('Top')).toBe('TOP')
    expect(starterRoleOf('Jungle')).toBe('JGL')
    expect(starterRoleOf('Mid')).toBe('MID')
    expect(starterRoleOf('Bot')).toBe('ADC')
    expect(starterRoleOf('Support')).toBe('SUP')
    expect(starterRoleOf('Streamer')).toBeNull()
  })

  it('parses current T1 starters and skips staff roles', () => {
    const parsed = parseRosterRows([
      { team: 'T1', id: 'Zeus', role: 'Top' },
      { team: 'T1', id: 'Oner', role: 'Jungle' },
      { team: 'T1', id: 'Faker', role: 'Mid' },
      { team: 'T1', id: 'Peyz', role: 'Bot' },
      { team: 'T1', id: 'Keria', role: 'Support' },
      { team: 'T1', id: 'Joe Marsh', role: 'Owner' },
    ])
    expect(parsed.get('t1')).toEqual({
      TOP: 'Zeus',
      JGL: 'Oner',
      MID: 'Faker',
      ADC: 'Peyz',
      SUP: 'Keria',
    })
  })

  it('keeps you in your lane and writes real names around you', () => {
    const t1 = CAREER_CLUBS.find((c) => c.id === 't1')!
    const you = mid()
    const side = applyRosterNames(
      { TOP: 'Zeus', JGL: 'Oner', MID: 'Faker', ADC: 'Peyz', SUP: 'Keria' },
      { JGL: { ...you, id: 'jgl', name: 'Pike', role: 'JGL' } },
      you,
      t1,
      2026,
    )
    expect(side.MID?.name).toBe('Probe')
    expect(side.JGL?.name).toBe('Oner')
    expect(side.TOP?.name).toBe('Zeus')
    expect(side.ADC?.name).toBe('Peyz')
    expect(side.SUP?.name).toBe('Keria')
  })
})
