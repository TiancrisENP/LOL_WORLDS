import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore/lite'
import { noteCloudFailure } from './cloudError'
import { hydrateCareer, initialCareer, type CareerStage, type CareerState } from './careerSim'

export const CAREER_SIM_VERSION = 1
export const CAREER_SIM_KEY_PREFIX = 'mayhem-dle-sim'

export type CareerSaveEnvelope = {
  v: number
  uid: string | null
  updatedAt: string
  state: CareerState
}

export type KeyValueStore = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const STAGES: ReadonlySet<CareerStage> = new Set([
  'idle',
  'create',
  'legends',
  'offer',
  'season',
  'spring',
  'msi',
  'summer',
  'worlds',
  'decision',
  'retired',
])

function browserStore(): KeyValueStore | null {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function careerStorageKey(uid: string | null | undefined) {
  return uid ? `${CAREER_SIM_KEY_PREFIX}:${uid}` : `${CAREER_SIM_KEY_PREFIX}:local`
}

export function shouldPersistCareer(state: CareerState | null | undefined) {
  return Boolean(state && state.stage && state.stage !== 'idle')
}

export function hydrateCareerState(input: CareerState): CareerState {
  const state = structuredClone(input)
  hydrateCareer(state)
  return state
}

function isCareerState(value: unknown): value is CareerState {
  if (!value || typeof value !== 'object') return false
  const stage = (value as CareerState).stage
  return typeof stage === 'string' && STAGES.has(stage as CareerStage)
}

export function parseCareerEnvelope(raw: unknown): CareerSaveEnvelope | null {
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
  const rec = value as Partial<CareerSaveEnvelope> & { state?: unknown }
  if (rec.v != null && (typeof rec.v !== 'number' || rec.v > CAREER_SIM_VERSION)) return null
  if (!isCareerState(rec.state)) return null
  const uid = rec.uid === undefined ? null : rec.uid
  if (uid !== null && typeof uid !== 'string') return null
  const state = hydrateCareerState(rec.state)
  if (!STAGES.has(state.stage)) return null
  return {
    v: CAREER_SIM_VERSION,
    uid,
    updatedAt: typeof rec.updatedAt === 'string' && rec.updatedAt ? rec.updatedAt : new Date(0).toISOString(),
    state,
  }
}

export function makeCareerEnvelope(uid: string | null, state: CareerState, updatedAt = new Date().toISOString()): CareerSaveEnvelope {
  return {
    v: CAREER_SIM_VERSION,
    uid,
    updatedAt,
    state: hydrateCareerState(state),
  }
}

export function envelopeBelongsTo(envelope: CareerSaveEnvelope, uid: string | null) {
  if (envelope.uid == null) return uid == null
  return envelope.uid === uid
}

export function pickNewerCareer(local: CareerSaveEnvelope | null, cloud: CareerSaveEnvelope | null, uid: string | null) {
  const a = local && envelopeBelongsTo(local, uid) && shouldPersistCareer(local.state) ? local : null
  const b = cloud && envelopeBelongsTo(cloud, uid) && shouldPersistCareer(cloud.state) ? cloud : null
  if (!a) return b
  if (!b) return a
  return a.updatedAt >= b.updatedAt ? a : b
}

export function loadLocalCareerEnvelope(uid: string | null, store: KeyValueStore | null = browserStore()) {
  if (!store) return null
  try {
    const raw = store.getItem(careerStorageKey(uid))
    const parsed = parseCareerEnvelope(raw)
    if (!parsed) return null
    if (!envelopeBelongsTo(parsed, uid)) return null
    return parsed
  } catch {
    return null
  }
}

export function loadLocalCareer(uid: string | null, store: KeyValueStore | null = browserStore()) {
  const env = loadLocalCareerEnvelope(uid, store)
  return env && shouldPersistCareer(env.state) ? env.state : null
}

export function saveLocalCareer(uid: string | null, state: CareerState, store: KeyValueStore | null = browserStore()) {
  if (!shouldPersistCareer(state) || !store) return false
  try {
    const envelope = makeCareerEnvelope(uid, state)
    store.setItem(careerStorageKey(uid), JSON.stringify(envelope))
    return true
  } catch {
    return false
  }
}

export function adoptUnownedLocalCareer(uid: string, store: KeyValueStore | null = browserStore()) {
  if (!uid || !store) return false
  const owned = loadLocalCareer(uid, store)
  if (owned) return false
  const unowned = loadLocalCareerEnvelope(null, store)
  if (!unowned || unowned.uid != null || !shouldPersistCareer(unowned.state)) return false
  return saveLocalCareer(uid, unowned.state, store)
}

export function hasReplaceableCareer(uid: string | null, store: KeyValueStore | null = browserStore()) {
  return loadLocalCareer(uid, store) != null
}

export function confirmStartNewCareer(
  uid: string | null,
  ask: (message: string) => boolean = (message) => window.confirm(message),
  store: KeyValueStore | null = browserStore(),
) {
  if (!hasReplaceableCareer(uid, store)) return true
  return ask('Hay una carrera guardada. ¿Empezar otra y reemplazarla?')
}

export async function loadCloudPlayerSim(db: Firestore, uid: string) {
  try {
    const snap = await getDoc(doc(db, 'users', uid))
    if (!snap.exists()) return null
    const parsed = parseCareerEnvelope((snap.data() as { playerSim?: unknown }).playerSim)
    if (!parsed || !envelopeBelongsTo(parsed, uid)) return null
    return parsed
  } catch (e) {
    noteCloudFailure(e)
    return null
  }
}

export async function saveCloudPlayerSim(db: Firestore, uid: string, state: CareerState) {
  if (!shouldPersistCareer(state) || !uid) return false
  try {
    const envelope = makeCareerEnvelope(uid, state)
    await setDoc(doc(db, 'users', uid), { playerSim: envelope }, { merge: true })
    return true
  } catch (e) {
    noteCloudFailure(e)
    return false
  }
}

export async function syncPlayerSim(db: Firestore | null, uid: string | null, store: KeyValueStore | null = browserStore()) {
  const local = loadLocalCareerEnvelope(uid, store)
  if (!db || !uid) return local && shouldPersistCareer(local.state) ? local.state : null
  let cloud: CareerSaveEnvelope | null = null
  try {
    cloud = await loadCloudPlayerSim(db, uid)
  } catch (e) {
    noteCloudFailure(e)
    cloud = null
  }
  const picked = pickNewerCareer(local, cloud, uid)
  if (!picked) return null
  if (!local || picked.updatedAt !== local.updatedAt) saveLocalCareer(uid, picked.state, store)
  if (!cloud || picked.updatedAt !== cloud.updatedAt) {
    try {
      await saveCloudPlayerSim(db, uid, picked.state)
    } catch {
      /* offline or rules */
    }
  }
  return picked.state
}

export function bootCareerState(uid: string | null, store: KeyValueStore | null = browserStore()) {
  return loadLocalCareer(uid, store) ?? initialCareer()
}
