import { useState } from 'react'
import {
  CAREER_REGIONS,
  CAREER_STATS,
  STAT_LABEL,
  careerOvr,
  careerRail,
  careerTotals,
  ovrLabel,
  type CareerAction,
  type CareerClub,
  type CareerPlan,
  type CareerState,
  type SeasonLog,
} from './careerSim'
import { REGION_LABEL, ROLE_LABEL, ROLES, STYLE_LABEL } from './data'
import { Avatar, Crest } from './ui'
import type { Region, Role, Style } from './types'

const STYLES: Style[] = ['aggressive', 'control', 'carry', 'utility', 'tempo']
const PLANS: { id: CareerPlan; title: string; blurb: string }[] = [
  { id: 'early', title: 'Snowball temprano', blurb: 'Invade y cierra antes del 25.' },
  { id: 'scaling', title: 'Scale y teamfight', blurb: 'Cedes early, ganas el 5v5.' },
  { id: 'flex', title: 'Flex y caos', blurb: 'El rival no sabe quién escala.' },
]

function YouCard({ state }: { state: CareerState }) {
  const you = state.you
  if (!you) return null
  return (
    <div className="career-you">
      <Avatar name={you.name} role={you.role} year={state.year} teamShort={state.club?.short} round />
      <div>
        <div className="kicker">
          {state.club ? `${state.club.short} · #${state.jersey}` : `#${state.jersey}`} · {state.age} años · {state.year}
        </div>
        <h3>
          {you.name} <span className="meta">{ROLE_LABEL[you.role]}</span>
        </h3>
        <div className="career-ovr">
          <b>{ovrLabel(careerOvr(you))}</b>
          <span>
            OVR · techo {state.potential}
            {state.lastSeason && Math.abs(state.lastSeason.ovrDelta) >= 0.4
              ? ` · año ${state.lastSeason.ovrDelta >= 0 ? '+' : ''}${state.lastSeason.ovrDelta.toFixed(1)}`
              : ''}
          </span>
        </div>
      </div>
    </div>
  )
}

function titleKind(name: string) {
  if (name === 'Worlds') return 'worlds'
  if (name === 'MSI') return 'msi'
  return 'split'
}

