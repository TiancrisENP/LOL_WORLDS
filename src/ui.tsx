import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FINISH_LABEL, ROLE_LABEL, STYLE_LABEL } from './data'
import { overall, variantYears } from './engine'
import { usePlayerImage } from './usePlayerImage'
import { useTeamLogo } from './useTeamLogo'
import { BLUE_SPOT, CLASH_SPOT, RED_SPOT, SHOW_SPOT } from './riftGeo'
import type { Finish, GameState, HistoricTeam, Player, Role } from './types'

export const ROLE_COLOR: Record<Role, string> = {
  TOP: '#e07060',
  JGL: '#3dd68c',
  MID: '#5b8cff',
  ADC: '#f0c14b',
  SUP: '#c084fc',
}

const ROLES: Role[] = ['TOP', 'JGL', 'MID', 'ADC', 'SUP']

export const RIFT_CLASH_MS = 1180

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Plays the rift clash, then runs `then`. Skips the wait if reduced motion is on. */
export function useRiftClash() {
  const [clash, setClash] = useState(false)
  const pending = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (!clash) return
    const ms = prefersReducedMotion() ? 0 : RIFT_CLASH_MS
    const t = window.setTimeout(() => {
      const fn = pending.current
      pending.current = null
      setClash(false)
      fn?.()
    }, ms)
    return () => window.clearTimeout(t)
  }, [clash])
  const play = (then: () => void) => {
    if (clash) return
    if (prefersReducedMotion()) {
      then()
      return
    }
    pending.current = then
    setClash(true)
  }
  return { clash, play, busy: clash }
}

export { PHASES, PhaseRail } from './phaseRail'

export function hashHue(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h) % 360
}

export function Avatar({
  name,
  year,
  teamShort,
  color,
  role,
  compact,
  round,
}: {
  name: string
  year?: number
  teamShort?: string
  color?: string
  role?: Role
  compact?: boolean
  round?: boolean
}) {
  const hue = hashHue(name)
  const initials = name.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase() || name.slice(0, 2)
  const photo = usePlayerImage(name, year, teamShort)
  return (
    <div
      className={`avatar ${compact ? 'compact' : ''} ${round ? 'round' : ''}`}
      style={{
        background: `linear-gradient(160deg, hsl(${hue} 40% 28%), ${color ?? ROLE_COLOR[role ?? 'MID']} 140%)`,
        color: '#fff6d8',
        borderColor: color ?? ROLE_COLOR[role ?? 'MID'],
      }}
    >
      <span aria-hidden={Boolean(photo.src)}>{initials}</span>
      {photo.src ? (
        <img
          src={photo.src}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={photo.onError}
        />
      ) : null}
    </div>
  )
}

export function FinishBadge({ finish }: { finish: Finish }) {
  return <span className={`badge badge-${finish}`}>{FINISH_LABEL[finish]}</span>
}

export function Crest({
  short,
  color,
  name,
  year,
  compact,
}: {
  short: string
  color: string
  name?: string
  year?: number
  compact?: boolean
}) {
  const logo = useTeamLogo(name ?? short, short, year)
  return (
    <div
      className={`crest ${compact ? 'compact' : ''}`}
      style={{ background: color, borderColor: color }}
    >
      <span aria-hidden={Boolean(logo.src)}>{short.slice(0, 3)}</span>
      {logo.src ? (
        <img
          src={logo.src}
          alt={name ?? short}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={logo.onError}
        />
      ) : null}
    </div>
  )
}

export function CopyTextButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="btn"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => setCopied(true))
      }}
    >
      {copied ? 'Copiado' : label}
    </button>
  )
}

