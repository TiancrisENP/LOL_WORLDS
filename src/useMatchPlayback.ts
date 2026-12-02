import { useCallback, useEffect, useRef, useState } from 'react'
import {
  nextEvent,
  prevEvent,
  type MatchTape,
  type SpectatorEvent,
} from './matchTape'

export const MATCH_MS_PER_MINUTE = 800
export type MatchSpeed = 1 | 2 | 4

export interface PlaybackState {
  t: number
  playing: boolean
  speed: MatchSpeed
  followId: string | null
}

export function initialPlayback(): PlaybackState {
  return { t: 0, playing: true, speed: 1, followId: null }
}

export function advancePlayback(state: PlaybackState, dtMs: number, duration: number): PlaybackState {
  if (!state.playing) return state
  const next = state.t + (dtMs / MATCH_MS_PER_MINUTE) * state.speed
  if (next >= duration) return { ...state, t: duration, playing: false }
  if (next < 0) return { ...state, t: 0 }
  return { ...state, t: next }
}

export function seekPlayback(state: PlaybackState, t: number, duration: number): PlaybackState {
  const clamped = Math.min(duration, Math.max(0, t))
  return { ...state, t: clamped, playing: clamped < duration ? state.playing : false }
}

export function stepEvent(state: PlaybackState, tape: MatchTape, dir: 1 | -1): PlaybackState {
  const ev = dir === 1 ? nextEvent(tape.events, state.t) : prevEvent(tape.events, state.t)
  if (!ev) {
    if (dir === 1) return seekPlayback(state, tape.duration, tape.duration)
    return seekPlayback({ ...state, playing: false }, 0, tape.duration)
  }
  return seekPlayback(state, ev.t, tape.duration)
}

export function useMatchPlayback(tape: MatchTape) {
  const [state, setState] = useState<PlaybackState>(initialPlayback)
  const raf = useRef(0)
  const last = useRef(0)

  useEffect(() => {
    if (!state.playing) return
    last.current = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const loop = (now: number) => {
      const dt = now - last.current
      last.current = now
      setState((s) => advancePlayback(s, dt, tape.duration))
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [state.playing, tape.duration])

  const pause = useCallback(() => setState((s) => ({ ...s, playing: false })), [])
  const play = useCallback(() => {
    setState((s) => (s.t >= tape.duration ? { ...s, t: 0, playing: true } : { ...s, playing: true }))
  }, [tape.duration])
  const toggle = useCallback(() => {
    setState((s) => {
      if (s.playing) return { ...s, playing: false }
      if (s.t >= tape.duration) return { ...s, t: 0, playing: true }
      return { ...s, playing: true }
    })
  }, [tape.duration])
  const setSpeed = useCallback((speed: MatchSpeed) => setState((s) => ({ ...s, speed })), [])
  const seek = useCallback(
    (t: number) => setState((s) => seekPlayback(s, t, tape.duration)),
    [tape.duration],
  )
  const skipToEnd = useCallback(() => setState((s) => seekPlayback({ ...s, playing: false }, tape.duration, tape.duration)), [tape.duration])
  const next = useCallback(() => setState((s) => stepEvent(s, tape, 1)), [tape])
  const prev = useCallback(() => setState((s) => stepEvent(s, tape, -1)), [tape])
  const follow = useCallback((id: string | null) => setState((s) => ({ ...s, followId: s.followId === id ? null : id })), [])

  const done = state.t >= tape.duration - 0.001

  return {
    ...state,
    done,
    pause,
    play,
    toggle,
    setSpeed,
    seek,
    skipToEnd,
    next,
    prev,
    follow,
  }
}

export function tickerEvents(events: SpectatorEvent[], t: number): SpectatorEvent[] {
  return events.filter((e) => e.t <= t + 0.0001 && e.type !== 'move')
}