function TitleMini({ name }: { name: string }) {
  const kind = titleKind(name)
  return (
    <span className={`ct-cup ${kind}`} title={name}>
      <svg viewBox="0 0 24 24" aria-hidden>
        {kind === 'worlds' ? (
          <>
            <path d="M7 4h10v3a5 5 0 0 1-4 4.9V14h3v2H8v-2h3v-2.1A5 5 0 0 1 7 7V4Z" />
            <path d="M7 5H4.5A2.5 2.5 0 0 0 7 8.5M17 5h2.5A2.5 2.5 0 0 1 17 8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <rect x="8" y="18" width="8" height="2" rx="0.5" />
            <path d="M9 16h6v2H9z" />
          </>
        ) : kind === 'msi' ? (
          <>
            <path d="M12 3 14.5 8l5.5.6-4.1 3.7 1.2 5.4L12 15.2 6.9 17.7l1.2-5.4L4 8.6 9.5 8 12 3Z" />
          </>
        ) : (
          <>
            <path d="M6 5h12v2.2c0 3.4-2.4 5.8-6 6.3-3.6-.5-6-2.9-6-6.3V5Z" />
            <path d="M9 14.5h6L12 21z" />
          </>
        )}
      </svg>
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
  const steps: CareerState['stage'][] = ['create', 'legends', 'offer', 'season', 'worlds', 'decision', 'retired']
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
        Empiezas a los 18. Un club te draftea. Simulas años, coleccionas títulos y, si clasificas, juegas Worlds.
        Las decisiones de off-season suben el OVR — hasta que el techo o la edad dicen basta.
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
        <label>
          Rol
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </label>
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
        arma tu OVR de rookies.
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
  return (
    <div className="panel">
      <YouCard state={state} />
      <CareerTable state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        Draft de cantera
      </div>
      <h2>Tres clubes te quieren</h2>
      <div className="grid-3" style={{ marginTop: 12 }}>
        {state.offers.map((c) => (
          <ClubOffer key={c.id} club={c} onPick={() => dispatch({ type: 'ACCEPT_CLUB', id: c.id })} />
        ))}
      </div>
    </div>
  )
}

function ClubOffer({ club, onPick }: { club: CareerClub; onPick: () => void }) {
  return (
    <button className="choice" onClick={onPick}>
      <div className="kicker">
        {REGION_LABEL[club.region]} · {club.tier === 'elite' ? 'Élite' : club.tier === 'mid' ? 'Playoffs' : 'Cantera'}
      </div>
      <h3>{club.name}</h3>
      <p className="note">
        {club.short} · plantilla {club.power} · te draftean ahora
      </p>
    </button>
  )
}

function SeasonDesk({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const you = state.you
  if (!you || !state.club) return null
  return (
    <div className="panel">
      <YouCard state={state} />
      <CareerTable state={state} />
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn solid" onClick={() => dispatch({ type: 'SIM_YEAR' })}>
          Simular {state.year}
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

function WorldsDesk({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const series = state.worlds[state.worldsIndex]
  const swiss = state.worlds[0]
  if (!series) return null
  return (
    <div className="panel">
      <YouCard state={state} />
      <CareerTable state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        Worlds {state.year}
      </div>
      <h2>
        {series.label} vs {series.opponent}
      </h2>
      <p className="lead">
        Swiss ya está: {swiss.playerScore}-{swiss.enemyScore} contra {swiss.oppShort}. Ahora el knockout es tuyo. El
        plan mueve el Bo5.
      </p>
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
      <div className="grid-3">
        {PLANS.map((p) => (
          <button key={p.id} className="choice" onClick={() => dispatch({ type: 'WORLDS_PLAN', plan: p.id })}>
            <h3>{p.title}</h3>
            <p className="note">{p.blurb}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function DecisionDesk({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const last = state.lastSeason
  return (
    <div className="panel">
      <YouCard state={state} />
      <CareerTable state={state} />
      <div className="kicker" style={{ marginTop: 16 }}>
        Off-season {last?.year}
      </div>
      <h2>{last ? `${last.orgShort}: ${last.summer.finish}` : 'Mercado'}</h2>
      {last ? (
        <p className="lead">
          Spring {last.spring.finish} · Summer {last.summer.finish} · Worlds: {last.worlds}
          {last.ovrDelta >= 0 ? ` · OVR +${last.ovrDelta.toFixed(1)}` : ` · OVR ${last.ovrDelta.toFixed(1)}`}
        </p>
      ) : null}
      <p className="note">
        El OVR ya se movió por el split, el KDA y los títulos. El gym es un extra, no el motor.
      </p>
      <h3 style={{ margin: '16px 0 8px' }}>Off-season · extra</h3>
      <div className="grid-3">
        {state.decisionOptions.map((d) => (
          <button key={d.id} className="choice" onClick={() => dispatch({ type: 'DECIDE', id: d.id })}>
            <h3>{d.title}</h3>
            <p className="note">{d.blurb}</p>
          </button>
        ))}
      </div>
      {state.transferOffers.length ? (
        <>
          <h3 style={{ margin: '18px 0 8px' }}>Ofertas de traspaso</h3>
          <p className="note">Aceptar ficha club nuevo y cierra el año. Quedarte es el botón de abajo.</p>
          <div className="grid-2" style={{ marginTop: 8 }}>
            {state.transferOffers.map((c) => (
              <button key={c.id} className="choice" onClick={() => dispatch({ type: 'ACCEPT_TRANSFER', id: c.id })}>
                <b>
                  {c.short} · {REGION_LABEL[c.region]}
                </b>
                <p className="note">
                  Plantilla {c.power} · {c.tier === 'elite' ? 'salto de nivel' : 'más minutos'}
                </p>
              </button>
            ))}
          </div>
        </>
      ) : null}
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn ghost" onClick={() => dispatch({ type: 'STAY' })}>
          Seguir en {state.club?.short} sin entrenar
        </button>
        {state.age >= 26 ? (
          <button className="btn ghost" onClick={() => dispatch({ type: 'RETIRE' })}>
            Retirarme
          </button>
        ) : null}
      </div>
    </div>
  )
}

function Retired({ state, dispatch }: { state: CareerState; dispatch: (a: CareerAction) => void }) {
  const you = state.you
  return (
    <div className="panel ending">
      <div className="kicker">Fin de carrera</div>
      <h2>{state.verdict}</h2>
      <p className="lead">
        {you?.name} · {state.history.length} temporadas · pico {ovrLabel(state.peak)} OVR
      </p>
      <YouCard state={state} />
      <CareerTable state={state} />
      <button className="btn solid" style={{ marginTop: 16 }} onClick={() => dispatch({ type: 'BEGIN' })}>
        Nueva carrera
      </button>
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
      <Rail stage={state.stage} />
      {state.stage === 'create' ? <Create dispatch={dispatch} /> : null}
      {state.stage === 'legends' ? <Legends state={state} dispatch={dispatch} /> : null}
      {state.stage === 'offer' ? <Offer state={state} dispatch={dispatch} /> : null}
      {state.stage === 'season' ? <SeasonDesk state={state} dispatch={dispatch} /> : null}
      {state.stage === 'worlds' ? <WorldsDesk state={state} dispatch={dispatch} /> : null}
      {state.stage === 'decision' ? <DecisionDesk state={state} dispatch={dispatch} /> : null}
      {state.stage === 'retired' ? <Retired state={state} dispatch={dispatch} /> : null}
    </>
  )
}
