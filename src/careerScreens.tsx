import { useEffect, useState, type CSSProperties } from 'react'
import {
  CAREER_CLUBS,
  CAREER_REGIONS,
  CAREER_STATS,
  CLUB_ROLE_LABEL,
  STAT_LABEL,
  careerBlueSide,
  careerOvr,
  careerOppSide,
  careerRail,
  careerRecapText,
  careerSummary,
  careerTotals,
  chancePct,
  clubRoleOf,
  outcomeTone,
  ovrDeltaLabel,
  msiQualifyHint,
  ovrLabel,
  perfPct,
  seasonPerformance,
  seriesNeed,
  swissRecord,
  worldsQualifyHint,
  sliceLayout,
  spinToDeg,
  wheelGradient,
  type CareerAction,
  type CareerClub,
  type CareerDecision,
  type CareerPlan,
  type CareerState,
  type CupCue,
  type SeasonLog,
  type SpinCue,
  type WorldsSeries,
} from './careerSim'
import { applyRosterNames, prefetchClubRosters, useClubRoster } from './clubRoster'
import { cupImage, cupKindClass } from './cups'
import { REGION_LABEL, ROLE_LABEL, ROLES, STYLE_LABEL } from './data'
import { Avatar, CopyTextButton, Crest, RiftMap, RolePickMap, useRiftClash } from './ui'
import type { Region, Role, Style } from './types'

const STYLES: Style[] = ['aggressive', 'control', 'carry', 'utility', 'tempo']
const PLANS: { id: CareerPlan; title: string; blurb: string }[] = [
  { id: 'early', title: 'Snowball temprano', blurb: 'Invade y cierra antes del 25.' },
  { id: 'scaling', title: 'Scale y teamfight', blurb: 'Cedes early, ganas el 5v5.' },
  { id: 'flex', title: 'Flex y caos', blurb: 'El rival no sabe quién escala.' },
]

function yearsHere(state: CareerState) {
  if ((state.yearsAtClub ?? 0) > 0) return state.yearsAtClub
  const short = state.club?.short
  if (!short) return 1
  const logs = [...state.history]
  if (state.lastSeason && !logs.some((h) => h.year === state.lastSeason!.year)) logs.push(state.lastSeason)
  return Math.max(1, logs.filter((h) => h.orgShort === short).length)
}

function YouCard({ state }: { state: CareerState }) {
  const you = state.you
  if (!you) return null
  return (
    <div className="career-you">
      <Avatar name={you.name} role={you.role} year={state.year} teamShort={state.club?.short} round />
      <div>
        <div className="kicker">
          {state.club
            ? `${state.club.short} · ${CLUB_ROLE_LABEL[clubRoleOf(careerOvr(you), state.club)]} · ${yearsHere(state)}º año · #${state.jersey}`
            : `#${state.jersey}`}{' '}
          · {state.age} años · {state.year}
          {state.onLoan ? ' · cesión' : ''}
        </div>
        <h3>
          {you.name} <span className="meta">{ROLE_LABEL[you.role]}</span>
        </h3>
        <div className="career-ovr">
          <b>{ovrLabel(careerOvr(you))}</b>
          <span>
            OVR
            {state.lastSeason && state.lastSeason.performance
              ? ` · rend ${perfPct(state.lastSeason)}%`
              : ''}
            {state.lastSeason && Math.abs(state.lastSeason.ovrDelta) >= 0.5
              ? ` · ${state.lastSeason.ovrDelta >= 0 ? '+' : ''}${state.lastSeason.ovrDelta.toFixed(0)}`
              : ''}
          </span>
        </div>
      </div>
    </div>
  )
}

function cupHeadline(cue: CupCue) {
  if (cue.kind === 'worlds') return '¡Ganaste Worlds!'
  if (cue.kind === 'msi') return '¡Ganaste el MSI!'
  return `¡Ganaste ${cue.name}!`
}

