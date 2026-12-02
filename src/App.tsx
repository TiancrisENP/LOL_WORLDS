import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AuthProvider, useAuth } from './auth'
import { Emblem } from './brand'
import {
  adoptUnownedLocalCareer,
  confirmStartNewCareer,
  loadLocalCareer,
  saveCloudPlayerSim,
  saveLocalCareer,
  shouldPersistCareer,
  syncPlayerSim,
} from './careerPersist'
import { initialCareer, reduceCareer, type CareerAction } from './careerSim'
import { initialState, reduce, stageLabel, type Action } from './engine'
import { getFirebase } from './firebase'
import {
  adoptUnownedLocalGm,
  confirmStartNewGm,
  loadLocalGm,
  saveCloudGmCampaign,
  saveLocalGm,
  shouldPersistGm,
  syncGmCampaign,
} from './gmPersist'
import { Hub } from './hub'
import type { Difficulty, Style } from './types'

type GmSetup = {
  name: string
  tag: string
  color: string
  identity: Style
  difficulty: Difficulty
}

const CareerMode = lazy(() => import('./careerScreens').then((m) => ({ default: m.CareerMode })))
const GmMode = lazy(() => import('./gmMode').then((m) => ({ default: m.GmMode })))

function ScreenFallback() {
  return (
    <p className="note" role="status">
      Cargando…
    </p>
  )
}

