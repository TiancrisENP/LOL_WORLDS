import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  type Firestore,
} from 'firebase/firestore/lite'
import { noteCloudFailure } from './cloudError'
import { loadHall, saveHall } from './clubStorage'
import type { CareerExit, CareerStats, RunRecord } from './types'

export const EXIT_ORDER: CareerExit[] = ['playin', 'swiss', 'quarters', 'semis', 'finalist', 'champion']

export const EXIT_LABEL: Record<CareerExit, string> = {
  playin: 'Play-In',
  swiss: 'Swiss',
  quarters: 'Cuartos',
  semis: 'Semis',
  finalist: 'Finalista',
  champion: 'Campeón',
}

const RANK: Record<CareerExit, number> = {
  playin: 0,
  swiss: 1,
  quarters: 2,
  semis: 3,
  finalist: 4,
  champion: 5,
}

export function emptyCareer(): CareerStats {
  return {
    runs: 0,
    trophies: 0,
    bestFinish: null,
    streak: 0,
    bestStreak: 0,
    exits: { playin: 0, swiss: 0, quarters: 0, semis: 0, finalist: 0, champion: 0 },
    lastRun: null,
  }
}

export function exitOfRecord(run: RunRecord): CareerExit {
  if (run.exit) return run.exit
  if (run.trophy) return 'champion'
  const t = `${run.result} ${run.recap}`.toLowerCase()
  if (t.includes('subcampeon')) return 'finalist'
  if (t.includes('semifinal')) return 'semis'
  if (t.includes('cuartos')) return 'quarters'
  if (t.includes('swiss')) return 'swiss'
  if (t.includes('play-in') || t.includes('playin')) return 'playin'
  return 'swiss'
}

function applyRun(stats: CareerStats, run: RunRecord) {
  const exit = exitOfRecord(run)
  stats.runs += 1
  stats.exits[exit] += 1
  if (exit === 'champion') {
    stats.trophies += 1
    stats.streak += 1
    if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak
  } else {
    stats.streak = 0
  }
  if (!stats.bestFinish || RANK[exit] > RANK[stats.bestFinish]) stats.bestFinish = exit
  stats.lastRun = {
    teamName: run.teamName,
    result: run.result,
    mvp: run.mvp,
    exit,
    date: run.date,
  }
}

export function careerFromRuns(runs: RunRecord[]): CareerStats {
  const stats = emptyCareer()
  const sorted = [...runs].sort((a, b) => a.date.localeCompare(b.date))
  for (const run of sorted) applyRun(stats, run)
  return stats
}

export function clubsFromRuns(runs: RunRecord[]) {
  const map = new Map<string, { name: string; tag: string; trophies: number; runs: number }>()
  for (const run of runs) {
    const name = run.teamName?.trim() || 'Mayhem'
    const tag = (run.teamTag || 'MYM').slice(0, 4).toUpperCase()
    const key = `${tag}|${name.toLowerCase()}`
    const prev = map.get(key) ?? { name, tag, trophies: 0, runs: 0 }
    prev.runs += 1
    if (run.trophy) prev.trophies += 1
    map.set(key, prev)
  }
  return [...map.values()].sort((a, b) => b.trophies - a.trophies || b.runs - a.runs)
}

function slimRun(run: RunRecord): RunRecord {
  return {
    ...run,
    roster: run.roster.map((p) => ({
      ...p,
      note: '',
      champs: p.champs.slice(0, 4),
    })),
  }
}

export async function loadCloudRuns(db: Firestore, uid: string): Promise<RunRecord[]> {
  const snap = await getDocs(collection(db, 'users', uid, 'runs'))
  return snap.docs.map((d) => d.data() as RunRecord)
}

export async function saveCloudRun(db: Firestore, uid: string, run: RunRecord) {
  await setDoc(doc(db, 'users', uid, 'runs', run.id), slimRun(run))
}

export async function saveCloudCareer(db: Firestore, uid: string, career: CareerStats, profile: {
  displayName: string | null
  photoURL: string | null
  isAnonymous: boolean
}) {
  await setDoc(
    doc(db, 'users', uid),
    {
      displayName: profile.displayName,
      photoURL: profile.photoURL,
      isAnonymous: profile.isAnonymous,
      career,
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  )
}

export async function loadCloudCareer(db: Firestore, uid: string): Promise<CareerStats | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  if (!snap.exists()) return null
  const data = snap.data() as { career?: CareerStats }
  return data.career ?? null
}

export function mergeRuns(local: RunRecord[], cloud: RunRecord[]): RunRecord[] {
  const map = new Map<string, RunRecord>()
  for (const run of [...cloud, ...local]) map.set(run.id, run)
  return [...map.values()].sort((a, b) => b.date.localeCompare(a.date))
}

export async function syncCareer(
  db: Firestore | null,
  uid: string | null,
  extra?: RunRecord,
  profile?: { displayName: string | null; photoURL: string | null; isAnonymous: boolean },
): Promise<{ career: CareerStats; runs: RunRecord[] }> {
  if (extra) saveHall(extra)
  const local = loadHall()
  if (!db || !uid) {
    const runs = extra ? mergeRuns(local, [extra]) : local
    return { career: careerFromRuns(runs), runs }
  }
  let cloud: RunRecord[] = []
  try {
    cloud = await loadCloudRuns(db, uid)
  } catch (e) {
    noteCloudFailure(e)
    cloud = []
  }
  const runs = mergeRuns(local, extra ? [extra, ...cloud] : cloud)
  const chronological = [...runs].sort((a, b) => a.date.localeCompare(b.date))
  const career = careerFromRuns(chronological)
  const missing = runs.filter((r) => !cloud.some((c) => c.id === r.id))
  try {
    await Promise.all(missing.map((r) => saveCloudRun(db, uid, r)))
    if (profile) await saveCloudCareer(db, uid, career, profile)
  } catch (e) {
    noteCloudFailure(e)
  }
  return { career, runs }
}
