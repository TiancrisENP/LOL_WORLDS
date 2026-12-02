import { useCallback, useReducer } from 'react'
import { initialState, reduce, type Action } from './engine'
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
import type { Difficulty, Style } from './types'

export type GmSetup = {
  name: string
  tag: string
  color: string
  identity: Style
  difficulty: Difficulty
}

export function GmMode({ setup, onHub }: { setup: GmSetup; onHub: () => void }) {
  const [state, dispatch] = useReducer(reduce, setup, (club) =>
    reduce(initialState(), {
      type: 'NEW_RUN',
      name: club.name,
      tag: club.tag,
      color: club.color,
      identity: club.identity,
      difficulty: club.difficulty,
    }),
  )

  const run = useCallback(
    (action: Action) => {
      if (action.type === 'TO_HUB') {
        onHub()
        return
      }
      dispatch(action)
    },
    [onHub],
  )

  return (
    <>
      <PhaseRail stage={state.stage} />
      {state.stage === 'draftTeam' ? <DraftTeam state={state} dispatch={run} /> : null}
      {state.stage === 'draftPlayer' ? <DraftPlayer state={state} dispatch={run} /> : null}
      {state.stage === 'coach' ? <CoachScreen state={state} dispatch={run} /> : null}
      {state.stage === 'bootcamp' ? <Bootcamp state={state} dispatch={run} /> : null}
      {state.stage === 'patch' ? <PatchScreen state={state} dispatch={run} /> : null}
      {state.stage === 'draw' ? <DrawScreen state={state} dispatch={run} /> : null}
      {state.stage === 'playin' || state.stage === 'swiss' || state.stage === 'knockout' ? (
        <SeriesScreen state={state} dispatch={run} />
      ) : null}
      {state.stage === 'champion' || state.stage === 'eliminated' ? (
        <Ending state={state} dispatch={run} />
      ) : null}
    </>
  )
}