function cupBlurb(cue: CupCue) {
  if (cue.kind === 'worlds') return 'Campeón del Mundo. La Summoner’s Cup es tuya.'
  if (cue.kind === 'msi') return 'Campeón del Mid-Season Invitational.'
  return `Campeón de ${cue.name}.`
}

function CupFanfare({ cue, onDone }: { cue: CupCue; onDone: () => void }) {
  return (
    <div className={`cup-fanfare ${cue.kind}`} role="dialog" aria-modal aria-labelledby="cup-fanfare-title">
      <div className="cup-fanfare-bits" aria-hidden>
        {Array.from({ length: 32 }, (_, i) => (
          <i key={i} style={{ '--i': i } as CSSProperties} />
        ))}
      </div>
      <div className="cup-fanfare-card">
        <div className="kicker">
          {cue.year} · {cue.org}
        </div>
        <img className="cup-fanfare-img" src={cupImage(cue.name)} alt="" decoding="async" />
        <h2 id="cup-fanfare-title">{cupHeadline(cue)}</h2>
        <p className="lead">{cupBlurb(cue)}</p>
        <button className="btn solid" onClick={onDone}>
          Seguir
        </button>
      </div>
    </div>
  )
}

function TitleMini({ name }: { name: string }) {
  return (
    <span className={`ct-cup ${cupKindClass(name)}`} title={name}>
      <img src={cupImage(name)} alt={name} loading="lazy" decoding="async" />
    </span>
  )
}

function TitleIcons({ names }: { names: string[] }) {
  if (!names.length) return <span className="ct-cups empty" />
  return (
    <span className="ct-cups">
      {names.map((n, i) => (
        <TitleMini key={`${n}-${i}`} name={n} />
      ))}
    </span>
  )
}

function ClubCell({ name, short, color }: { name: string; short: string; color: string }) {
  return (
    <div className="ct-club">
      <Crest short={short} color={color} name={name} compact />
      <span>{name}</span>
    </div>
  )
}

function CareerTable({ state }: { state: CareerState }) {
  const start = 18
  const end = state.retireAge
  const byAge = new Map<number, SeasonLog>()
  for (const h of state.history) byAge.set(h.age, h)
  if (state.lastSeason && !byAge.has(state.lastSeason.age)) byAge.set(state.lastSeason.age, state.lastSeason)
  const totals = careerTotals(state.history)
  const ages = Array.from({ length: end - start + 1 }, (_, i) => start + i)
  const liveOvr = state.you ? ovrLabel(careerOvr(state.you)) : 0

  return (
    <div className="ct">
      <div className="ct-head">
        <span>Edad</span>
        <span>Club</span>
        <span>OVR</span>
        <span>PJ</span>
        <span>K</span>
        <span>D</span>
        <span>A</span>
        <span>Títulos</span>
      </div>
      {ages.map((age) => {
        const log = byAge.get(age)
        const isNow = age === state.age && state.stage !== 'retired'
        if (log) {
          return (
            <div key={age} className={`ct-row ${isNow ? 'now' : 'done'}`}>
              <span className="ct-age">{age}</span>
              <ClubCell name={log.org} short={log.orgShort} color={log.orgColor} />
              <span className="ct-ovr-wrap">
                <span className="ct-ovr">{ovrLabel(log.ovr)}</span>
                {Math.abs(log.ovrDelta) >= 0.5 ? (
                  <em className={log.ovrDelta >= 0 ? 'up' : 'down'}>
                    {log.ovrDelta >= 0 ? '+' : ''}
                    {log.ovrDelta.toFixed(0)}
                  </em>
                ) : null}
                {log.performance ? <span className="ct-perf">{perfPct(log)}%</span> : null}
                {log.luck && Math.abs(log.luck) >= 2 ? (
                  <span className={`ct-luck ${log.luck > 0 ? 'up' : 'down'}`}>
                    {log.luck > 0 ? 'suerte' : 'mala suerte'}
                  </span>
                ) : null}
              </span>
              <span className="ct-stat pj">{log.games}</span>
              <span className="ct-stat">{log.kills}</span>
              <span className="ct-stat">{log.deaths}</span>
              <span className="ct-stat">{log.assists}</span>
              <TitleIcons names={log.titles} />
            </div>
          )
        }
        if (isNow) {
          const club = state.club
          const choosing = state.stage === 'offer' || !club
          return (
            <div key={age} className="ct-row now pending">
              <span className="ct-age">{age}</span>
              {choosing || !club ? (
                <div className="ct-club muted">
                  <span className="ct-q">?</span>
                  Eligiendo club…
                </div>
              ) : (
                <ClubCell name={club.name} short={club.short} color={club.color} />
              )}
              <span className="ct-ovr">{liveOvr}</span>
              <span className="ct-stat"> </span>
              <span className="ct-stat"> </span>
              <span className="ct-stat"> </span>
              <span className="ct-stat"> </span>
              <span className="ct-cups empty" />
            </div>
          )
        }
        return (
          <div key={age} className="ct-row ghost">
            <span className="ct-age dim">{age}</span>
          </div>
        )
      })}
      <div className="ct-foot">
        <span className="ct-nation">{REGION_LABEL[state.region]}</span>
        <span className="ct-foot-stats">
          <b>{totals.games}</b> PJ · <b>{totals.kills}</b> K · <b>{totals.deaths}</b> D · <b>{totals.assists}</b> A
        </span>
      </div>
    </div>
  )
}