export function Meter({ value }: { value: number }) {
  return (
    <div className="meter">
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

export function roleMap(players: Player[]): Partial<Record<Role, Player>> {
  const map: Partial<Record<Role, Player>> = {}
  for (const p of players) map[p.role] = p
  return map
}

const RIFT_MINIMAP =
  'https://raw.communitydragon.org/latest/game/assets/maps/info/map11/2dlevelminimap_base_baron1.png'
const RIFT_MINIMAP_FALLBACK =
  'https://raw.communitydragon.org/13.24/game/assets/maps/info/map11/2dlevelminimap.png'

function RiftArt() {
  return (
    <img
      className="rift-art"
      src={RIFT_MINIMAP}
      alt=""
      decoding="async"
      draggable={false}
      onError={(e) => {
        const img = e.currentTarget
        if (img.src !== RIFT_MINIMAP_FALLBACK) img.src = RIFT_MINIMAP_FALLBACK
      }}
    />
  )
}

function RiftPin({
  role,
  player,
  x,
  y,
  size,
  fog,
  disabled,
  onPick,
  side,
  you,
  delay,
  live,
  follow,
  motion,
  eventId,
}: {
  role: Role
  player?: Player | null
  x: number
  y: number
  size: 'sm' | 'md' | 'lg'
  fog?: boolean
  disabled?: boolean
  onPick?: () => void
  side?: 'blue' | 'red'
  you?: boolean
  delay?: number
  live?: boolean
  follow?: boolean
  motion?: string
  eventId?: string
}) {
  const color = ROLE_COLOR[role]
  const compact = size !== 'lg'
  const Tag = onPick ? 'button' : 'div'
  const empty = !player
  const clash = CLASH_SPOT[role]
  const fx = live && motion && motion !== 'hold' && motion !== 'spawn' && motion !== 'rotate'
  return (
    <Tag
      className={`rift-pin ${empty ? 'empty' : ''} ${size} ${onPick ? 'pick' : ''} ${side ? `side-${side}` : ''} ${you ? 'you' : ''} ${live ? 'live' : ''} ${follow ? 'follow' : ''}${motion ? ` move-${motion}` : ''}`}
      style={
        {
          left: `${x}%`,
          top: `${y}%`,
          zIndex: follow || you ? 88 : Math.round(y),
          '--x': `${x}%`,
          '--y': `${y}%`,
          '--cx': `${clash.x}%`,
          '--cy': `${clash.y}%`,
          '--delay': `${delay ?? 0}s`,
        } as CSSProperties
      }
      title={player && !fog ? player.note : ROLE_LABEL[role]}
      {...(onPick
        ? { type: 'button' as const, disabled: disabled || empty }
        : {})}
      onClick={onPick && !empty && !disabled ? onPick : undefined}
    >
      {fx ? <i key={`${motion}-${eventId ?? ''}`} className={`pin-fx pin-fx-${motion}`} aria-hidden /> : null}
      {player && !fog ? (
        <Avatar
          name={player.name}
          role={player.role}
          year={player.year}
          teamShort={player.teamShort}
          compact={compact}
          round
        />
      ) : (
        <div className="rift-hole" style={{ borderColor: color, color }}>
          {fog && player ? '?' : role}
        </div>
      )}
      <span className="rift-tag">
        {player && !fog ? player.name : empty ? 'Vacío' : ROLE_LABEL[role]}
      </span>
      {player && !fog ? (
        <span className="rift-meta">
          {player.teamShort} {player.year}
        </span>
      ) : null}
    </Tag>
  )
}

export function RiftMap({
  blue,
  red,
  fogRed,
  size = 'md',
  onPick,
  lockedRoles,
  clash,
  clashKey,
  youId,
  positions,
  followId,
  live,
  children,
}: {
  blue?: Partial<Record<Role, Player | null | undefined>>
  red?: Partial<Record<Role, Player | null | undefined>>
  fogRed?: boolean
  size?: 'sm' | 'md' | 'lg'
  onPick?: (player: Player) => void
  lockedRoles?: Partial<Record<Role, boolean>>
  clash?: boolean
  clashKey?: string | number
  youId?: string
  positions?: Partial<Record<string, { x: number; y: number; motion?: string; eventId?: string }>>
  followId?: string
  live?: boolean
  children?: import('react').ReactNode
}) {
  const vs = Boolean(red)
  const spots = vs ? BLUE_SPOT : SHOW_SPOT
  const pinAt = (
    player: Player | null | undefined,
    fallback: { x: number; y: number },
  ): { x: number; y: number; motion?: string; eventId?: string } =>
    player && positions?.[player.id] ? positions[player.id]! : fallback
  return (
    <div
      className={`rift rift-${size}${vs ? ' vs' : ''}${clash ? ' clash' : ''}${live ? ' live' : ''}`}
      role="img"
      aria-label={vs ? 'Mapa de la serie' : 'Mapa'}
      aria-busy={clash || undefined}
    >
      <div key={String(clashKey ?? 'rift')} className="rift-layer">
        <div className="rift-board">
          <RiftArt />
          {vs ? (
            <div className="rift-fx" aria-hidden>
              <i className="rift-shock" />
              <span className="rift-vs">VS</span>
            </div>
          ) : null}
        </div>
        {children}
        {ROLES.map((role, i) => {
          const player = blue?.[role]
          const at = pinAt(player, spots[role])
          return (
            <RiftPin
              key={`b-${role}`}
              role={role}
              player={player}
              x={at.x}
              y={at.y}
              size={size}
              side={vs ? 'blue' : undefined}
              you={Boolean(youId && player?.id === youId)}
              delay={i * 0.05}
              live={live}
              follow={Boolean(followId && player?.id === followId)}
              motion={at.motion}
              eventId={at.eventId}
              disabled={Boolean(lockedRoles?.[role])}
              onPick={onPick && player ? () => onPick(player) : undefined}
            />
          )
        })}
        {vs
          ? ROLES.map((role, i) => {
              const player = red?.[role]
              const at = pinAt(player, RED_SPOT[role])
              return (
                <RiftPin
                  key={`r-${role}`}
                  role={role}
                  player={player}
                  x={at.x}
                  y={at.y}
                  size={size}
                  side="red"
                  delay={0.08 + i * 0.05}
                  fog={fogRed}
                  live={live}
                  follow={Boolean(followId && player?.id === followId)}
                  motion={at.motion}
                  eventId={at.eventId}
                  onPick={onPick && player ? () => onPick(player) : undefined}
                />
              )
            })
          : null}
      </div>
    </div>
  )
}

export function RolePickMap({
  value,
  onChange,
}: {
  value: Role
  onChange: (role: Role) => void
}) {
  return (
    <div className="rift rift-lg role-pick" role="radiogroup" aria-label="Posición">
      <div className="rift-board">
        <RiftArt />
      </div>
      {ROLES.map((role) => {
        const on = value === role
        const color = ROLE_COLOR[role]
        return (
          <button
            key={role}
            type="button"
            role="radio"
            aria-checked={on}
            className={`rift-pin pick lg ${on ? 'on' : 'empty'}`}
            style={{ left: `${SHOW_SPOT[role].x}%`, top: `${SHOW_SPOT[role].y}%`, zIndex: on ? 90 : Math.round(SHOW_SPOT[role].y) }}
            title={ROLE_LABEL[role]}
            onClick={() => onChange(role)}
          >
            <div className="rift-hole" style={{ borderColor: color, color }}>
              {role}
            </div>
            <span className="rift-tag">{ROLE_LABEL[role]}</span>
          </button>
        )
      })}
    </div>
  )
}

export function RosterDock({ state }: { state: GameState }) {
  return (
    <div className="rift-wrap">
      <RiftMap blue={state.roster} size="md" />
    </div>
  )
}

export function TeamCard({
  team,
  onPick,
}: {
  team: HistoricTeam
  onPick: () => void
}) {
  return (
    <button className="team-card" onClick={onPick}>
      <div className="team-head">
        <Crest short={team.short} color={team.color} name={team.name} year={team.year} />
        <div>
          <div style={{ fontWeight: 700 }}>{team.name}</div>
          <div className="meta">
            {team.host} · {team.region}
          </div>
          <FinishBadge finish={team.finish} />
        </div>
      </div>
      <div className="facts">
        <span>{team.seed}</span>
        <span>{team.record}</span>
      </div>
      <p className="path">{team.path}</p>
      <p className="story">{team.story}</p>
      <div className="honors">
        {team.honors.slice(0, 3).map((h) => (
          <span key={h} className="chip">
            {h}
          </span>
        ))}
      </div>
      <div className="roster-mini">
        {team.players.map((p) => (
          <div key={p.id} title={p.note}>
            <span className="role">{p.role} </span>
            {p.name}
            {p.award ? <em className="award-inline"> · {p.award}</em> : null}
          </div>
        ))}
      </div>
    </button>
  )
}

export function PlayerCard({
  player,
  disabled,
  onPick,
}: {
  player: Player
  disabled?: boolean
  onPick: () => void
}) {
  const o = Math.round(overall(player))
  const eras = variantYears(player)
  return (
    <button className="player-card" onClick={onPick} disabled={disabled} style={{ opacity: disabled ? 0.45 : 1 }}>
      <Avatar name={player.name} role={player.role} year={player.year} teamShort={player.teamShort} />
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
          <strong>{player.name}</strong>
          <span style={{ color: ROLE_COLOR[player.role] }}>{player.role}</span>
        </div>
        <div className="meta" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Crest name={player.team} short={player.teamShort} year={player.year} color={ROLE_COLOR[player.role]} compact />
          {player.teamShort} {player.year} · {FINISH_LABEL[player.finish]} · OVR {o} · {STYLE_LABEL[player.style]}
        </div>
        {player.award ? <div className="award">{player.award}</div> : null}
        {eras.length > 1 ? (
          <div className="meta" style={{ marginTop: 4 }}>
            Variante {player.year} · otras {eras.filter((y) => y !== player.year).join(' · ')} · al ficharlo, se bloquea en rivales
          </div>
        ) : null}
        <Meter value={(o - 70) * 3.2} />
        <p className="story" style={{ margin: '6px 0 4px' }}>
          {player.note}
        </p>
        <div className="stats">
          <span>
            Lane <b>{player.laning}</b>
          </span>
          <span>
            Fight <b>{player.teamfight}</b>
          </span>
          <span>
            Mech <b>{player.mechanics}</b>
          </span>
          <span>
            Macro <b>{player.macro}</b>
          </span>
        </div>
        <div className="meta" style={{ marginTop: 4 }}>
          Pool: {player.champs.slice(0, 4).join(' · ')}
        </div>
      </div>
    </button>
  )
}
