import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getDocMock, setDocMock } = vi.hoisted(() => ({
  getDocMock: vi.fn(),
  setDocMock: vi.fn(),
}))

vi.mock('firebase/firestore/lite', () => ({
  doc: (_db: unknown, ...segments: string[]) => ({ path: segments.join('/') }),
  getDoc: getDocMock,
  setDoc: setDocMock,
}))
import {
  adoptUnownedLocalCareer,
  bootCareerState,
  careerStorageKey,
  confirmStartNewCareer,
  hasReplaceableCareer,
  hydrateCareerState,
  loadLocalCareer,
  makeCareerEnvelope,
  parseCareerEnvelope,
  pickNewerCareer,
  saveLocalCareer,
  shouldPersistCareer,
  syncPlayerSim,
  type KeyValueStore,
} from './careerPersist'
import type { Firestore } from 'firebase/firestore/lite'
import { initialCareer, reduceCareer, type CareerState } from './careerSim'

class MemoryStore implements KeyValueStore {
  private readonly data = new Map<string, string>()
  getItem(key: string) {
    return this.data.get(key) ?? null
  }
  setItem(key: string, value: string) {
    this.data.set(key, value)
  }
  removeItem(key: string) {
    this.data.delete(key)
  }
}

class ThrowingStore implements KeyValueStore {
  getItem(_key: string): string | null {
    throw new Error('blocked')
  }
  setItem(_key: string, _value: string) {
    throw new Error('quota')
  }
  removeItem(_key: string) {
    throw new Error('blocked')
  }
}

function inProgress(stage: CareerState['stage'] = 'spring'): CareerState {
  const state = initialCareer(7)
  state.stage = stage
  state.you = {
    id: 'you-probe',
    name: 'Probe',
    role: 'MID',
    year: 2026,
    team: 'BRION',
    teamShort: 'BRO',
    region: 'LCK',
    finish: 'groups',
    laning: 70,
    teamfight: 70,
    mechanics: 70,
    macro: 70,
    mentality: 70,
    style: 'carry',
    champs: ['Azir'],
    note: '',
  }
  return state
}

