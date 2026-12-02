import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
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
import { CareerMode } from './careerScreens'
import { initialCareer, reduceCareer, type CareerAction } from './careerSim'
import { ALL_PLAYER_NAMES, ALL_TEAM_REFS } from './data'
import { initialState, reduce } from './engine'
import { getFirebase } from './firebase'
import {
  Bootcamp,
  CoachScreen,
  DraftPlayer,
  DraftTeam,
  DrawScreen,
  Ending,
  Hub,
  PatchScreen,
  SeriesScreen,
} from './screens'
import { PhaseRail } from './ui'
import { prefetchPlayerImages, prefetchTeamLogos } from './wiki'

function AppShell() {
  const { user, ready } = useAuth()
  const [state, dispatch] = useReducer(reduce, undefined, initialState)
  const [career, careerDispatch] = useReducer(reduceCareer, undefined, initialCareer)
  const [slotReady, setSlotReady] = useState(false)
  const inCareer = career.stage !== 'idle'
  const stageRef = useRef(career.stage)
  const loadedUid = useRef<string | null | undefined>(undefined)
  const pendingOpen = useRef(false)
  const uid = user?.uid ?? null
  const isAnonymous = Boolean(user?.isAnonymous)

  useEffect(() => {
    void prefetchTeamLogos(ALL_TEAM_REFS)
    void prefetchPlayerImages(ALL_PLAYER_NAMES)
  }, [])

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

  return (
    <>
      <div className="app-bg" aria-hidden>
        <img className="app-bg-layer app-bg-champ" src="/bg-champ.png" alt="" />
        <img className="app-bg-layer app-bg-lift" src="/bg-lift.jpg" alt="" />
        <img className="app-bg-layer app-bg-t1" src="/bg-t1.png" alt="" />
        <img className="app-bg-layer app-bg-cup" src="/bg-cup.jpg" alt="" />
        <div className="app-bg-veil" />
      </div>
      <div className="shell">
        <header className="brand">
          <div className="brand-mark">
            <img className="brand-logo" src="/logo.jpg" alt="Mayhem DLE" />
            <div>
              <div className="brand-title">
                MAYHEM <span>DLE</span>
              </div>
              <div className="brand-sub">{inCareer ? 'Simulador de carrera' : 'Build the impossible roster'}</div>
            </div>
          </div>
          {state.stage !== 'hub' || inCareer ? (
            <button
              className="btn ghost"
              onClick={() => {
                if (inCareer) runCareer({ type: 'TO_HUB' })
                else dispatch({ type: 'TO_HUB' })
              }}
            >
              Abandonar
            </button>
          ) : null}
        </header>
        {inCareer ? null : <PhaseRail stage={state.stage} />}

        {inCareer ? <CareerMode state={career} dispatch={runCareer} /> : null}

        {!inCareer && state.stage === 'hub' ? (
          <Hub
            onCareer={openCareer}
            onStart={(v) =>
              dispatch({
                type: 'NEW_RUN',
                name: v.name,
                tag: v.tag,
                color: v.color,
                identity: v.identity,
                difficulty: v.difficulty,
              })
            }
          />
        ) : null}
        {state.stage === 'draftTeam' ? <DraftTeam state={state} dispatch={dispatch} /> : null}
        {state.stage === 'draftPlayer' ? <DraftPlayer state={state} dispatch={dispatch} /> : null}
        {state.stage === 'coach' ? <CoachScreen state={state} dispatch={dispatch} /> : null}
        {state.stage === 'bootcamp' ? <Bootcamp state={state} dispatch={dispatch} /> : null}
        {state.stage === 'patch' ? <PatchScreen state={state} dispatch={dispatch} /> : null}
        {state.stage === 'draw' ? <DrawScreen state={state} dispatch={dispatch} /> : null}
        {state.stage === 'playin' || state.stage === 'swiss' || state.stage === 'knockout' ? (
          <SeriesScreen state={state} dispatch={dispatch} />
        ) : null}
        {state.stage === 'champion' || state.stage === 'eliminated' ? (
          <Ending state={state} dispatch={dispatch} />
        ) : null}

        <footer className="hint">Proyecto fan, independiente de Riot Games y de LoLdle. Worlds es de ellos; el mayhem es tuyo.</footer>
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
