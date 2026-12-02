import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore/lite'
import { noteCloudFailure } from './cloudError'
import { hydrateGameState, isGameStage, type GameState } from './engine'
import type { KeyValueStore } from './careerPersist'

export const GM_CAMPAIGN_VERSION = 1
export const GM_CAMPAIGN_KEY_PREFIX = 'mayhem-dle-gm'

export type GmSaveEnvelope = {
  v: number
  uid: string | null
  updatedAt: string
  state: GameState
}

function browserStore(): KeyValueStore | null {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function gmStorageKey(uid: string | null | undefined) {
  return uid ? `${GM_CAMPAIGN_KEY_PREFIX}:${uid}` : `${GM_CAMPAIGN_KEY_PREFIX}:local`
}

export function shouldPersistGm(state: GameState | null | undefined) {
  return Boolean(state && isGameStage(state.stage) && state.stage !== 'hub')
}

export function hydrateGmState(input: GameState): GameState {
  return hydrateGameState(input)
}

function isGmState(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false
  return isGameStage((value as GameState).stage)
}

export function parseGmEnvelope(raw: unknown): GmSaveEnvelope | null {
  if (raw == null) return null
  let value: unknown = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw) as unknown
    } catch {
      return null
    }
  }
  if (!value || typeof value !== 'object') return null
  const rec = value as Partial<GmSaveEnvelope> & { state?: unknown }
  if (rec.v != null && (typeof rec.v !== 'number' || rec.v > GM_CAMPAIGN_VERSION)) return null
  if (!isGmState(rec.state)) return null
  const uid = rec.uid === undefined ? null : rec.uid
  if (uid !== null && typeof uid !== 'string') return null
  const state = hydrateGmState(rec.state)
  if (!isGameStage(state.stage)) return null
  return {
    v: GM_CAMPAIGN_VERSION,
    uid,
    updatedAt: typeof rec.updatedAt === 'string' && rec.updatedAt ? rec.updatedAt : new Date(0).toISOString(),
    state,
  }
}

export function makeGmEnvelope(uid: string | null, state: GameState, updatedAt = new Date().toISOString()): GmSaveEnvelope {
  return {
    v: GM_CAMPAIGN_VERSION,
    uid,
    updatedAt,
    state: hydrateGmState(state),
  }
}

export function gmEnvelopeBelongsTo(envelope: GmSaveEnvelope, uid: string | null) {
  if (envelope.uid == null) return uid == null
  return envelope.uid === uid
}

export function pickNewerGm(local: GmSaveEnvelope | null, cloud: GmSaveEnvelope | null, uid: string | null) {
  const a = local && gmEnvelopeBelongsTo(local, uid) && shouldPersistGm(local.state) ? local : null
  const b = cloud && gmEnvelopeBelongsTo(cloud, uid) && shouldPersistGm(cloud.state) ? cloud : null
  if (!a) return b
  if (!b) return a
  return a.updatedAt >= b.updatedAt ? a : b
}

export function loadLocalGmEnvelope(uid: string | null, store: KeyValueStore | null = browserStore()) {
  if (!store) return null
  try {
    const raw = store.getItem(gmStorageKey(uid))
    const parsed = parseGmEnvelope(raw)
    if (!parsed) return null
    if (!gmEnvelopeBelongsTo(parsed, uid)) return null
    return parsed
  } catch {
    return null
  }
}

export function loadLocalGm(uid: string | null, store: KeyValueStore | null = browserStore()) {
  const env = loadLocalGmEnvelope(uid, store)
  return env && shouldPersistGm(env.state) ? env.state : null
}

export function saveLocalGm(uid: string | null, state: GameState, store: KeyValueStore | null = browserStore()) {
  if (!shouldPersistGm(state) || !store) return false
  try {
    const envelope = makeGmEnvelope(uid, state)
    store.setItem(gmStorageKey(uid), JSON.stringify(envelope))
    return true
  } catch {
    return false
  }
}

export function adoptUnownedLocalGm(uid: string, store: KeyValueStore | null = browserStore()) {
  if (!uid || !store) return false
  const owned = loadLocalGm(uid, store)
  if (owned) return false
  const unowned = loadLocalGmEnvelope(null, store)
  if (!unowned || unowned.uid != null || !shouldPersistGm(unowned.state)) return false
  return saveLocalGm(uid, unowned.state, store)
}

export function hasReplaceableGm(uid: string | null, store: KeyValueStore | null = browserStore()) {
  return loadLocalGm(uid, store) != null
}

export function confirmStartNewGm(
  uid: string | null,
  ask: (message: string) => boolean = (message) => window.confirm(message),
  store: KeyValueStore | null = browserStore(),
) {
  if (!hasReplaceableGm(uid, store)) return true
  return ask('Hay una campaña de Worlds guardada. ¿Empezar otra y reemplazarla?')
}

export async function loadCloudGmCampaign(db: Firestore, uid: string) {
  try {
    const snap = await getDoc(doc(db, 'users', uid))
    if (!snap.exists()) return null
    const parsed = parseGmEnvelope((snap.data() as { gmCampaign?: unknown }).gmCampaign)
    if (!parsed || !gmEnvelopeBelongsTo(parsed, uid)) return null
    return parsed
  } catch (e) {
    noteCloudFailure(e)
    return null
  }
}

export async function saveCloudGmCampaign(db: Firestore, uid: string, state: GameState) {
  if (!shouldPersistGm(state) || !uid) return false
  try {
    const envelope = makeGmEnvelope(uid, state)
    await setDoc(doc(db, 'users', uid), { gmCampaign: envelope }, { merge: true })
    return true
  } catch (e) {
    noteCloudFailure(e)
    return false
  }
}

export async function syncGmCampaign(db: Firestore | null, uid: string | null, store: KeyValueStore | null = browserStore()) {
  const local = loadLocalGmEnvelope(uid, store)
  if (!db || !uid) return local && shouldPersistGm(local.state) ? local.state : null
  let cloud: GmSaveEnvelope | null = null
  try {
    cloud = await loadCloudGmCampaign(db, uid)
  } catch (e) {
    noteCloudFailure(e)
    cloud = null
  }
  const picked = pickNewerGm(local, cloud, uid)
  if (!picked) return null
  if (!local || picked.updatedAt !== local.updatedAt) saveLocalGm(uid, picked.state, store)
  if (!cloud || picked.updatedAt !== cloud.updatedAt) {
    try {
      await saveCloudGmCampaign(db, uid, picked.state)
    } catch {
      /* offline or rules */
    }
  }
  return picked.state
}