function AppShell() {
  const { user, ready } = useAuth()
  const [career, careerDispatch] = useReducer(reduceCareer, undefined, initialCareer)
  const [gm, gmDispatch] = useReducer(reduce, undefined, initialState)
  const [slotReady, setSlotReady] = useState(false)
  const inCareer = career.stage !== 'idle'
  const inGm = gm.stage !== 'hub' && !inCareer
  const stageRef = useRef(career.stage)
  const loadedUid = useRef<string | null | undefined>(undefined)
  const pendingOpen = useRef(false)
  const pendingNew = useRef(false)
  const pendingGm = useRef<GmSetup | 'continue' | null>(null)
  const uid = user?.uid ?? null
  const isAnonymous = Boolean(user?.isAnonymous)

  useEffect(() => {
    stageRef.current = career.stage
  }, [career.stage])

  useEffect(() => {
    if (!ready) {
      setSlotReady(false)
      return
    }
    let cancelled = false
    const sameSlot = loadedUid.current === uid && loadedUid.current !== undefined
    setSlotReady(false)
    void (async () => {
      const { db } = getFirebase()
      if (uid && isAnonymous) {
        adoptUnownedLocalCareer(uid)
        adoptUnownedLocalGm(uid)
      }
      await syncPlayerSim(db, uid)
      await syncGmCampaign(db, uid)
      if (cancelled) return
      loadedUid.current = uid
      setSlotReady(true)
      if (!sameSlot) {
        careerDispatch({ type: 'TO_HUB' })
        gmDispatch({ type: 'TO_HUB' })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [ready, uid, isAnonymous])

  useEffect(() => {
    if (!ready || !slotReady) return
    if (!shouldPersistCareer(career)) return
    saveLocalCareer(uid, career)
    if (!uid) return
    const { db } = getFirebase()
    if (!db) return
    const timer = window.setTimeout(() => {
      void saveCloudPlayerSim(db, uid, career)
    }, 500)
    return () => window.clearTimeout(timer)
  }, [career, uid, ready, slotReady])

  useEffect(() => {
    if (!ready || !slotReady) return
    if (!shouldPersistGm(gm)) return
    saveLocalGm(uid, gm)
    if (!uid) return
    const { db } = getFirebase()
    if (!db) return
    const timer = window.setTimeout(() => {
      void saveCloudGmCampaign(db, uid, gm)
    }, 500)
    return () => window.clearTimeout(timer)
  }, [gm, uid, ready, slotReady])

  const runCareer = useCallback(
    (action: CareerAction) => {
      if (action.type === 'BEGIN' && !confirmStartNewCareer(uid)) return
      if (action.type === 'TO_HUB' && slotReady && shouldPersistCareer(career)) saveLocalCareer(uid, career)
      careerDispatch(action)
    },
    [uid, career, slotReady],
  )

  const runGm = useCallback(
    (action: Action) => {
      if (action.type === 'TO_HUB' && slotReady && shouldPersistGm(gm)) saveLocalGm(uid, gm)
      gmDispatch(action)
    },
    [uid, gm, slotReady],
  )

  const parkGm = useCallback(() => {
    runGm({ type: 'TO_HUB' })
  }, [runGm])

  const openCareer = useCallback(() => {
    if (!ready || !slotReady) {
      pendingOpen.current = true
      pendingNew.current = false
      pendingGm.current = null
      return
    }
    pendingOpen.current = false
    parkGm()
    const saved = loadLocalCareer(uid) ?? (isAnonymous ? loadLocalCareer(null) : null)
    if (saved && shouldPersistCareer(saved)) {
      careerDispatch({ type: 'RESUME', state: saved })
      return
    }
    runCareer({ type: 'BEGIN' })
  }, [uid, isAnonymous, runCareer, ready, slotReady, parkGm])

  const startNewCareer = useCallback(() => {
    if (!ready || !slotReady) {
      pendingNew.current = true
      pendingOpen.current = false
      pendingGm.current = null
      return
    }
    pendingNew.current = false
    parkGm()
    runCareer({ type: 'BEGIN' })
  }, [ready, slotReady, runCareer, parkGm])

  const continueGm = useCallback(() => {
    if (!ready || !slotReady) {
      pendingGm.current = 'continue'
      pendingOpen.current = false
      pendingNew.current = false
      return
    }
    pendingGm.current = null
    runCareer({ type: 'TO_HUB' })
    const saved = loadLocalGm(uid) ?? (isAnonymous ? loadLocalGm(null) : null)
    if (saved && shouldPersistGm(saved)) gmDispatch({ type: 'RESUME', state: saved })
  }, [ready, slotReady, uid, isAnonymous, runCareer])

  const startGm = useCallback(
    (setup: GmSetup) => {
      if (!ready || !slotReady) {
        pendingGm.current = setup
        pendingOpen.current = false
        pendingNew.current = false
        return
      }
      pendingGm.current = null
      if (!confirmStartNewGm(uid)) return
      runCareer({ type: 'TO_HUB' })
      gmDispatch({
        type: 'NEW_RUN',
        name: setup.name,
        tag: setup.tag,
        color: setup.color,
        identity: setup.identity,
        difficulty: setup.difficulty,
      })
    },
    [ready, slotReady, uid, runCareer],
  )

  useEffect(() => {
    if (!ready || !slotReady) return
    if (pendingNew.current) startNewCareer()
    else if (pendingOpen.current) openCareer()
    else if (pendingGm.current === 'continue') continueGm()
    else if (pendingGm.current) startGm(pendingGm.current)
  }, [ready, slotReady, openCareer, startNewCareer, continueGm, startGm])

  const savedCareer = slotReady ? (loadLocalCareer(uid) ?? (isAnonymous ? loadLocalCareer(null) : null)) : null
  const savedGm = slotReady ? (loadLocalGm(uid) ?? (isAnonymous ? loadLocalGm(null) : null)) : null
  const careerSave = shouldPersistCareer(savedCareer)
  const campaignSave = shouldPersistGm(savedGm)
  const campaignStage = savedGm ? stageLabel(savedGm.stage) : undefined

  return (
    <>
      <div className="app-bg" aria-hidden>
        <div className="app-bg-veil" />
      </div>
      <div className="shell">
        <header className="brand">
          <div className="brand-mark">
            <Emblem size={48} />
            <div>
              <div className="brand-title">
                LOL <span>WORLDS</span>
              </div>
              <div className="brand-sub">{inCareer ? 'Simulador de carrera' : 'Mayhem DLE'}</div>
            </div>
          </div>
          {inCareer || inGm ? (
            <button
              className="btn ghost"
              onClick={() => {
                if (inCareer) runCareer({ type: 'TO_HUB' })
                else runGm({ type: 'TO_HUB' })
              }}
            >
              Abandonar
            </button>
          ) : null}
        </header>

        {inCareer ? (
          <Suspense fallback={<ScreenFallback />}>
            <CareerMode state={career} dispatch={runCareer} />
          </Suspense>
        ) : null}

        {inGm ? (
          <Suspense fallback={<ScreenFallback />}>
            <GmMode state={gm} dispatch={runGm} />
          </Suspense>
        ) : null}

        {!inCareer && !inGm ? (
          <Hub
            onCareer={openCareer}
            onNewCareer={startNewCareer}
            careerSave={careerSave}
            campaignSave={campaignSave}
            campaignStage={campaignStage}
            onContinueCampaign={continueGm}
            onStart={startGm}
          />
        ) : null}

        <footer className="hint">
          Proyecto fan, independiente de Riot Games y de LoLdle. Worlds es de ellos; el mayhem es tuyo.
        </footer>
      </div>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
