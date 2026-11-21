import { useEffect, useReducer } from 'react'
import { AuthProvider } from './auth'
import { ALL_PLAYER_NAMES, ALL_TEAM_REFS } from './data'
import { initialState, reduce } from './engine'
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

export default function App() {
  const [state, dispatch] = useReducer(reduce, undefined, initialState)

  useEffect(() => {
    void prefetchTeamLogos(ALL_TEAM_REFS)
    void prefetchPlayerImages(ALL_PLAYER_NAMES)
  }, [])

  return (
    <AuthProvider>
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
              <div className="brand-sub">Build the impossible roster</div>
            </div>
          </div>
          {state.stage !== 'hub' ? (
            <button className="btn ghost" onClick={() => dispatch({ type: 'TO_HUB' })}>
              Abandonar
            </button>
          ) : null}
        </header>
        <PhaseRail stage={state.stage} />

        {state.stage === 'hub' ? (
          <Hub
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
    </AuthProvider>
  )
}
