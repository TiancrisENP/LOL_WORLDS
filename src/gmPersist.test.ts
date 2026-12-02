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
  adoptUnownedLocalGm,
  confirmStartNewGm,
  gmStorageKey,
  hasReplaceableGm,
  hydrateGmState,
  loadLocalGm,
  makeGmEnvelope,
  parseGmEnvelope,
  pickNewerGm,
  saveLocalGm,
  shouldPersistGm,
  syncGmCampaign,
} from './gmPersist'
import type { Firestore } from 'firebase/firestore/lite'
import { initialState, reduce } from './engine'
import { MemoryStore, playingGm } from './test/fixtures'

class ThrowingStore {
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

describe('gm persist', () => {
  it('saves and loads a campaign for the same slot', () => {
    const store = new MemoryStore()
    const state = playingGm('draftTeam')
    expect(saveLocalGm(null, state, store)).toBe(true)
    const loaded = loadLocalGm(null, store)
    expect(loaded?.stage).toBe('draftTeam')
    expect(loaded?.teamTag).toBe('MYM')
  })

  it('hydrates a previous version missing seasonKda and timeoutsLeft', () => {
    const raw = { ...playingGm('swiss'), seasonKda: undefined, timeoutsLeft: undefined, spinning: true }
    const parsed = parseGmEnvelope({
      v: 1,
      uid: null,
      updatedAt: '2026-01-01T00:00:00.000Z',
      state: raw,
    })
    expect(parsed?.state.seasonKda).toEqual({})
    expect(parsed?.state.timeoutsLeft).toBe(2)
    expect(parsed?.state.spinning).toBe(false)
    const hydrated = hydrateGmState(raw as unknown as ReturnType<typeof playingGm>)
    expect(hydrated.seasonKda).toEqual({})
  })

  it('recovers the same progress after a reload', () => {
    const store = new MemoryStore()
    saveLocalGm('uid-a', playingGm('swiss', 7), store)
    const afterReload = loadLocalGm('uid-a', store)
    expect(afterReload?.stage).toBe('swiss')
    expect(afterReload?.seed).toBe(7)
  })

  it('ignores corrupt JSON', () => {
    const store = new MemoryStore()
    store.setItem(gmStorageKey(null), '{not json')
    expect(loadLocalGm(null, store)).toBeNull()
    expect(parseGmEnvelope('{not json')).toBeNull()
    expect(parseGmEnvelope(null)).toBeNull()
    expect(parseGmEnvelope(12)).toBeNull()
  })

  it('keeps local progress when Firestore returns nothing or garbage', () => {
    const local = makeGmEnvelope('uid-a', playingGm('bootcamp'), '2026-06-01T00:00:00.000Z')
    expect(pickNewerGm(local, null, 'uid-a')?.state.stage).toBe('bootcamp')
    const garbage = parseGmEnvelope({ v: 1, uid: 'uid-a', state: { nope: true } })
    expect(garbage).toBeNull()
    expect(pickNewerGm(local, garbage, 'uid-a')?.updatedAt).toBe(local.updatedAt)
  })

  it('does not mix campaigns between UIDs', () => {
    const store = new MemoryStore()
    saveLocalGm('uid-a', playingGm('draftTeam'), store)
    saveLocalGm('uid-b', playingGm('champion'), store)
    expect(loadLocalGm('uid-a', store)?.stage).toBe('draftTeam')
    expect(loadLocalGm('uid-b', store)?.stage).toBe('champion')
    expect(loadLocalGm(null, store)).toBeNull()
    const stolen = makeGmEnvelope('uid-b', playingGm('swiss'))
    expect(pickNewerGm(stolen, stolen, 'uid-a')).toBeNull()
    expect(adoptUnownedLocalGm('uid-a', store)).toBe(false)
  })

  it('does not let TO_HUB destroy a saved campaign', () => {
    const store = new MemoryStore()
    const playing = playingGm('coach')
    saveLocalGm(null, playing, store)
    const parked = reduce(playing, { type: 'TO_HUB' })
    expect(parked.stage).toBe('hub')
    expect(shouldPersistGm(parked)).toBe(false)
    expect(saveLocalGm(null, parked, store)).toBe(false)
    expect(loadLocalGm(null, store)?.stage).toBe('coach')
  })

  it('adopts unowned local into an empty uid slot only', () => {
    const store = new MemoryStore()
    saveLocalGm(null, playingGm('patch'), store)
    expect(adoptUnownedLocalGm('guest-1', store)).toBe(true)
    expect(loadLocalGm('guest-1', store)?.stage).toBe('patch')
    expect(adoptUnownedLocalGm('guest-1', store)).toBe(false)
  })

  it('asks before replacing a saved campaign', () => {
    const store = new MemoryStore()
    expect(confirmStartNewGm(null, () => false, store)).toBe(true)
    saveLocalGm(null, playingGm(), store)
    expect(hasReplaceableGm(null, store)).toBe(true)
    expect(confirmStartNewGm(null, () => false, store)).toBe(false)
    expect(confirmStartNewGm(null, () => true, store)).toBe(true)
  })

  it('does not persist when storage throws', () => {
    expect(saveLocalGm(null, playingGm(), new ThrowingStore())).toBe(false)
    expect(loadLocalGm(null, new ThrowingStore())).toBeNull()
  })

  it('rejects a newer schema and keeps the local save if cloud is missing', async () => {
    expect(parseGmEnvelope({ v: 99, uid: null, state: playingGm() })).toBeNull()
    const store = new MemoryStore()
    saveLocalGm('uid-a', playingGm('draw'), store)
    const synced = await syncGmCampaign(null, 'uid-a', store)
    expect(synced?.stage).toBe('draw')
    expect(initialState(1).stage).toBe('hub')
  })
})

describe('syncGmCampaign with mocked Firestore', () => {
  const db = {} as Firestore

  beforeEach(() => {
    getDocMock.mockReset()
    setDocMock.mockReset()
  })

  it('keeps local progress when Firestore throws', async () => {
    const store = new MemoryStore()
    saveLocalGm('uid-a', playingGm('swiss'), store)
    getDocMock.mockRejectedValue(new Error('unavailable'))
    const synced = await syncGmCampaign(db, 'uid-a', store)
    expect(synced?.stage).toBe('swiss')
    expect(loadLocalGm('uid-a', store)?.stage).toBe('swiss')
  })

  it('adopts a newer cloud save and writes it locally', async () => {
    const store = new MemoryStore()
    saveLocalGm('uid-a', playingGm('draftTeam'), store)
    getDocMock.mockResolvedValue({
      exists: () => true,
      data: () => ({
        gmCampaign: makeGmEnvelope('uid-a', playingGm('knockout'), '2027-01-01T00:00:00.000Z'),
      }),
    })
    const synced = await syncGmCampaign(db, 'uid-a', store)
    expect(synced?.stage).toBe('knockout')
    expect(loadLocalGm('uid-a', store)?.stage).toBe('knockout')
  })

  it('pushes a newer local save to the cloud without wiping playerSim', async () => {
    const store = new MemoryStore()
    const local = makeGmEnvelope('uid-a', playingGm('bootcamp'), '2027-06-01T00:00:00.000Z')
    store.setItem(gmStorageKey('uid-a'), JSON.stringify(local))
    getDocMock.mockResolvedValue({
      exists: () => true,
      data: () => ({
        gmCampaign: makeGmEnvelope('uid-a', playingGm('draftTeam'), '2026-01-01T00:00:00.000Z'),
      }),
    })
    setDocMock.mockResolvedValue(undefined)
    const synced = await syncGmCampaign(db, 'uid-a', store)
    expect(synced?.stage).toBe('bootcamp')
    expect(setDocMock).toHaveBeenCalled()
    const written = setDocMock.mock.calls[0] as unknown as [unknown, { gmCampaign: { state: { stage: string } } }, { merge: boolean }]
    expect(written[1].gmCampaign.state.stage).toBe('bootcamp')
    expect(written[2]).toEqual({ merge: true })
  })
})
