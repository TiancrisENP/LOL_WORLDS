import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  activeCinematic,
  buildMatchTape,
  buildPoseTracks,
  destroyedLandmarks,
  eventsUntil,
  killScoreAt,
  poseTrail,
  sampleMotion,
  type PoseActor,
  type SpectatorEvent,
} from './matchTape'
import { LANDMARKS, RIFT_ROLES } from './riftGeo'
import type { Player, Role } from './types'
import { prefersReducedMotion, RiftMap } from './ui'
import { tickerEvents, useMatchPlayback, type MatchSpeed } from './useMatchPlayback'

function clockLabel(t: number) {
  const m = Math.max(0, Math.floor(t))
  const s = Math.min(59, Math.floor((t - m) * 60))
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function rosterActors(
  blue: Partial<Record<Role, Player | null | undefined>>,
  red: Partial<Record<Role, Player | null | undefined>>,
): PoseActor[] {
  const actors: PoseActor[] = []
  for (const role of RIFT_ROLES) {
    const b = blue[role]
    if (b) actors.push({ id: b.id, role, side: 'blue' })
    const r = red[role]
    if (r) actors.push({ id: r.id, role, side: 'red' })
  }
  return actors
}

function toastLabel(ev: SpectatorEvent) {
  if (ev.type === 'firstBlood') return 'First Blood'
  if (ev.type === 'ace') return 'Ace'
  if (ev.type === 'nexus') return ev.team === 'player' ? 'Victoria' : 'Derrota'
  if (ev.type === 'fight') return 'Team fight'
  if (ev.objective === 'dragon') return 'Dragón'
  if (ev.objective === 'baron') return 'Barón'
  if (ev.objective === 'herald') return 'Heraldo'
  if (ev.objective === 'tower') return 'Torre'
  if (ev.objective === 'inhib') return 'Inhibidor'
  if (ev.type === 'kill') return 'Kill'
  return ev.caption ?? ''
}

export function MatchSpectator({
  result,
  blue,
  red,
  leftName,
  rightName,
  potg,
  onDone,
  cta,
  recap,
}: {
  result: import('./types').GameResult
  blue: Partial<Record<Role, Player | null | undefined>>
  red: Partial<Record<Role, Player | null | undefined>>
  leftName: string
  rightName: string
  potg: string
  onDone: () => void
  cta: string
  recap?: ReactNode
}) {
  const tape = useMemo(() => buildMatchTape(result), [result])
  const pb = useMatchPlayback(tape)
  const tickRef = useRef<HTMLDivElement>(null)
  const snap = prefersReducedMotion()
  const actors = useMemo(() => rosterActors(blue, red), [blue, red])
  const tracks = useMemo(
    () => buildPoseTracks(tape.events, tape.duration, actors),
    [tape.events, tape.duration, actors],
  )
  const positions = useMemo(() => {
    const out: Record<string, { x: number; y: number; motion?: string; eventId?: string }> = {}
    for (const actor of actors) {
      const pose = sampleMotion(tracks[actor.id], pb.t, snap)
      out[actor.id] = { x: pose.x, y: pose.y, motion: pose.movementType, eventId: pose.eventId }
    }
    return out
  }, [actors, tracks, pb.t, snap])
  const trail = useMemo(() => {
    if (!pb.followId) return []
    return poseTrail(tracks[pb.followId], pb.t, snap)
  }, [pb.followId, tracks, pb.t, snap])
  const shown = tickerEvents(tape.events, pb.t)
  useEffect(() => {
    const box = tickRef.current
    if (box) box.scrollTop = box.scrollHeight
  }, [shown.length])
  const score = killScoreAt(tape.events, pb.t)
  const cue = activeCinematic(tape.events, pb.t)
  const down = destroyedLandmarks(tape.events, pb.t)
  const taken = (id: string) => down.has(`${id}:taken`)
  const fight = cue?.type === 'fight' || cue?.type === 'ace' ? cue : eventsUntil(tape.events, pb.t).filter((e) => e.type === 'fight' && pb.t - e.t < 1.6).at(-1)
  const killLine =
    cue && (cue.type === 'kill' || cue.type === 'firstBlood') && cue.playerId && cue.targetPlayerId
      ? { from: positions[cue.playerId], to: positions[cue.targetPlayerId] }
      : null

  return (
    <div className="sim-desk spec-desk">
      <div className="rift-wrap match spec-rift">
        <RiftMap
          blue={blue}
          red={red}
          size="lg"
          live
          positions={positions}
          followId={pb.followId ?? undefined}
          onPick={(p) => pb.follow(p.id)}
        >
          <svg className="rift-tactics" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {LANDMARKS.filter((l) => l.id !== 'herald').map((l) => {
              const dead = down.has(l.id)
              const got = taken(l.id)
              const hot = cue?.landmarkId === l.id
              const cls = `lm lm-${l.kind}${l.side ? ` lm-${l.side}` : ''}${dead ? ' down' : ''}${got ? ' taken' : ''}${hot ? ' hot' : ''}`
              if (l.kind === 'dragon' || l.kind === 'baron') {
                return <ellipse key={l.id} className={cls} cx={l.x} cy={l.y} rx="4.2" ry="3.2" />
              }
              const r = l.kind === 'nexus' ? 2.4 : l.kind === 'inhib' ? 1.5 : 1.15
              return <circle key={l.id} className={cls} cx={l.x} cy={l.y} r={r} />
            })}
            {trail.length > 1 ? (
              <polyline
                className="lm-trail"
                points={trail.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')}
              />
            ) : null}
            {fight ? <circle key={`fight-${fight.id}`} className="lm-fight" cx={fight.to.x} cy={fight.to.y} r="9" /> : null}
            {killLine?.from && killLine.to ? (
              <line
                key={cue?.id ?? 'shot'}
                className={`lm-shot ${cue?.team === 'player' ? 'good' : 'bad'}`}
                x1={killLine.from.x}
                y1={killLine.from.y}
                x2={killLine.to.x}
                y2={killLine.to.y}
              />
            ) : null}
          </svg>
          {cue ? (
            <div
              key={cue.id}
              className={`rift-toast ${cue.team} ${cue.type}`}
              style={{ left: `${cue.to.x}%`, top: `${Math.max(8, cue.to.y - 8)}%` }}
              role="status"
            >
              {toastLabel(cue)}
            </div>
          ) : null}
        </RiftMap>
        <div className="rift-legend">
          <span className="blue">{leftName} · azul</span>
          <span className="red">{rightName} · rojo</span>
        </div>
      </div>

      <div className="sim-tape live-tape match-spec">
        <div className="spec-score">
          <span className="spec-tag">{leftName}</span>
          <strong className="spec-kills">
            {score.player} – {score.enemy}
          </strong>
          <span className="spec-tag right">{rightName}</span>
          <span className="spec-clock" aria-live="polite">
            {clockLabel(pb.t)} / {clockLabel(tape.duration)}
          </span>
        </div>
        <div className="kicker">Simulación</div>
        <div className="ticker spec-ticker" ref={tickRef}>
          {shown.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`event ${e.tone ?? 'neutral'} ${Math.abs(e.t - pb.t) < 0.35 ? 'now' : ''}`}
              onClick={() => pb.seek(e.t)}
            >
              <div className="m">{clockLabel(e.t)}</div>
              <div>{e.caption ?? toastLabel(e)}</div>
            </button>
          ))}
        </div>

        <div className="spec-controls" role="group" aria-label="Reproducción">
          <button className="btn ghost" type="button" onClick={pb.prev} aria-label="Evento anterior">
            Anterior
          </button>
          <button className="btn solid" type="button" onClick={pb.toggle}>
            {pb.playing ? 'Pausa' : pb.done ? 'Replay' : 'Play'}
          </button>
          <button className="btn ghost" type="button" onClick={pb.next} aria-label="Siguiente evento">
            Siguiente
          </button>
          {([1, 2, 4] as MatchSpeed[]).map((sp) => (
            <button
              key={sp}
              type="button"
              className={`chip ${pb.speed === sp ? 'on' : ''}`}
              onClick={() => pb.setSpeed(sp)}
            >
              {sp}x
            </button>
          ))}
          <label className="spec-seek">
            <span className="sr-only">Timeline</span>
            <input
              type="range"
              min={0}
              max={tape.duration}
              step={0.1}
              value={Math.min(tape.duration, pb.t)}
              onChange={(e) => pb.seek(Number(e.target.value))}
              aria-valuetext={clockLabel(pb.t)}
            />
          </label>
        </div>
        <p className="note spec-follow">
          {pb.followId
            ? `Siguiendo a ${[...Object.values(blue), ...Object.values(red)].find((p) => p?.id === pb.followId)?.name ?? 'jugador'}. Pulsa de nuevo para soltar.`
            : 'Pulsa un retrato para seguirlo.'}
        </p>

        {pb.done ? (
          <>
            <p className="lead">
              {tape.scoreLine} {score.player}-{score.enemy} · POTG {potg}
            </p>
            {recap}
            <button className="btn solid" onClick={onDone}>
              {cta}
            </button>
          </>
        ) : (
          <button className="btn ghost" onClick={pb.skipToEnd}>
            Saltar simulación
          </button>
        )}
      </div>
    </div>
  )
}
