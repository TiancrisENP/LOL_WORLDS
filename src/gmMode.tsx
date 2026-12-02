import { PhaseRail } from './phaseRail'
import {
  Bootcamp,
  CoachScreen,
  DraftPlayer,
  DraftTeam,
  DrawScreen,
  Ending,
  PatchScreen,
  SeriesScreen,
} from './screens'
import type { Action, GameState } from './engine'

export function GmMode({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  return (
    <>
      <PhaseRail stage={state.stage} />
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
    </>
  )
}
