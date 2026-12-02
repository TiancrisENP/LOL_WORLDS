import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AuthProvider, useAuth } from './auth'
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
import { getFirebase } from './firebase'
import { Hub } from './hub'
import { PhaseRail } from './phaseRail'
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

function compactMq() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia('(max-width: 800px)')
}

function useCompactBg() {
  const [compact, setCompact] = useState(() => compactMq()?.matches ?? false)
  useEffect(() => {
    const mq = compactMq()
    if (!mq) return
    const onChange = () => setCompact(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return compact
}

function AppShell() {
  const { user, ready } = useAuth()
  const [career, careerDispatch] = useReducer(reduceCareer, undefined, initialCareer)
  const [gmSetup, setGmSetup] = useState<GmSetup | null>(null)
  const [slotReady, setSlotReady] = useState(false)
  const compactBg = useCompactBg()
  const inCareer = career.stage !== 'idle'
  const inGm = Boolean(gmSetup) && !inCareer
  const stageRef = useRef(career.stage)
  const loadedUid = useRef<string | null | undefined>(undefined)
  const pendingOpen = useRef(false)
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
      if (uid && isAnonymous) adoptUnownedLocalCareer(uid)
      const synced = await syncPlayerSim(db, uid)
      if (cancelled) return
      loadedUid.current = uid
      setSlotReady(true)
      if (synced && shouldPersistCareer(synced)) {
        if (!sameSlot || stageRef.current === 'idle') careerDispatch({ type: 'RESUME', state: synced })
        return
      }
      if (!sameSlot) careerDispatch({ type: 'TO_HUB' })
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

  const runCareer = useCallback(
    (action: CareerAction) => {
      if (action.type === 'BEGIN' && !confirmStartNewCareer(uid)) return
      if (action.type === 'TO_HUB' && slotReady && shouldPersistCareer(career)) saveLocalCareer(uid, career)
      careerDispatch(action)
    },
    [uid, career, slotReady],
  )

  const openCareer = useCallback(() => {
    if (!ready || !slotReady) {
      pendingOpen.current = true
      return
    }
    pendingOpen.current = false
    setGmSetup(null)
    const saved = loadLocalCareer(uid) ?? (isAnonymous ? loadLocalCareer(null) : null)
    if (saved && shouldPersistCareer(saved)) {
      careerDispatch({ type: 'RESUME', state: saved })
      return
    }
    runCareer({ type: 'BEGIN' })
  }, [uid, isAnonymous, runCareer, ready, slotReady])

  useEffect(() => {
    if (ready && slotReady && pendingOpen.current) openCareer()
  }, [ready, slotReady, openCareer])

  const closeGm = useCallback(() => setGmSetup(null), [])

  return (
    <>
      <div className="app-bg" aria-hidden>
        <img className="app-bg-layer app-bg-champ" src="/bg-champ.png" alt="" decoding="async" fetchPriority="high" />
        {compactBg ? null : (
          <img className="app-bg-layer app-bg-lift" src="/bg-lift.jpg" alt="" decoding="async" />
        )}
        {compactBg ? null : <img className="app-bg-layer app-bg-t1" src="/bg-t1.png" alt="" decoding="async" />}
        <img className="app-bg-layer app-bg-cup" src="/bg-cup.jpg" alt="" decoding="async" />
        <div className="app-bg-veil" />
      </div>
      <div className="shell">
        <header className="brand">
          <div className="brand-mark">
            <img className="brand-logo" src="/logo.jpg" alt="Mayhem DLE" width={52} height={52} decoding="async" />
            <div>
              <div className="brand-title">
                MAYHEM <span>DLE</span>
              </div>
              <div className="brand-sub">{inCareer ? 'Simulador de carrera' : 'Build the impossible roster'}</div>
            </div>
          </div>
          {inCareer || inGm ? (
            <button
              className="btn ghost"
              onClick={() => {
                if (inCareer) runCareer({ type: 'TO_HUB' })
                else closeGm()
              }}
            >
              Abandonar
            </button>
          ) : null}
        </header>
        {inCareer || inGm ? null : <PhaseRail stage="hub" />}

        {inCareer ? (
          <Suspense fallback={<ScreenFallback />}>
            <CareerMode state={career} dispatch={runCareer} />
          </Suspense>
        ) : null}

        {inGm && gmSetup ? (
          <Suspense fallback={<ScreenFallback />}>
            <GmMode setup={gmSetup} onHub={closeGm} />
          </Suspense>
        ) : null}

        {!inCareer && !inGm ? (
          <Hub
            onCareer={openCareer}
            onStart={(v) => {
              setGmSetup(v)
            }}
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