describe('career persist', () => {
  it('saves and loads a career for the same slot', () => {
    const store = new MemoryStore()
    const state = inProgress()
    expect(saveLocalCareer(null, state, store)).toBe(true)
    const loaded = loadLocalCareer(null, store)
    expect(loaded?.stage).toBe('spring')
    expect(loaded?.you?.name).toBe('Probe')
  })

  it('hydrates a previous version missing retireAge and spinCue', () => {
    const raw = { ...inProgress('summer'), retireAge: undefined, spinCue: undefined, cupCue: undefined }
    const parsed = parseCareerEnvelope({
      v: 1,
      uid: null,
      updatedAt: '2026-01-01T00:00:00.000Z',
      state: raw,
    })
    expect(parsed?.state.retireAge).toBe(30)
    expect(parsed?.state.spinCue).toBeNull()
    const hydrated = hydrateCareerState(raw as unknown as CareerState)
    expect(hydrated.retireAge).toBe(30)
    expect(hydrated.cupCue).toBeNull()
  })

  it('recovers the same progress after a reload', () => {
    const store = new MemoryStore()
    saveLocalCareer('uid-a', inProgress('worlds'), store)
    const afterReload = loadLocalCareer('uid-a', store)
    expect(afterReload?.stage).toBe('worlds')
    expect(afterReload?.seed).toBe(7)
  })

  it('ignores corrupt JSON', () => {
    const store = new MemoryStore()
    store.setItem(careerStorageKey(null), '{not json')
    expect(loadLocalCareer(null, store)).toBeNull()
    expect(parseCareerEnvelope('{not json')).toBeNull()
    expect(parseCareerEnvelope(null)).toBeNull()
    expect(parseCareerEnvelope(12)).toBeNull()
  })

  it('keeps local progress when Firestore returns nothing or garbage', () => {
    const local = makeCareerEnvelope('uid-a', inProgress('msi'), '2026-06-01T00:00:00.000Z')
    expect(pickNewerCareer(local, null, 'uid-a')?.state.stage).toBe('msi')
    const garbage = parseCareerEnvelope({ v: 1, uid: 'uid-a', state: { nope: true } })
    expect(garbage).toBeNull()
    expect(pickNewerCareer(local, garbage, 'uid-a')?.updatedAt).toBe(local.updatedAt)
  })

  it('does not mix careers between UIDs', () => {
    const store = new MemoryStore()
    saveLocalCareer('uid-a', inProgress('spring'), store)
    saveLocalCareer('uid-b', inProgress('retired'), store)
    expect(loadLocalCareer('uid-a', store)?.stage).toBe('spring')
    expect(loadLocalCareer('uid-b', store)?.stage).toBe('retired')
    expect(loadLocalCareer(null, store)).toBeNull()
    const stolen = makeCareerEnvelope('uid-b', inProgress('summer'))
    expect(pickNewerCareer(stolen, stolen, 'uid-a')).toBeNull()
    expect(adoptUnownedLocalCareer('uid-a', store)).toBe(false)
  })

  it('does not let TO_HUB destroy a saved career', () => {
    const store = new MemoryStore()
    const playing = inProgress('decision')
    saveLocalCareer(null, playing, store)
    const parked = reduceCareer(playing, { type: 'TO_HUB' })
    expect(parked.stage).toBe('idle')
    expect(parked.you?.name).toBe('Probe')
    expect(shouldPersistCareer(parked)).toBe(false)
    expect(saveLocalCareer(null, parked, store)).toBe(false)
    expect(loadLocalCareer(null, store)?.stage).toBe('decision')
  })

  it('adopts unowned local into an empty uid slot only', () => {
    const store = new MemoryStore()
    saveLocalCareer(null, inProgress('offer'), store)
    expect(adoptUnownedLocalCareer('guest-1', store)).toBe(true)
    expect(loadLocalCareer('guest-1', store)?.stage).toBe('offer')
    expect(adoptUnownedLocalCareer('guest-1', store)).toBe(false)
  })

  it('asks before replacing a saved career', () => {
    const store = new MemoryStore()
    expect(confirmStartNewCareer(null, () => false, store)).toBe(true)
    saveLocalCareer(null, inProgress(), store)
    expect(hasReplaceableCareer(null, store)).toBe(true)
    expect(confirmStartNewCareer(null, () => false, store)).toBe(false)
    expect(confirmStartNewCareer(null, () => true, store)).toBe(true)
  })

  it('does not persist when storage throws', () => {
    expect(saveLocalCareer(null, inProgress(), new ThrowingStore())).toBe(false)
    expect(loadLocalCareer(null, new ThrowingStore())).toBeNull()
  })

  it('rejects a newer schema and keeps the local save if cloud is missing', async () => {
    expect(parseCareerEnvelope({ v: 99, uid: null, state: inProgress() })).toBeNull()
    const store = new MemoryStore()
    const state = inProgress('msi')
    saveLocalCareer('uid-a', state, store)
    const synced = await syncPlayerSim(null, 'uid-a', store)
    expect(synced?.stage).toBe('msi')
    expect(bootCareerState('uid-a', store).stage).toBe('msi')
    expect(bootCareerState('missing', store).stage).toBe('idle')
  })

  it('accepts a v1 envelope and fills missing minutesMod', () => {
    const parsed = parseCareerEnvelope({
      v: 1,
      uid: 'uid-a',
      updatedAt: '2026-01-01T00:00:00.000Z',
      state: { ...inProgress('spring'), minutesMod: undefined, history: undefined },
    })
    expect(parsed?.v).toBe(1)
    expect(parsed?.state.minutesMod).toBe(0)
    expect(parsed?.state.history).toEqual([])
  })
})

describe('syncPlayerSim with mocked Firestore', () => {
  const db = {} as Firestore

  beforeEach(() => {
    getDocMock.mockReset()
    setDocMock.mockReset()
  })

  it('keeps local progress when Firestore throws', async () => {
    const store = new MemoryStore()
    saveLocalCareer('uid-a', inProgress('msi'), store)
    getDocMock.mockRejectedValue(new Error('unavailable'))
    const synced = await syncPlayerSim(db, 'uid-a', store)
    expect(synced?.stage).toBe('msi')
    expect(loadLocalCareer('uid-a', store)?.stage).toBe('msi')
  })

  it('adopts a newer cloud save and writes it locally', async () => {
    const store = new MemoryStore()
    saveLocalCareer('uid-a', inProgress('spring'), store)
    getDocMock.mockResolvedValue({
      exists: () => true,
      data: () => ({
        playerSim: makeCareerEnvelope('uid-a', inProgress('worlds'), '2027-01-01T00:00:00.000Z'),
      }),
    })
    const synced = await syncPlayerSim(db, 'uid-a', store)
    expect(synced?.stage).toBe('worlds')
    expect(loadLocalCareer('uid-a', store)?.stage).toBe('worlds')
  })

  it('pushes a newer local save to the cloud', async () => {
    const store = new MemoryStore()
    const local = makeCareerEnvelope('uid-a', inProgress('summer'), '2027-06-01T00:00:00.000Z')
    store.setItem(careerStorageKey('uid-a'), JSON.stringify(local))
    getDocMock.mockResolvedValue({
      exists: () => true,
      data: () => ({
        playerSim: makeCareerEnvelope('uid-a', inProgress('spring'), '2026-01-01T00:00:00.000Z'),
      }),
    })
    setDocMock.mockResolvedValue(undefined)
    const synced = await syncPlayerSim(db, 'uid-a', store)
    expect(synced?.stage).toBe('summer')
    expect(setDocMock).toHaveBeenCalled()
  })
})