function Rail({ stage }: { stage: CareerState['stage'] }) {
  const steps: CareerState['stage'][] = ['create', 'legends', 'offer', 'spring', 'msi', 'summer', 'worlds', 'decision', 'retired']
  return (
    <div className="phase-rail">
      {steps.map((id) => (
        <div key={id} className={`phase-pill ${stage === id ? 'on' : ''}`}>
          {careerRail(id)}
        </div>
      ))}
    </div>
  )
}

function Create({ dispatch }: { dispatch: (a: CareerAction) => void }) {
  const [name, setName] = useState('Rookie')
  const [role, setRole] = useState<Role>('MID')
  const [region, setRegion] = useState<Region>('LCK')
  const [style, setStyle] = useState<Style>('carry')
  const [jersey, setJersey] = useState(7)
  return (
    <div className="panel">
      <div className="kicker">Simulador de carrera</div>
      <h2>Tu carta, tu región, tu lane</h2>
      <p className="lead">
        Empiezas a los 18. Robas stats a cinco leyendas: eso es tu perfil, sin techo. Subir OVR cuesta: rendimiento y
        decisiones con ruleta (subes o bajas). El club carga la liga. Decisiones cada dos años; mercado cada cuatro.
      </p>
      <div className="form" style={{ marginTop: 16 }}>
        <div className="grid-2">
          <label>
            Nombre
            <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Número
            <input
              type="number"
              min={0}
              max={99}
              value={jersey}
              onChange={(e) => setJersey(Number(e.target.value) || 0)}
            />
          </label>
        </div>
        <div className="role-pick-block">
          <div className="kicker">Posición</div>
          <p className="note">Toca tu lane en el mapa. Ahora: {ROLE_LABEL[role]}.</p>
          <div className="rift-wrap">
            <RolePickMap value={role} onChange={setRole} />
          </div>
        </div>
        <label>
          Región
          <select value={region} onChange={(e) => setRegion(e.target.value as Region)}>
            {CAREER_REGIONS.map((r) => (
              <option key={r} value={r}>
                {REGION_LABEL[r]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Estilo
          <select value={style} onChange={(e) => setStyle(e.target.value as Style)}>
            {STYLES.map((s) => (
              <option key={s} value={s}>
                {STYLE_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
        <button
          className="btn solid"
          onClick={() => dispatch({ type: 'CREATE', name, role, region, style, jersey })}
        >
          Ir al draft de leyendas
        </button>
      </div>
    </div>
  )
}

function Legends({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const legend = state.legends[state.legendIndex]
  const taken = new Set(CAREER_STATS.filter((k) => state.stolen[k] != null))
  if (!legend) return null
  return (
    <div className="panel">
      <div className="kicker">
        Draft de leyendas · {state.legendIndex + 1}/5
      </div>
      <h2>Roba un stat a {legend.name}</h2>
      <p className="lead">
        {legend.teamShort} {legend.year} · {ROLE_LABEL[legend.role]}. Un atributo por leyenda, sin repetir casilla. Eso
        es tu base y cómo creces: no hay techo. Lo que robes alto sigue subiendo más.
      </p>
      <div className="career-legend">
        <Avatar name={legend.name} role={legend.role} year={legend.year} teamShort={legend.teamShort} />
        <div>
          <h3>{legend.name}</h3>
          <p className="note">{legend.note}</p>
          <div className="grid-2" style={{ marginTop: 12 }}>
            {CAREER_STATS.map((k) => (
              <button
                key={k}
                className="choice"
                disabled={taken.has(k)}
                onClick={() => dispatch({ type: 'STEAL', stat: k })}
              >
                <b>
                  {STAT_LABEL[k]} · {Math.round(legend[k])}
                </b>
                <p className="note">{taken.has(k) ? 'Casilla llena' : 'Robar este stat'}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="stolen-row">
        {CAREER_STATS.map((k) => (
          <span key={k} className={`chip ${state.stolen[k] != null ? 'on' : ''}`}>
            {STAT_LABEL[k]} {state.stolen[k] ?? '—'}
          </span>
        ))}
      </div>
    </div>
  )
}

function Offer({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  useEffect(() => {
    void prefetchClubRosters(state.offers)
  }, [state.offers])
  return (
    <div className="panel">
      <YouCard state={state} />
      <CareerTable state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        Draft de cantera
      </div>
      <h2>Tres clubes te quieren</h2>
      <p className="note">Plantillas actuales de Leaguepedia, wiki de fans. No es un dato oficial.</p>
      <div className="grid-3" style={{ marginTop: 12 }}>
        {state.offers.map((c) => (
          <ClubOffer
            key={c.id}
            club={c}
            ovr={state.you ? careerOvr(state.you) : 64}
            onPick={() => dispatch({ type: 'ACCEPT_CLUB', id: c.id })}
          />
        ))}
      </div>
    </div>
  )
}

function ClubRosterLine({ club }: { club: CareerClub }) {
  const roster = useClubRoster(club)
  return (
    <div className="club-roster">
      {ROLES.map((role) => (
        <span key={role} className="club-roster-slot">
          {roster?.[role] ? (
            <Avatar name={roster[role]!} role={role} teamShort={club.short} compact round />
          ) : (
            <span className="club-roster-empty">{role}</span>
          )}
          <b>{roster?.[role] ?? '—'}</b>
        </span>
      ))}
    </div>
  )
}

function ClubOffer({ club, ovr, onPick }: { club: CareerClub; ovr: number; onPick: () => void }) {
  const slot = CLUB_ROLE_LABEL[clubRoleOf(ovr, club)]
  return (
    <button className="choice" onClick={onPick}>
      <div className="kicker">
        {REGION_LABEL[club.region]} · {club.tier === 'elite' ? 'Élite' : club.tier === 'mid' ? 'Playoffs' : 'Cantera'} · {slot}
      </div>
      <h3>{club.name}</h3>
      <p className="note">
        {club.short} · plantilla {club.power} · rol previsto {slot.toLowerCase()}
      </p>
      <ClubRosterLine club={club} />
    </button>
  )
}

function SeasonDesk({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const you = state.you
  const live = useClubRoster(state.club)
  if (!you || !state.club) return null
  const spring = state.stage === 'spring' || state.stage === 'season'
  const last = state.lastSeason
  const midYear = last && last.year === state.year && last.performance === 0
  const livePct = midYear ? Math.round(seasonPerformance(state, last) * 100) : null
  const blue = applyRosterNames(live, careerBlueSide(state), you, state.club, state.year)
  return (
    <div className="panel">
      <YouCard state={state} />
      <div className="rift-wrap match">
        <RiftMap blue={blue} size="md" youId={you.id} />
        <div className="rift-legend">
          <span className="blue">{state.club.short} · plantilla actual</span>
        </div>
      </div>
      <CareerTable state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        {spring ? `${state.region} Spring ${state.year}` : `${state.region} Summer ${state.year}`}
      </div>
      <h2>{spring ? 'Simula el split de primavera' : 'Simula el split de verano'}</h2>
      <p className="lead">
        {spring
          ? `18 partidas de liga. ${msiQualifyHint()} El OVR se cierra al terminar el año, según el % de rendimiento.`
          : `Spring fue ${last?.spring.finish ?? '—'}${last?.msi ? ` · MSI ${last.msi}` : ''}${livePct != null ? ` · rend ${livePct}%` : ''}. ${worldsQualifyHint(state.region)}`}
      </p>
      <div className="row" style={{ marginTop: 14 }}>
        <button
          className="btn solid"
          onClick={() => dispatch({ type: 'SIM_SPLIT', stage: spring ? 'spring' : 'summer' })}
        >
          Simular {spring ? 'Spring' : 'Summer'} {state.year}
        </button>
        {state.age >= 27 ? (
          <button className="btn ghost" onClick={() => dispatch({ type: 'RETIRE' })}>
            Colgar el periférico
          </button>
        ) : null}
      </div>
    </div>
  )
}

function SeriesPath({ list, index }: { list: WorldsSeries[]; index: number }) {
  return (
    <div className="series-path">
      {list.map((s, i) => (
        <span
          key={s.id}
          className={`series-chip ${s.result === 'win' ? 'win' : s.result === 'loss' ? 'loss' : i === index ? 'on' : ''}`}
        >
          {s.label}
          {s.result ? ` ${s.playerScore}-${s.enemyScore}` : i === index ? ' · ahora' : ''}
        </span>
      ))}
    </div>
  )
}

function IntlDesk({
  state,
  dispatch,
  kind,
}: {
  state: CareerState
  dispatch: (a: CareerAction) => void
  kind: 'msi' | 'worlds'
}) {
  const { clash, play, busy } = useRiftClash()
  const list = kind === 'msi' ? state.msi : state.worlds
  const index = kind === 'msi' ? state.msiIndex : state.worldsIndex
  const series = list[index] ?? null
  const oppClub =
    (series &&
      (CAREER_CLUBS.find((c) => c.short === series.oppShort) ??
        CAREER_CLUBS.find((c) => c.name === series.opponent))) ||
    null
  const liveBlue = useClubRoster(state.club)
  const liveRed = useClubRoster(oppClub)
  if (!series) return null
  const need = seriesNeed(series)
  const mapNo = series.playerScore + series.enemyScore + 1
  const swiss = kind === 'worlds' ? swissRecord(list) : null
  const blue = applyRosterNames(liveBlue, careerBlueSide(state), state.you, state.club, state.year)
  const red = applyRosterNames(liveRed, careerOppSide(series, state.year), null, oppClub, state.year)
  const playMap = (plan: CareerPlan) => {
    play(() =>
      dispatch({
        type: 'PLAY_MAP',
        plan,
        seriesId: series.id,
        map: series.playerScore + series.enemyScore,
      }),
    )
  }
  return (
    <div className="panel">
      <YouCard state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        {kind === 'msi' ? 'MSI' : 'Worlds'} {state.year}
        {swiss && series.id.startsWith('swiss') ? ` · Swiss ${swiss.wins}-${swiss.losses}` : ''}
      </div>
      <h2>
        {series.label} vs {series.opponent}
      </h2>
      <p className="lead">
        Bo{series.bestOf} · mapa {mapNo} · primero a {need}. El plan vale para este mapa, no para toda la serie.
        {series.id.startsWith('swiss')
          ? ' Swiss: 3 victorias a cuartos, 3 derrotas fuera. El 2-2 es Bo3.'
          : ''}
      </p>
      <SeriesPath list={list} index={index} />
      <div className="scoreboard">
        <div>
          <div className="meta">{state.club?.short}</div>
          <div className="score">{series.playerScore}</div>
        </div>
        <div className="vs">VS</div>
        <div style={{ textAlign: 'right' }}>
          <div className="meta">{series.oppShort}</div>
          <div className="score">{series.enemyScore}</div>
        </div>
      </div>
      <div className="rift-wrap match">
        <RiftMap
          blue={blue}
          red={red}
          size="lg"
          clash={clash}
          youId={state.you?.id}
        />
        <div className="rift-legend">
          <span className="blue">{state.club?.short ?? 'Tú'} · azul</span>
          <span className="red">{series.oppShort} · rojo</span>
        </div>
      </div>
      <div className="grid-3">
        {PLANS.map((p) => (
          <button
            key={p.id}
            className="choice"
            disabled={busy}
            onClick={() => playMap(p.id)}
          >
            <h3>{p.title}</h3>
            <p className="note">{busy ? 'Enfrentamiento en el mapa…' : p.blurb}</p>
          </button>
        ))}
      </div>
      <CareerTable state={state} />
    </div>
  )
}

function OddsBar({ decision }: { decision: CareerDecision }) {
  return (
    <div className="ovr-odds">
      {decision.outcomes.map((o, i) => (
        <span key={i} className={outcomeTone(o.ovr)}>
          {chancePct(o.chance)}% {ovrDeltaLabel(o.ovr)}
        </span>
      ))}
    </div>
  )
}

function OvrRoulette({ cue, onDone }: { cue: SpinCue; onDone: () => void }) {
  const [phase, setPhase] = useState<'wind' | 'spin' | 'land'>('wind')
  const hit = cue.outcomes[cue.index]
  const delta = cue.after - cue.before
  const tone = outcomeTone(hit?.ovr ?? delta)
  const deg = spinToDeg(cue.outcomes, cue.index)
  const layout = sliceLayout(cue.outcomes)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setPhase('land')
      return
    }
    const start = window.requestAnimationFrame(() => setPhase('spin'))
    const done = window.setTimeout(() => setPhase('land'), 2600)
    return () => {
      window.cancelAnimationFrame(start)
      window.clearTimeout(done)
    }
  }, [])

  return (
    <div className={`ovr-spin ${tone}`} role="dialog" aria-modal aria-labelledby="ovr-spin-title">
      <div className="ovr-spin-card">
        <div className="kicker">{cue.title}</div>
        <h2 id="ovr-spin-title">{phase === 'land' ? cue.recap : 'La ruleta gira…'}</h2>
        <div className="ovr-wheel-wrap">
          <i className="ovr-pointer" aria-hidden />
          <div
            className={`ovr-wheel ${phase === 'wind' ? '' : 'go'}`}
            style={{
              background: wheelGradient(cue.outcomes),
              transform: phase === 'wind' ? 'rotate(0deg)' : `rotate(${deg}deg)`,
              transition:
                phase === 'wind'
                  ? 'none'
                  : 'transform 2.5s cubic-bezier(0.12, 0.78, 0.08, 1)',
            }}
          />
          <div className={`ovr-hub ${phase === 'land' ? tone : ''}`}>
            {phase === 'land' ? ovrDeltaLabel(hit?.ovr ?? delta) : '·'}
          </div>
        </div>
        <div className="ovr-odds ovr-odds-legend">
          {layout.map((s, i) => (
            <span key={i} className={`${s.tone} ${i === cue.index && phase === 'land' ? 'hit' : ''}`}>
              {chancePct(s.chance)}% {ovrDeltaLabel(s.ovr)}
            </span>
          ))}
        </div>
        {phase === 'land' ? (
          <>
            <p className={`lead ovr-spin-result ${tone}`}>
              OVR {cue.before} → {cue.after}
            </p>
            <button className="btn solid" onClick={onDone}>
              Seguir
            </button>
          </>
        ) : (
          <p className="note">Solo dos caras: subes o bajas. Las % ya las viste.</p>
        )}
      </div>
    </div>
  )
}

function DecisionDesk({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const last = state.lastSeason
  const market = state.transferOffers.length > 0
  const ovr = state.you ? careerOvr(state.you) : 64
  const picking = !market && (state.decisionOptions.length > 0 || !!state.spinCue)
  return (
    <div className="panel">
      <YouCard state={state} />
      <CareerTable state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        {market ? `Ventana de traspasos ${last?.year ?? state.year}` : `Parada ${last?.year ?? state.year}`}
      </div>
      <h2>{market ? 'Puedes moverte o quedarte' : last ? `${last.orgShort}: ${last.summer.finish}` : 'Off-season'}</h2>
      {last ? (
        <p className="lead">
          Spring {last.spring.finish} · MSI {last.msi ?? '—'} · Summer {last.summer.finish} · Worlds {last.worlds}
          {last.performance ? ` · rend ${perfPct(last)}%` : ''}
          {last.ovrDelta >= 0 ? ` · OVR +${last.ovrDelta.toFixed(0)}` : ` · OVR ${last.ovrDelta.toFixed(0)}`}
        </p>
      ) : null}
      <p className="note">
        {market
          ? 'Ofertas del mismo nivel. Quedarte también cuenta. El mercado abre cada cuatro años; después tiras la ruleta de OVR.'
          : 'Tres decisiones. Cada ruleta solo sube o baja OVR.'}
      </p>
      {market ? (
        <div className="grid-3" style={{ marginTop: 12 }}>
          {state.transferOffers.map((c) => (
            <ClubOffer
              key={c.id}
              club={c}
              ovr={ovr}
              onPick={() => dispatch({ type: 'ACCEPT_TRANSFER', id: c.id })}
            />
          ))}
        </div>
      ) : (
        <div className="grid-3" style={{ marginTop: 12 }}>
          {state.decisionOptions.map((d) => (
            <button key={d.id} className="choice ovr-choice" onClick={() => dispatch({ type: 'DECIDE', id: d.id })}>
              <h3>{d.title}</h3>
              <p className="note">{d.blurb}</p>
              <OddsBar decision={d} />
            </button>
          ))}
        </div>
      )}
      <div className="row" style={{ marginTop: 16 }}>
        {picking ? null : (
          <button className="btn solid" onClick={() => dispatch({ type: 'STAY' })}>
            Seguir en {state.club?.short}
          </button>
        )}
        {state.age >= 26 ? (
          <button className="btn ghost" onClick={() => dispatch({ type: 'RETIRE' })}>
            Retirarme
          </button>
        ) : null}
      </div>
    </div>
  )
}

function RecapStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="career-stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  )
}

function PalmaresList({
  title,
  items,
  kind,
}: {
  title: string
  items: { year: number; name: string; org: string }[]
  kind: 'worlds' | 'msi' | 'split'
}) {
  return (
    <div className="palmares-block">
      <div className="kicker">
        {title} · {items.length}
      </div>
      {items.length ? (
        <ul className="palmares">
          {items.map((t, i) => (
            <li key={`${t.name}-${t.year}-${i}`}>
              <TitleMini name={kind === 'worlds' ? 'Worlds' : kind === 'msi' ? 'MSI' : t.name} />
              <b>{t.year}</b>
              <span>{t.name}</span>
              <em>{t.org}</em>
            </li>
          ))}
        </ul>
      ) : (
        <p className="note palmares-empty">Sin títulos</p>
      )}
    </div>
  )
}

function Retired({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const you = state.you
  const recap = careerSummary(state)
  const text = careerRecapText(state)
  const legend = recap.worlds.length >= 1
  return (
    <div className={`panel ending career-end ${legend ? 'champion' : ''}`}>
      <div className="career-end-hero">
        <div className="kicker">Fin de carrera · {recap.fromYear}–{recap.toYear}</div>
        {legend ? (
          <div className="ending-cup" aria-hidden>
            <img src={cupImage('Worlds')} alt="" decoding="async" />
          </div>
        ) : null}
        <h2>{state.verdict}</h2>
        <p className="lead">
          {you?.name} · {you ? ROLE_LABEL[you.role] : ''} · {REGION_LABEL[state.region]} · #{state.jersey}
        </p>
        <YouCard state={state} />
      </div>

      <div className="career-statgrid">
        <RecapStat value={String(recap.years)} label="Temporadas" />
        <RecapStat value={String(recap.peak)} label="Pico OVR" />
        <RecapStat value={recap.kda.toFixed(2)} label="KDA" />
        <RecapStat value={String(recap.games)} label="Partidas" />
        <RecapStat value={`${recap.kills}/${recap.deaths}/${recap.assists}`} label="K / D / A" />
        <RecapStat value={String(recap.worlds.length)} label="Worlds" />
        <RecapStat value={String(recap.msi.length)} label="MSI" />
        <RecapStat value={String(recap.splits.length)} label="Splits" />
      </div>

      <div className="career-intl">
        <div>
          <div className="kicker">Worlds</div>
          <p>
            {recap.worldsApps} veces · mejor {recap.worldsBest ?? 'no clasificó'}
          </p>
        </div>
        <div>
          <div className="kicker">MSI</div>
          <p>
            {recap.msiApps} veces · mejor {recap.msiBest ?? 'no clasificó'}
          </p>
        </div>
        <div>
          <div className="kicker">Mejor año</div>
          <p>
            {recap.bestYear
              ? `${recap.bestYear.year} ${recap.bestYear.orgShort} · ${ovrLabel(recap.bestYear.ovr)} OVR`
              : '—'}
          </p>
        </div>
      </div>

      <h3 className="career-end-title">Palmarés</h3>
      <div className="palmares-grid">
        <PalmaresList title="Worlds" items={recap.worlds} kind="worlds" />
        <PalmaresList title="MSI" items={recap.msi} kind="msi" />
        <PalmaresList title="Ligas" items={recap.splits} kind="split" />
      </div>

      <h3 className="career-end-title">Clubes</h3>
      <div className="career-clubs">
        {recap.clubs.map((c) => (
          <div key={c.short} className="career-club-chip">
            <Crest short={c.short} color={c.color} name={c.name} compact />
            <span>
              {c.name} · {c.years} {c.years === 1 ? 'año' : 'años'}
            </span>
          </div>
        ))}
      </div>

      <h3 className="career-end-title">Temporada a temporada</h3>
      <CareerTable state={state} />

      <div className="row" style={{ marginTop: 16 }}>
        <CopyTextButton text={text} label="Copiar resumen" />
        <button className="btn solid" onClick={() => dispatch({ type: 'BEGIN' })}>
          Nueva carrera
        </button>
      </div>
    </div>
  )
}

export function CareerMode({
  state,
  dispatch,
}: {
  state: CareerState
  dispatch: (a: CareerAction) => void
}) {
  return (
    <>
      {state.cupCue ? (
        <CupFanfare cue={state.cupCue} onDone={() => dispatch({ type: 'DISMISS_CUP' })} />
      ) : null}
      {state.spinCue ? (
        <OvrRoulette cue={state.spinCue} onDone={() => dispatch({ type: 'DISMISS_SPIN' })} />
      ) : null}
      <Rail stage={state.stage} />
      {state.stage === 'create' ? <Create dispatch={dispatch} /> : null}
      {state.stage === 'legends' ? <Legends state={state} dispatch={dispatch} /> : null}
      {state.stage === 'offer' ? <Offer state={state} dispatch={dispatch} /> : null}
      {state.stage === 'season' || state.stage === 'spring' || state.stage === 'summer' ? (
        <SeasonDesk state={state} dispatch={dispatch} />
      ) : null}
      {state.stage === 'msi' ? <IntlDesk state={state} dispatch={dispatch} kind="msi" /> : null}
      {state.stage === 'worlds' ? <IntlDesk state={state} dispatch={dispatch} kind="worlds" /> : null}
      {state.stage === 'decision' ? <DecisionDesk state={state} dispatch={dispatch} /> : null}
      {state.stage === 'retired' ? <Retired state={state} dispatch={dispatch} /> : null}
    </>
  )
}
