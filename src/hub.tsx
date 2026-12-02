import { useEffect, useState } from 'react'
import { accountKind, shouldOfferSignedOutActions, useAuth } from './auth'
import { clubsFromRuns, EXIT_LABEL, EXIT_ORDER, exitOfRecord } from './career'
import { loadClub, saveClub } from './clubStorage'
import { STYLE_LABEL } from './data'
import type { Difficulty, Style } from './types'

const COLORS = ['#c9a227', '#e2012d', '#0ea5e9', '#3dd68c', '#7c3aed', '#ff6600']
const COLOR_LABEL: Record<string, string> = {
  '#c9a227': 'Oro',
  '#e2012d': 'Rojo',
  '#0ea5e9': 'Azul',
  '#3dd68c': 'Verde',
  '#7c3aed': 'Violeta',
  '#ff6600': 'Naranja',
}
const STYLES: Style[] = ['aggressive', 'control', 'carry', 'utility', 'tempo']
const RITES = ['Draft', 'Coach', 'Bootcamp', 'Parche', 'Serie', 'Copa']

export function Hub({
  onStart,
  onCareer,
  onNewCareer,
  onContinueCampaign,
  careerSave = false,
  campaignSave = false,
  campaignStage,
}: {
  onStart: (v: { name: string; tag: string; color: string; identity: Style; difficulty: Difficulty }) => void
  onCareer: () => void
  onNewCareer?: () => void
  onContinueCampaign?: () => void
  careerSave?: boolean
  campaignSave?: boolean
  campaignStage?: string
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

      <div className="hub-cta-row">
        <button className={careerSave ? 'btn solid' : 'btn ghost'} onClick={() => onCareer()}>
          Simulador de carrera
        </button>
        {careerSave ? (
          <button className="btn ghost" onClick={() => onNewCareer?.()}>
            Nueva carrera
          </button>
        ) : null}
        {campaignSave ? (
          <button className="btn solid" onClick={() => onContinueCampaign?.()}>
            Continuar campaña
          </button>
        ) : (
          <a className="btn ghost" href="#hub-campaign-title">
            Nueva campaña
          </a>
        )}
      </div>

      <div className="hub-desk">
        <section className="hub-portal hub-portal-career" aria-labelledby="hub-career-title">
          <img className="hub-portal-cover" src="/hub-career.jpg" alt="" decoding="async" draggable={false} />
          <div className="hub-portal-body">
            <div className="kicker">Carrera</div>
            <h2 id="hub-career-title">Simulador de carrera</h2>
            <p className="lead">
              {careerSave
                ? 'Tienes una temporada guardada. Continúa donde la dejaste o empieza otra desde cero.'
                : 'Tú eres el jugador: región, lane, Spring, MSI, Summer y Worlds.'}
            </p>
            <div className="career-grid hub-career-stats">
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
            <div className="hub-career-actions">
              <button
                className={careerSave ? 'btn solid hub-career-cta' : 'btn ghost hub-career-cta'}
                onClick={() => onCareer()}
              >
                {careerSave ? 'Continuar temporada' : 'Entrar al circuito'}
              </button>
              {careerSave ? (
                <button className="btn ghost hub-career-cta" onClick={() => onNewCareer?.()}>
                  Nueva carrera
                </button>
              ) : null}
            </div>
          </div>
        </section>

        <section className="hub-portal hub-portal-campaign" aria-labelledby="hub-campaign-title">
          <img className="hub-portal-cover" src="/hub-campaign.png" alt="" decoding="async" draggable={false} />
          <div className="hub-portal-body">
            <div className="kicker">Campaña GM</div>
            <h2 id="hub-campaign-title">{campaignSave ? 'Campaña Worlds' : 'Nueva campaña'}</h2>
            <p className="lead">
              {campaignSave
                ? `Tienes una campaña guardada${campaignStage ? ` · ${campaignStage}` : ''}. Continúa el draft o empieza otra desde cero.`
                : 'Arma el roster, sobrevive el bootcamp y lleva el club a Worlds.'}
            </p>
            {campaignSave ? (
              <div className="hub-career-actions" style={{ marginBottom: 16 }}>
                <button className="btn solid hub-career-cta" onClick={() => onContinueCampaign?.()}>
                  Continuar campaña
                </button>
              </div>
            ) : null}
            <div className="form">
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
                    aria-label={COLOR_LABEL[c] ?? c}
                    aria-pressed={color === c}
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
            </label>
            <p className="note">
              {difficulty === 'veteran'
                ? 'Veterano no toca a tu roster: multiplica las stats del rival (hasta +12%, más en playoffs) y te saca sus versiones más fuertes. A cambio hay menos rerolls y un solo timeout.'
                : difficulty === 'chaos'
                  ? 'Caos sube un poco a los rivales y ensancha la lotería de cada mapa: más throws, steals y comebacks.'
                  : 'Clásico es el Worlds de exhibición: rivales creíbles, 3 rerolls y 2 timeouts para corregir.'}
            </p>
            <button className="btn solid" onClick={() => onStart({ name, tag, color, identity, difficulty })}>
              {campaignSave ? 'Nueva campaña' : 'Entrar al draft'}
            </button>
            </div>
          </div>
        </section>
      </div>

      <div className="rite-strip" aria-label="Rito de la campaña">
        {RITES.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 8 }}>
        <div className="kicker">Salón de la fama</div>
        <h2>{user ? 'Tu carrera' : 'Campañas en este navegador'}</h2>
        {clubs.length > 0 ? (
          <>
            <p className="lead" style={{ marginBottom: 0 }}>
              Nombres de club que ya has usado. Tócalos para cargarlos en la campaña.
            </p>
            <div className="club-row">
              {clubs.map((club) => (
                <button
                  key={`${club.tag}-${club.name}`}
                  className={`club-chip ${club.name === name && club.tag === tag ? 'on' : ''}`}
                  onClick={() => {
                    setName(club.name)
                    setTag(club.tag)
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
