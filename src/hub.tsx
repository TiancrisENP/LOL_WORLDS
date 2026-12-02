import { useEffect, useState } from 'react'
import { accountKind, shouldOfferSignedOutActions, useAuth } from './auth'
import { clubsFromRuns, EXIT_LABEL, EXIT_ORDER, exitOfRecord } from './career'
import { loadClub, saveClub } from './clubStorage'
import { STYLE_LABEL } from './data'
import type { Difficulty, Style } from './types'

const COLORS = ['#c9a227', '#e2012d', '#0ea5e9', '#3dd68c', '#7c3aed', '#ff6600']
const STYLES: Style[] = ['aggressive', 'control', 'carry', 'utility', 'tempo']

export function Hub({
  onStart,
  onCareer,
}: {
  onStart: (v: { name: string; tag: string; color: string; identity: Style; difficulty: Difficulty }) => void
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
  const [difficulty, setDifficulty] = useState<Difficulty>('classic')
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
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="auth-photo" referrerPolicy="no-referrer" decoding="async" />
          ) : null}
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
        <div className="row auth-actions">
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
          Arma un roster imposible, sobrevive el bootcamp y gana Worlds. Cada serie pide una decisión de campamento, un
          draft y una llamada táctica: si te duermes, te echan.
        </p>
        {!open ? (
          <div className="row hub-cta">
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
          [
            'Carrera',
            'Tú eres el jugador: región, draft, Spring, MSI, Summer y Worlds. Decisiones con ruleta de OVR cada dos años; mercado cada cuatro.',
          ],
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
                    type="button"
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
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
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
            <button className="btn solid" onClick={() => onStart({ name, tag, color, identity, difficulty })}>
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
