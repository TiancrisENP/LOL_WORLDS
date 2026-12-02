import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { accountKind, shouldOfferSignedOutActions, useAuth } from './auth'
import { champIcon } from './champIcon'
import { clubsFromRuns, EXIT_LABEL, EXIT_ORDER, exitOfRecord } from './career'
import { ALL_CHAMPS, uniqueChamps } from './champs'
import { BOOTCAMP, CALL_INFO, COACHES, FINISH_LABEL, PLAN_INFO, PREP_INFO, ROLE_LABEL, ROLES, STYLE_LABEL } from './data'
import {
  formatKda,
  kdaRatio,
  mergeGameStats,
  overall,
  playerPickable,
  prestigeOf,
  recommendedPlan,
  roleOrderedStats,
  rosterList,
  loadClub,
  saveClub,
  shareText,
  suggestedBans,
  suggestedPicks,
  synergyScore,
  teamKills,
  toRecord,
} from './engine'
import type { Action, GameState } from './engine'
import { Avatar, CopyTextButton, Crest, FinishBadge, PlayerCard, RiftMap, RosterDock, TeamCard, roleMap } from './ui'
import type { CallId, DraftPlan, Player, PlayerGameStats, Style } from './types'

const COLORS = ['#c9a227', '#e2012d', '#0ea5e9', '#3dd68c', '#7c3aed', '#ff6600']
const STYLES: Style[] = ['aggressive', 'control', 'carry', 'utility', 'tempo']

