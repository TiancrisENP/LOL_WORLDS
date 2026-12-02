import { describe, expect, it } from 'vitest'
import { careerFromRuns, mergeRuns } from './career'
import { sampleRun } from './test/fixtures'

describe('mergeRuns', () => {
  it('lets the local copy win when ids collide', () => {
    const cloud = sampleRun('run-1', '2026-01-01T00:00:00.000Z', { result: 'Swiss 0-3', recap: 'cloud' })
    const local = sampleRun('run-1', '2026-06-01T00:00:00.000Z', { result: 'Campeones', trophy: true, recap: 'local' })
    const merged = mergeRuns([local], [cloud])
    expect(merged).toHaveLength(1)
    expect(merged[0]?.recap).toBe('local')
    expect(merged[0]?.trophy).toBe(true)
  })

  it('keeps distinct ids and sorts newest first', () => {
    const older = sampleRun('a', '2026-01-01T00:00:00.000Z')
    const newer = sampleRun('b', '2026-12-01T00:00:00.000Z', { result: 'Finalista' })
    const merged = mergeRuns([older], [newer])
    expect(merged.map((r) => r.id)).toEqual(['b', 'a'])
  })
})

describe('careerFromRuns', () => {
  it('counts trophies and resets the streak after a loss', () => {
    const stats = careerFromRuns([
      sampleRun('1', '2026-01-01T00:00:00.000Z', { trophy: true, exit: 'champion', result: 'Campeones' }),
      sampleRun('2', '2026-02-01T00:00:00.000Z', { trophy: true, exit: 'champion', result: 'Campeones' }),
      sampleRun('3', '2026-03-01T00:00:00.000Z', { trophy: false, exit: 'swiss', result: 'Swiss 1-3' }),
    ])
    expect(stats.runs).toBe(3)
    expect(stats.trophies).toBe(2)
    expect(stats.streak).toBe(0)
    expect(stats.bestStreak).toBe(2)
    expect(stats.bestFinish).toBe('champion')
    expect(stats.exits.champion).toBe(2)
    expect(stats.exits.swiss).toBe(1)
  })
})
