import type { Stage } from './types'

export const PHASES: { id: Stage | Stage[]; label: string }[] = [
  { id: 'hub', label: 'Inicio' },
  { id: ['draftTeam', 'draftPlayer'], label: 'Draft' },
  { id: 'coach', label: 'Coach' },
  { id: 'bootcamp', label: 'Bootcamp' },
  { id: 'patch', label: 'Parche' },
  { id: 'draw', label: 'Sorteo' },
  { id: ['playin', 'swiss'], label: 'Swiss' },
  { id: 'knockout', label: 'Playoffs' },
  { id: ['champion', 'eliminated'], label: 'Copa' },
]

export function PhaseRail({ stage }: { stage: Stage }) {
  return (
    <div className="phase-rail">
      {PHASES.map((p) => {
        const ids = Array.isArray(p.id) ? p.id : [p.id]
        const on = ids.includes(stage)
        return (
          <div key={p.label} className={`phase-pill ${on ? 'on' : ''}`}>
            {p.label}
          </div>
        )
      })}
    </div>
  )
}