export function Hub({
  onStart,
  onCareer,
}: {
  onStart: (v: { name: string; tag: string; color: string; identity: Style; difficulty: GameState['difficulty'] }) => void
  onCareer: () => void
}) {
  const {
    configured,
    user,
    career,
    runs,
    error,
    cloudBlocked,
    ready,
    signInGuest,
    signInGoogle,
    signInEmail,
    registerEmail,
    resetPassword,
    signOutUser,
  } = useAuth()
  const [open, setOpen] = useState(false)
  const [mailOpen, setMailOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mailNote, setMailNote] = useState<string | null>(null)
  const [name, setName] = useState('Mayhem')
  const [tag, setTag] = useState('MYM')
  const [color, setColor] = useState(COLORS[0])
  const [identity, setIdentity] = useState<Style>('tempo')
  const [difficulty, setDifficulty] = useState<GameState['difficulty']>('classic')
  const [clubReady, setClubReady] = useState(false)
  const kind = accountKind(user)
  const guest = kind === 'guest'
  const sessionPending = configured && !ready && !user
  const signedOut = configured && shouldOfferSignedOutActions(ready, user)
  const clubs = clubsFromRuns(runs)
  useEffect(() => {
    if (user && !user.isAnonymous) setMailOpen(false)
  }, [user])
  useEffect(() => {
    const saved = loadClub()
    if (saved) {
      setName(saved.name)
      setTag(saved.tag)
      if (COLORS.includes(saved.color)) setColor(saved.color)
      if (STYLES.includes(saved.identity)) setIdentity(saved.identity)
      if (saved.difficulty === 'classic' || saved.difficulty === 'veteran' || saved.difficulty === 'chaos') {
        setDifficulty(saved.difficulty)
      }
    }
    setClubReady(true)
  }, [])
  useEffect(() => {
    if (!clubReady) return
    saveClub({ name, tag, color, identity, difficulty })
  }, [clubReady, name, tag, color, identity, difficulty])
  const label = guest ? 'Invitado' : user?.displayName || user?.email || 'Cuenta'
  const kindLabel = sessionPending
    ? 'Sesión'
    : kind === 'guest'
      ? 'Invitado'
      : kind === 'google'
        ? 'Google'
        : kind === 'email'
          ? 'Correo'
          : configured
            ? 'Sin sesión'
            : 'Local'

  return (
    <div>
      <div className="auth-bar">
        <div className="auth-who">
          {user?.photoURL ? <img src={user.photoURL} alt="" className="auth-photo" referrerPolicy="no-referrer" /> : null}
          <div>
            <div className="kicker" style={{ margin: 0 }}>
              {kindLabel}
            </div>
            <b>
              {sessionPending
                ? 'Recuperando tu cuenta…'
                : user
                  ? label
                  : configured
                    ? 'Entra para llevar la racha a otro PC'
                    : 'Stats en este navegador'}
            </b>
          </div>
        </div>
        <div className="row">
          {signedOut ? (
            <>
              <button className="btn ghost" onClick={() => void signInGuest()}>
                Seguir como invitado
              </button>
              <button className="btn ghost" onClick={() => setMailOpen((v) => !v)}>
                Correo
              </button>
              <button className="btn solid" onClick={() => void signInGoogle()}>
                Entrar con Google
              </button>
            </>
          ) : null}
          {configured && guest ? (
            <>
              <button className="btn ghost" onClick={() => setMailOpen((v) => !v)}>
                Vincular correo
              </button>
              <button className="btn solid" onClick={() => void signInGoogle()}>
                Vincular Google
              </button>
            </>
          ) : null}
          {user ? (
            <button className="btn ghost" onClick={() => void signOutUser()}>
              Salir
            </button>
          ) : null}
        </div>
      </div>
      {mailOpen && configured ? (
        <form
          className="auth-mail"
          onSubmit={(e) => {
            e.preventDefault()
            setMailNote(null)
            void signInEmail(email, password)
          }}
        >
          <label>
            Correo
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="mínimo 6"
            />
          </label>
          <div className="row">
            <button className="btn solid" type="submit">
              Entrar
            </button>
            <button
              className="btn ghost"
              type="button"
              onClick={() => {
                setMailNote(null)
                void registerEmail(email, password)
              }}
            >
              Crear cuenta
            </button>
            <button
              className="btn ghost"
              type="button"
              onClick={async () => {
                setMailNote(null)
                const ok = await resetPassword(email)
                if (ok) setMailNote('Si el correo existe, te llega un enlace para cambiar la contraseña.')
              }}
            >
              Recuperar
            </button>
          </div>
        </form>
      ) : null}
      {error ? <p className="warn">{error}</p> : null}
      {cloudBlocked ? (
        <p className="warn">
          Un bloqueador (uBlock, Brave o antivirus) está cortando Firestore. Permite firestore.googleapis.com en este
          sitio. Google y la partida siguen aquí; la nube no sincroniza.
        </p>
      ) : null}
      {mailNote ? <p className="note">{mailNote}</p> : null}
      {!configured ? (
        <p className="note">
          Para Google, correo e invitados en la nube, copia `.env.example` a `.env` y en Vercel pega las mismas
          `VITE_FIREBASE_*`.
        </p>
      ) : null}

      <div className="hub-hero">
        <div className="kicker">Fan campaign · Worlds manager</div>
        <h1>MAYHEM DLE</h1>
        <p>
          Arma un roster imposible, sobrevive el bootcamp y gana Worlds. Cada serie pide una decisión de
          campamento, un draft y una llamada táctica: si te duermes, te echan.
        </p>
        {!open ? (
          <div className="row">
            <button
              className="btn solid"
              onClick={() => {
                setOpen(true)
              }}
            >
              Nueva campaña
            </button>
            <button className="btn ghost" onClick={() => onCareer()}>
              Simulador de carrera
            </button>
          </div>
        ) : null}
      </div>

      <div className="career-grid">
        <div className="career-card">
          <div className="kicker">Racha</div>
          <div className="career-num">{career.streak}</div>
          <div className="meta">copas seguidas · récord {career.bestStreak}</div>
        </div>
        <div className="career-card">
          <div className="kicker">Copas</div>
          <div className="career-num">{career.trophies}</div>
          <div className="meta">
            {career.runs} campañas · mejor {career.bestFinish ? EXIT_LABEL[career.bestFinish] : '—'}
          </div>
        </div>
        <div className="career-card wide">
          <div className="kicker">¿Dónde te quedaste?</div>
          <div className="exit-row">
            {EXIT_ORDER.map((id) => (
              <div key={id} className={`exit-pill ${career.exits[id] ? 'on' : ''}`}>
                <b>{career.exits[id]}</b>
                <span>{EXIT_LABEL[id]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="phases-expl">
        {[
          ['01 Draft', 'Gira 3 equipos históricos, elige uno y ficha un jugador por rol.'],
          ['02 Coach', 'El cuerpo técnico cambia mental, adapt y early game.'],
          ['03 Bootcamp', 'Tres días de decisiones que dejan bonus permanentes.'],
          ['04 Parche', 'El meta decide qué champion pools duelen de verdad.'],
          ['05 Campamento', 'Antes de cada serie: scout, descanso, scrim, VOD o hype.'],
          ['06 Serie', 'Lado, funnel, shotcaller, bans y una llamada táctica a minuto 20.'],
          ['Carrera', 'Tú eres el jugador: región, draft, Spring, MSI, Summer y Worlds. Decisiones con ruleta de OVR cada dos años; mercado cada cuatro.'],
        ].map(([t, d]) => (
          <div key={t}>
            <b>{t}</b>
            <span>{d}</span>
          </div>
        ))}
      </div>

      {open ? (
        <div className="panel">
          <div className="kicker">Identidad del club</div>
          <h2>Cómo vas a ganar Worlds</h2>
          <div className="form" style={{ marginTop: 16 }}>
            <div className="grid-2">
              <label>
                Nombre
                <input value={name} maxLength={18} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Tag
                <input value={tag} maxLength={4} onChange={(e) => setTag(e.target.value.toUpperCase())} />
              </label>
            </div>
            <label>
              Color
              <div className="swatches">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    className={`swatch ${color === c ? 'on' : ''}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </label>
            <label>
              Estilo
              <select value={identity} onChange={(e) => setIdentity(e.target.value as Style)}>
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {STYLE_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Dificultad
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as GameState['difficulty'])}>
                <option value="classic">Clásico · rivales +6%, 3 rerolls</option>
                <option value="veteran">Veterano · rivales +12% y más élite, 2 rerolls, 1 timeout</option>
                <option value="chaos">Caos · rivales +8%, throws y steals</option>
              </select>
              <p className="note" style={{ marginTop: 8 }}>
                {difficulty === 'veteran'
                  ? 'Veterano no toca a tu roster: multiplica las stats del rival (hasta +12%, más en playoffs) y te saca sus versiones más fuertes. A cambio hay menos rerolls y un solo timeout.'
                  : difficulty === 'chaos'
                    ? 'Caos sube un poco a los rivales y ensancha la lotería de cada mapa: más throws, steals y comebacks.'
                    : 'Clásico es el Worlds de exhibición: rivales creíbles, 3 rerolls y 2 timeouts para corregir.'}
              </p>
            </label>
            <button
              className="btn solid"
              onClick={() => onStart({ name, tag, color, identity, difficulty })}
            >
              Entrar al draft
            </button>
          </div>
        </div>
      ) : null}

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="kicker">Salón de la fama</div>
        <h2>{user ? 'Tu carrera' : 'Campañas en este navegador'}</h2>
        {clubs.length > 0 ? (
          <>
            <p className="lead" style={{ marginBottom: 0 }}>
              Nombres de club que ya has usado. Tócalos para volver a cargarlos.
            </p>
            <div className="club-row">
              {clubs.map((club) => (
                <button
                  key={`${club.tag}-${club.name}`}
                  className={`club-chip ${club.name === name && club.tag === tag ? 'on' : ''}`}
                  onClick={() => {
                    setName(club.name)
                    setTag(club.tag)
                    setOpen(true)
                  }}
                >
                  <span className="club-tag">{club.tag}</span>
                  <b>{club.name}</b>
                  <span className="meta">
                    {club.runs} · {club.trophies} copas
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : null}
        {runs.length === 0 ? (
          <p className="lead">Todavía no hay copas. La primera queda grabada aquí.</p>
        ) : (
          <div className="hall">
            {runs.slice(0, 12).map((h) => (
              <div key={h.id} className="hall-item">
                <div>
                  <b>
                    {h.trophy ? '🏆 ' : ''}
                    {h.teamName}
                  </b>
                  <div className="meta">{h.result}</div>
                </div>
                <div className="meta">
                  {EXIT_LABEL[h.exit ?? exitOfRecord(h)]} · MVP {h.mvp}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function DraftTeam({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  return (
    <div className="panel">
      <div className="kicker">
        Ronda {Math.min(state.draftRound, 5)} / 5 · elige un equipo
      </div>
      <h2>Tres Worlds, una ficha</h2>
      <p className="lead">
        Gira tres equipos históricos. Mira qué hicieron ese Worlds — recorrido, seed y palmarés — y ficha un solo jugador. No puedes repetir rol.
      </p>
      <div className="kicker">Tu Grieta</div>
      <RosterDock state={state} />
      <div className="team-grid">
        {state.offeredTeams.map((t) => (
          <TeamCard key={t.id} team={t} onPick={() => dispatch({ type: 'PICK_TEAM', id: t.id })} />
        ))}
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn ghost" disabled={state.rerolls <= 0} onClick={() => dispatch({ type: 'REROLL_TEAMS' })}>
          Reroll · {state.rerolls} left
        </button>
      </div>
    </div>
  )
}

export function DraftPlayer({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const team = state.selectedDraftTeam
  if (!team) return null
  return (
    <div className="panel">
      <div className="kicker">Ronda {Math.min(state.draftRound, 5)} / 5 · elige jugador</div>
      <div className="team-head">
        <Crest short={team.short} color={team.color} name={team.name} year={team.year} />
        <div>
          <h2>{team.name}</h2>
          <div className="meta">
            {team.host} · {team.region}
          </div>
          <FinishBadge finish={team.finish} />
        </div>
      </div>
      <div className="dossier">
        <div className="facts">
          <span>{team.seed}</span>
          <span>{team.record}</span>
        </div>
        <p className="path">{team.path}</p>
        <p className="story">{team.story}</p>
        <div className="honors">
          {team.honors.map((h) => (
            <span key={h} className="chip on">
              {h}
            </span>
          ))}
        </div>
      </div>
      <div className="kicker">Tu Grieta</div>
      <RosterDock state={state} />
      <div className="grid-2">
        {team.players.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            disabled={!playerPickable(state, p)}
            onPick={() => dispatch({ type: 'PICK_PLAYER', id: p.id })}
          />
        ))}
      </div>
      {team.players.every((p) => !playerPickable(state, p)) ? (
        <p className="note" style={{ marginTop: 12 }}>
          Este Worlds no tiene ficha legal: rol ocupado o identidad ya usada. Vuelve y elige otro equipo.
        </p>
      ) : (
        <p className="note" style={{ marginTop: 12 }}>
          Roles ocupados, bloqueados. Al fichar una era (Faker 2017, Uzi 2018…) esa identidad no puede salir en el equipo contrario, ni en otra versión de otro año.
        </p>
      )}
      <button className="btn ghost" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'BACK_DRAFT_TEAM' })}>
        Volver a los equipos
      </button>
    </div>
  )
}

export function CoachScreen({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const syn = synergyScore(rosterList(state))
  return (
    <div className="panel">
      <div className="kicker">Cuerpo técnico</div>
      <h2>Quién sienta al banquillo</h2>
      <p className="lead">
        Tu roster ya está. El coach decide si esto es dinastía, milagro o caos controlado. Banco de {COACHES.length} técnicos de Worlds 2012–2025; salen tres.
      </p>
      <RosterDock state={state} />
      <div className="note" style={{ marginBottom: 12 }}>
        {syn.notes.join(' · ')} · sinergia {syn.total > 0 ? '+' : ''}
        {syn.total}
      </div>
      <div className="grid-3">
        {state.offeredCoaches.map((c) => (
          <button key={c.id} className="coach-card" onClick={() => dispatch({ type: 'PICK_COACH', id: c.id })}>
            <div className="meta">
              {c.org} · {c.year}
            </div>
            <h3 style={{ margin: '6px 0' }}>{c.name}</h3>
            <p className="note">{c.blurb}</p>
            <div className="stats" style={{ marginTop: 8 }}>
              <span>Draft <b>{c.draft}</b></span>
              <span>Mental <b>{c.mentality}</b></span>
              <span>Macro <b>{c.macro}</b></span>
              <span>Early <b>{c.early}</b></span>
            </div>
          </button>
        ))}
      </div>
      <button className="btn ghost" style={{ marginTop: 14 }} disabled={state.coachRerolls <= 0} onClick={() => dispatch({ type: 'REROLL_COACHES' })}>
        Reroll coach · {state.coachRerolls}
      </button>
    </div>
  )
}

export function Bootcamp({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  return (
    <div className="panel">
      <div className="kicker">Bootcamp · día {Math.min(state.bootcampDay, 3)} / 3</div>
      <h2>Tres días para dejar de ser un all-star de PowerPoint</h2>
      <p className="lead">Cada elección deja un bonus permanente. No hay respec.</p>
      <div className="grid-3">
        {state.bootcampOptions.map((b) => (
          <button key={b.id} className="choice" onClick={() => dispatch({ type: 'BOOTCAMP', id: b.id })}>
            <h3>{b.title}</h3>
            <p className="note">{b.blurb}</p>
          </button>
        ))}
      </div>
      {state.bootcampLog.length ? (
        <p className="note" style={{ marginTop: 12 }}>
          Ya hecho:{' '}
          {state.bootcampLog
            .map((id) => BOOTCAMP.find((b) => b.id === id)?.title ?? id)
            .join(' · ')}
        </p>
      ) : null}
    </div>
  )
}

function ChampIcon({ name }: { name: string }) {
  return (
    <img
      className="champ-icon"
      src={champIcon(name)}
      alt=""
      title={name}
      onError={(e) => {
        e.currentTarget.style.display = 'none'
      }}
    />
  )
}

function ChampPicker({
  title,
  selected,
  max,
  pinned,
  onToggle,
}: {
  title: string
  selected: string[]
  max: number
  pinned: string[]
  onToggle: (champ: string) => void
}) {
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'sig' | 'all'>('all')
  const pin = uniqueChamps(pinned)
  const pinSet = new Set(pin)
  const pool = uniqueChamps(tab === 'sig' ? pin : [...pin, ...ALL_CHAMPS])
  const query = q.trim().toLowerCase()
  const shown = query ? pool.filter((c) => c.toLowerCase().includes(query)) : pool

  return (
    <>
      <h3 style={{ margin: '16px 0 8px' }}>
        {title} ({selected.length}/{max})
      </h3>
      <div className="champ-picker-bar">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Buscar entre ${pool.length} campeones`}
        />
        <button type="button" className={`chip ${tab === 'sig' ? 'on' : ''}`} onClick={() => setTab('sig')}>
          Firmas · {pin.length}
        </button>
        <button type="button" className={`chip ${tab === 'all' ? 'on' : ''}`} onClick={() => setTab('all')}>
          Todos · {ALL_CHAMPS.length}
        </button>
      </div>
      <div className="champ-grid">
        {shown.map((c) => (
          <button
            key={c}
            type="button"
            className={`champ-pick ${selected.includes(c) ? 'on' : ''} ${pinSet.has(c) ? 'sig' : ''}`}
            onClick={() => onToggle(c)}
            title={c}
          >
            <ChampIcon name={c} />
            <span>{c}</span>
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="note">Ningún campeón coincide.</p> : null}
    </>
  )
}

export function PatchScreen({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const patch = state.patch
  if (!patch) return null
  const list = rosterList(state)
  const pool = new Set(list.flatMap((p) => p.champs))
  const hits = list.map((p) => ({ p, n: p.champs.filter((c) => patch.champs.includes(c)).length }))
  const notes = patch.notes ?? []
  const meta = patch.meta ?? []
  return (
    <div className="panel">
      <div className="kicker">Notas de parche · Worlds {patch.tag}</div>
      <h2>{patch.name}</h2>
      <p className="lead">{patch.blurb}</p>

      {notes.length ? (
        <div className="patch-notes">
          {notes.map((n) => (
            <div key={`${n.champ}-${n.change}`} className={`patch-note ${n.change}`}>
              <ChampIcon name={n.champ} />
              <div>
                <b>
                  {n.champ} · {n.change === 'buff' ? 'buff' : n.change === 'nerf' ? 'nerf' : 'meta'}
                </b>
                <p className="note" style={{ margin: '2px 0 0' }}>
                  {n.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <h3 style={{ margin: '18px 0 8px' }}>Campeones en meta</h3>
      <div className="meta-board">
        {ROLES.map((role) => (
          <div key={role} className="meta-lane">
            <div className="kicker">{ROLE_LABEL[role]}</div>
            {(meta.filter((m) => m.role === role).length
              ? meta.filter((m) => m.role === role)
              : patch.champs.slice(0, 3).map((champ) => ({ role, champ, tier: 'A' as const }))
            ).map((m) => (
              <div key={m.champ} className={`meta-chip tier-${m.tier} ${pool.has(m.champ) ? 'ours' : ''}`}>
                <ChampIcon name={m.champ} />
                <span>
                  {m.champ}
                  <em>
                    {m.tier}
                    {pool.has(m.champ) ? ' · tu pool' : ''}
                  </em>
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <h3 style={{ margin: '18px 0 8px' }}>Fit de tu cinco</h3>
      <div className="grid-2">
        {hits.map(({ p, n }) => (
          <div key={p.id} className="choice" style={{ cursor: 'default' }}>
            <b>
              {p.name} · {n > 0 ? `${n} picks en meta` : 'fuera de parche'}
            </b>
            <div className="meta" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {p.champs.map((c) => (
                <span key={c} className={`chip ${patch.champs.includes(c) ? 'on' : ''}`}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="btn solid" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ACK_PATCH' })}>
        Ir al sorteo
      </button>
    </div>
  )
}

export function DrawScreen({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const prestige = Math.round(prestigeOf(state))
  return (
    <div className="panel">
      <div className="kicker">Ceremonia de sorteo</div>
      <h2>
        {state.teamName} es seed #{state.worldsSeed}
      </h2>
      <p className="lead">
        Prestigio del roster: {prestige}. {state.needsPlayin ? 'Toca Play-In. Una serie Bo3 o te vas a casa.' : 'Entras directo a Swiss. 3 victorias clasifican, 3 derrotas eliminan.'}
      </p>
      <RosterDock state={state} />
      <p className="note">Coach {state.coach?.name} · estilo {STYLE_LABEL[state.identity]}</p>
      <button className="btn solid" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'ACK_DRAW' })}>
        {state.needsPlayin ? 'Jugar Play-In' : 'Entrar a Swiss'}
      </button>
    </div>
  )
}

export function SeriesScreen({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const match = state.currentMatch
  const series = match?.series
  if (!match || !series || !match.opponent) return <div className="panel">Sin serie activa.</div>

  const bans = suggestedBans(match.opponent)
  const picks = suggestedPicks(state)
  const plans: DraftPlan[] = ['early', 'scaling', 'flex', 'target']
  const last = series.games[series.games.length - 1]
  const need = Math.ceil(series.bestOf / 2)
  const roster = rosterList(state)
  const hintPlan = series.scouted ? recommendedPlan(state) : null
  const star = match.opponent.players.slice().sort((a, b) => overall(b) - overall(a))[0]

  return (
    <div className="panel">
      <div className="kicker">
        {match.label} · Bo{series.bestOf}
        {state.stage === 'swiss'
          ? ` · Swiss ${state.swissWins + (match.outcome === 'win' ? 1 : 0)}-${state.swissLosses + (match.outcome === 'loss' ? 1 : 0)}`
          : ''}
      </div>
      <SeriesHud state={state} />
      <div className="scoreboard">
        <div>
          <div className="meta">{state.teamTag}</div>
          <div className="score">{series.playerScore}</div>
        </div>
        <div className="vs">VS</div>
        <div style={{ textAlign: 'right' }}>
          <div className="meta">{match.opponent.name}</div>
          <div className="score">{series.enemyScore}</div>
        </div>
      </div>

      <div className="rift-wrap match">
        <RiftMap
          blue={roleMap(roster)}
          red={roleMap(match.opponent.players)}
          fogRed={!series.scouted}
          size="lg"
        />
        <div className="rift-legend">
          <span className="blue">{state.teamTag} · azul</span>
          <span className="red">{match.opponent.tag} · rojo</span>
        </div>
      </div>
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <RosterStrip players={roster} title={state.teamName} form={state.form} kda={state.seasonKda} showPower />
        <RosterStrip
          players={match.opponent.players}
          title={match.opponent.name}
          showPower={series.scouted}
          fog={!series.scouted}
        />
      </div>

      {series.phase === 'camp' ? (
        <>
          <h2>Campamento · 24 horas antes</h2>
          <p className="lead">
            Una sola acción. Scoutear revela overalls y el plan que les duele. Descansar baja fatiga. Scrim y VOD
            empujan esta serie y pasan factura.
          </p>
          <div className="grid-3">
            {series.prepOptions.map((id) => (
              <button key={id} className="choice" onClick={() => dispatch({ type: 'PREP', id })}>
                <h3>{PREP_INFO[id].title}</h3>
                <p className="note">{PREP_INFO[id].blurb}</p>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {series.phase === 'prep' ? (
        <>
          <h2>Plan de draft · mapa {series.games.length + 1}</h2>
          <p className="lead">
            {series.scouted
              ? `Scout listo. Su estrella es ${star?.name}. El plan que más duele: ${hintPlan ? PLAN_INFO[hintPlan].title : 'flex'}.`
              : 'Sin scout. Ves nombres, no overalls. El lado, el funnel y el shotcaller cambian el mapa.'}
          </p>
          <h3 style={{ margin: '8px 0' }}>Lado</h3>
          <div className="row">
            {(['blue', 'red'] as const).map((side) => (
              <button
                key={side}
                className={`chip ${series.side === side ? 'on' : ''}`}
                onClick={() => dispatch({ type: 'SET_SIDE', side })}
              >
                {side === 'blue' ? 'Blue · first pick' : 'Red · counter'}
              </button>
            ))}
          </div>
          <h3 style={{ margin: '16px 0 8px' }}>Shotcaller</h3>
          <div className="chips">
            {roster.map((p) => (
              <button
                key={p.id}
                className={`chip ${series.shotcaller === p.id ? 'on' : ''}`}
                onClick={() => dispatch({ type: 'SET_SHOTCALLER', id: p.id })}
              >
                {p.role} {p.name}
              </button>
            ))}
          </div>
          <h3 style={{ margin: '16px 0 8px' }}>Funnel / win condition</h3>
          <div className="chips">
            {roster.map((p) => (
              <button
                key={p.id}
                className={`chip ${series.funnel === p.id ? 'on' : ''}`}
                onClick={() => dispatch({ type: 'SET_FUNNEL', id: p.id })}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="grid-2" style={{ marginTop: 14 }}>
            {plans.map((p) => (
              <button
                key={p}
                className="choice"
                onClick={() => dispatch({ type: 'SET_PLAN', plan: p })}
                style={{ borderColor: series.plan === p ? 'var(--gold)' : undefined }}
              >
                <b>
                  {PLAN_INFO[p].title}
                  {hintPlan === p ? ' · scout' : ''}
                </b>
                <p className="note">{PLAN_INFO[p].blurb}</p>
              </button>
            ))}
          </div>
          <ChampPicker
            title="Target bans"
            selected={series.bans}
            max={3}
            pinned={bans}
            onToggle={(c) => dispatch({ type: 'TOGGLE_BAN', champ: c })}
          />
          <ChampPicker
            title="Blind picks"
            selected={series.picks}
            max={5}
            pinned={picks}
            onToggle={(c) => dispatch({ type: 'TOGGLE_PICK', champ: c })}
          />
          <p className="note">Si no eliges, el staff auto-pickea y pierdes filo.</p>
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn solid" onClick={() => dispatch({ type: 'CONFIRM_DRAFT' })}>
              Cerrar draft · entrar al mapa
            </button>
          </div>
        </>
      ) : null}

      {series.phase === 'call' && series.pendingCall ? (
        <>
          <h2>Timeout táctico · {series.pendingCall.minute}:00</h2>
          <p className="lead">{series.pendingCall.text}</p>
          {series.pendingCall.hint ? (
            <p className="note">El coach señala el cuaderno: {CALL_INFO[series.pendingCall.hint].title}.</p>
          ) : null}
          <div className="grid-2">
            {(Object.keys(CALL_INFO) as CallId[]).map((id) => (
              <button key={id} className="choice" onClick={() => dispatch({ type: 'MAKE_CALL', id })}>
                <b>{CALL_INFO[id].title}</b>
                <p className="note">{CALL_INFO[id].blurb}</p>
              </button>
            ))}
          </div>
          <button
            className="btn ghost"
            style={{ marginTop: 14 }}
            disabled={series.timeoutUsed || state.timeoutsLeft <= 0}
            onClick={() => dispatch({ type: 'TIMEOUT' })}
          >
            {series.timeoutUsed
              ? 'Timeout usado'
              : `Timeout de coach · revela la lectura (${state.timeoutsLeft} left)`}
          </button>
        </>
      ) : null}

      {series.phase === 'live' && last ? (
        <LiveTape
          events={last.events}
          result={last.scoreLine}
          potg={last.potg}
          killScore={last.killScore ?? '0-0'}
          stats={last.stats ?? []}
          leftName={state.teamTag}
          rightName={match.opponent.tag}
          onDone={() => dispatch({ type: 'ADVANCE' })}
          cta={series.playerScore >= need || series.enemyScore >= need ? 'Ver resultado de serie' : 'Siguiente mapa'}
        />
      ) : null}

      {series.phase === 'crisis' && series.pendingCrisis ? (
        <>
          <h2>{series.pendingCrisis.title}</h2>
          <p className="lead">{series.pendingCrisis.blurb}</p>
          <div className="grid-3">
            {series.pendingCrisis.options.map((o) => (
              <button key={o.id} className="choice" onClick={() => dispatch({ type: 'RESOLVE_CRISIS', id: o.id })}>
                <h3>{o.title}</h3>
                <p className="note">{o.blurb}</p>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {series.phase === 'done' ? (
        <div>
          <h2>{match.outcome === 'win' ? 'Serie ganada' : 'Serie perdida'}</h2>
          <p className="lead">
            {series.playerScore}-{series.enemyScore} · POTG frecuente: {last?.potg}
          </p>
          {series.games.some((g) => g.stats?.length) ? (
            <KdaBoard
              stats={mergeGameStats(series.games)}
              potg={last?.potg}
              leftName={state.teamTag}
              rightName={match.opponent.tag}
              caption={`KDA de la serie · ${series.games.length} mapa${series.games.length === 1 ? '' : 's'}`}
            />
          ) : null}
          <button className="btn solid" onClick={() => dispatch({ type: 'ACK_SERIES' })}>
            Continuar
          </button>
        </div>
      ) : null}
    </div>
  )
}

function SeriesHud({ state }: { state: GameState }) {
  const list = rosterList(state)
  const avg = list.length ? list.reduce((s, p) => s + (state.form[p.id] ?? 0), 0) / list.length : 0
  return (
    <div className="series-hud">
      <span>
        Fatiga <b className={state.fatigue >= 5 ? 'warn' : ''}>{state.fatigue.toFixed(1)}</b>
      </span>
      <span>
        Forma <b className={avg < 0 ? 'warn' : ''}>{avg >= 0 ? '+' : ''}{avg.toFixed(1)}</b>
      </span>
      <span>
        Timeouts <b>{state.timeoutsLeft}</b>
      </span>
    </div>
  )
}

function RosterStrip({
  players,
  title,
  form,
  kda,
  showPower,
  fog,
}: {
  players: Player[]
  title: string
  form?: Record<string, number>
  kda?: GameState['seasonKda']
  showPower?: boolean
  fog?: boolean
}) {
  return (
    <div className="choice" style={{ cursor: 'default' }}>
      <div className="meta">
        {title}
        {fog ? ' · sin scout' : ''}
      </div>
      {players.map((p) => {
        const f = form?.[p.id] ?? 0
        const box = kda?.[p.id]
        return (
          <div key={p.id} style={{ marginTop: 8 }} title={fog ? undefined : p.note}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar name={p.name} role={p.role} year={p.year} teamShort={p.teamShort} compact />
                {p.role} {p.name}
                {p.award && !fog ? <em className="award-inline"> · {p.award}</em> : null}
              </span>
              <span className="meta" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Crest name={p.team} short={p.teamShort} year={p.year} color="#10182a" compact />
                {p.teamShort} {p.year}
                {showPower ? ` · ${Math.round(overall(p))}` : fog ? ' · ???' : ` · ${FINISH_LABEL[p.finish]}`}
                {box && box.games > 0 ? (
                  <em className="kda-inline">{formatKda(box.kills, box.deaths, box.assists)}</em>
                ) : null}
                {form ? (
                  <em className={f < 0 ? 'warn' : ''} style={{ fontStyle: 'normal' }}>
                    {` · forma ${f >= 0 ? '+' : ''}${f.toFixed(1)}`}
                  </em>
                ) : null}
              </span>
            </div>
            <div className="story" style={{ margin: '2px 0 0' }}>
              {fog ? 'Sin informe. Scoutéalo si quieres saber cómo duele.' : p.note}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function KdaLine({ row }: { row: PlayerGameStats }) {
  return (
    <span className="kda-line">
      <span className="k">{row.kills}</span>
      <span className="sep">/</span>
      <span className="d">{row.deaths}</span>
      <span className="sep">/</span>
      <span className="a">{row.assists}</span>
      <span className="kda-ratio">· {kdaRatio(row.kills, row.deaths, row.assists).toFixed(2)}</span>
    </span>
  )
}

function KdaSide({ rows, potg, flip }: { rows: PlayerGameStats[]; potg?: string; flip?: boolean }) {
  return (
    <div className={`kda-side ${flip ? 'flip' : ''}`}>
      {rows.map((row) => (
        <div key={`${row.team}-${row.playerId}`} className={`kda-row ${row.name === potg ? 'potg' : ''}`}>
          <Avatar name={row.name} role={row.role} year={row.year} teamShort={row.teamShort} compact round />
          <div className="kda-who">
            <span className="kda-role">{row.role}</span>
            <b>{row.name}</b>
            {row.name === potg ? <em>POTG</em> : null}
          </div>
          <KdaLine row={row} />
        </div>
      ))}
    </div>
  )
}

function KdaBoard({
  stats,
  potg,
  leftName,
  rightName,
  caption,
}: {
  stats: PlayerGameStats[]
  potg?: string
  leftName: string
  rightName: string
  caption?: string
}) {
  const left = roleOrderedStats(stats, 'player')
  const right = roleOrderedStats(stats, 'enemy')
  const lk = teamKills(stats, 'player')
  const rk = teamKills(stats, 'enemy')
  return (
    <div className="kda-board">
      <div className="kda-head">
        <span>{leftName}</span>
        <span className="kda-score">
          {lk} – {rk}
        </span>
        <span style={{ textAlign: 'right' }}>{rightName}</span>
      </div>
      {caption ? <div className="kda-caption">{caption}</div> : null}
      <div className="kda-cols">
        <KdaSide rows={left} potg={potg} />
        <KdaSide rows={right} potg={potg} flip />
      </div>
    </div>
  )
}

function LiveTape({
  events,
  result,
  potg,
  killScore,
  stats,
  leftName,
  rightName,
  onDone,
  cta,
}: {
  events: { minute: number; text: string; tone: string }[]
  result: string
  potg: string
  killScore: string
  stats: PlayerGameStats[]
  leftName: string
  rightName: string
  onDone: () => void
  cta: string
}) {
  const [n, setN] = useState(1)
  useEffect(() => {
    if (n >= events.length) return
    const t = window.setTimeout(() => setN((x) => x + 1), 700)
    return () => window.clearTimeout(t)
  }, [n, events.length])
  const shown = events.slice(0, n)
  const done = n >= events.length

  return (
    <div>
      <div className="ticker">
        {shown.map((e, i) => (
          <div key={`${e.minute}-${i}`} className={`event ${e.tone}`}>
            <div className="m">{String(e.minute).padStart(2, '0')}:00</div>
            <div>{e.text}</div>
          </div>
        ))}
      </div>
      {done ? (
        <>
          <p className="lead">
            {result} {killScore} · POTG {potg}
          </p>
          {stats.length ? (
            <KdaBoard stats={stats} potg={potg} leftName={leftName} rightName={rightName} caption="KDA del mapa" />
          ) : null}
          <button className="btn solid" onClick={onDone}>
            {cta}
          </button>
        </>
      ) : (
        <button className="btn ghost" onClick={() => setN(events.length)}>
          Saltar simulación
        </button>
      )}
    </div>
  )
}

function ConfettiBlast({ color }: { color: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let alive = true
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const palette = ['#d4af37', '#f3de8a', '#fff6d8', '#e6c65a', '#ffffff', color || '#3dd68c', '#ffd76a', '#e2012d']

    type Piece = {
      x: number
      y: number
      vx: number
      vy: number
      w: number
      h: number
      rot: number
      vr: number
      color: string
      life: number
      kind: number
    }
    const pieces: Piece[] = []

    const size = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      return { w, h }
    }

    const spawn = (n: number, mode: 'burst' | 'rain') => {
      const { w, h } = size()
      for (let i = 0; i < n; i++) {
        const burst = mode === 'burst'
        const ang = burst ? -Math.PI / 2 + (Math.random() - 0.5) * 2.4 : Math.PI / 2 + (Math.random() - 0.5) * 0.5
        const spd = burst ? 7 + Math.random() * 14 : 1.5 + Math.random() * 3.5
        pieces.push({
          x: burst ? w * (0.28 + Math.random() * 0.44) : Math.random() * w,
          y: burst ? h * 0.18 : -12 - Math.random() * 80,
          vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 3,
          vy: burst ? Math.sin(ang) * spd : spd,
          w: 5 + Math.random() * 9,
          h: 8 + Math.random() * 12,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.35,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          kind: Math.random() > 0.72 ? 1 : 0,
        })
      }
    }

    spawn(150, 'burst')
    spawn(110, 'rain')
    let frame = 0
    let raf = 0
    const tick = () => {
      if (!alive) return
      frame += 1
      if (frame === 22) spawn(90, 'burst')
      if (frame === 55) spawn(70, 'rain')
      if (frame === 110) spawn(50, 'rain')
      const w = window.innerWidth
      const h = window.innerHeight
      ctx.clearRect(0, 0, w, h)
      for (const p of pieces) {
        p.vy += 0.12
        p.vx *= 0.992
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        p.life -= 0.0024
        if (p.life <= 0 || p.y > h + 24) continue
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.color
        if (p.kind === 1) {
          ctx.beginPath()
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        }
        ctx.restore()
      }
      if (frame < 560) raf = window.requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = window.requestAnimationFrame(tick)
    const onResize = () => size()
    window.addEventListener('resize', onResize)
    return () => {
      alive = false
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [color])

  return createPortal(<canvas ref={ref} className="confetti" aria-hidden />, document.body)
}

export function Ending({ state, dispatch }: { state: GameState; dispatch: (a: Action) => void }) {
  const { recordRun } = useAuth()
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (!saved) {
      void recordRun(toRecord(state))
      setSaved(true)
    }
  }, [saved, state, recordRun])
  const champion = state.stage === 'champion'
  const text = shareText(state)
  const roster = rosterList(state)
  const ranked = roster.slice().sort((a, b) => {
    const sa = state.seasonKda[a.id]
    const sb = state.seasonKda[b.id]
    const ra = sa ? kdaRatio(sa.kills, sa.deaths, sa.assists) : 0
    const rb = sb ? kdaRatio(sb.kills, sb.deaths, sb.assists) : 0
    return rb - ra
  })
  const bestId = ranked[0]?.id
  const totals = roster.reduce(
    (acc, p) => {
      const box = state.seasonKda[p.id]
      if (!box) return acc
      acc.kills += box.kills
      acc.deaths += box.deaths
      acc.assists += box.assists
      acc.games = Math.max(acc.games, box.games)
      return acc
    },
    { kills: 0, deaths: 0, assists: 0, games: 0 },
  )

  return (
    <div className={`panel ending ${champion ? 'champion' : 'eliminated'}`}>
      {champion ? <ConfettiBlast color={state.color} /> : null}
      <div className="ending-hero">
        <div className="kicker">{champion ? 'Copa Invictus' : 'Campaña terminada'}</div>
        {champion ? <div className="ending-cup" aria-hidden>🏆</div> : null}
        <h1 className="trophy">
          {champion ? 'CAMPEONES DEL MUNDO' : 'ELIMINADOS'}
        </h1>
        <p className="lead">{state.recap}</p>
        <div className="ending-mvp">
          MVP de Worlds · <b>{state.mvp}</b>
        </div>
      </div>

      <div className={`kda-campaign ${champion ? 'hero' : ''}`}>
        <div className="kicker">Scoreboard de la campaña</div>
        <h2>{champion ? 'El cinco que levantó la copa' : 'KDA de cada uno'}</h2>
        {totals.games > 0 ? (
          <div className="kda-team-total">
            <span>
              {totals.kills}
              <em>K</em>
            </span>
            <span>
              {totals.deaths}
              <em>D</em>
            </span>
            <span>
              {totals.assists}
              <em>A</em>
            </span>
            <span className="kda-team-ratio">
              {kdaRatio(totals.kills, totals.deaths, totals.assists).toFixed(2)} KDA de equipo · {totals.games} mapas
            </span>
          </div>
        ) : null}
        {ROLES.map((role) => {
          const p = roster.find((x) => x.role === role)
          if (!p) return null
          const box = state.seasonKda[p.id]
          const row: PlayerGameStats = {
            playerId: p.id,
            name: p.name,
            role: p.role,
            team: 'player',
            year: p.year,
            teamShort: p.teamShort,
            kills: box?.kills ?? 0,
            deaths: box?.deaths ?? 0,
            assists: box?.assists ?? 0,
          }
          return (
            <div
              key={p.id}
              className={`kda-row ${p.name === state.mvp ? 'potg' : ''} ${p.id === bestId ? 'best' : ''}`}
            >
              <Avatar name={p.name} role={p.role} year={p.year} teamShort={p.teamShort} round compact={!champion} />
              <div className="kda-who">
                <span className="kda-role">{p.role}</span>
                <b>{p.name}</b>
                {p.name === state.mvp ? <em>MVP</em> : p.id === bestId ? <em>mejor KDA</em> : null}
                <span className="kda-games">{box?.games ?? 0} mapas</span>
              </div>
              <KdaLine row={row} />
            </div>
          )
        })}
      </div>

      <RosterDock state={state} />
      <p className="note">{state.path.join(' · ')}</p>
      <pre className="ending-recap">{text}</pre>
      <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
        <CopyTextButton text={text} label="Copiar recap" />
        <button className="btn solid" onClick={() => dispatch({ type: 'TO_HUB' })}>
          Otra campaña
        </button>
      </div>
    </div>
  )
}
