const API = 'https://lol.fandom.com/api.php'

/** Leaguepedia overview pages when the IGN is ambiguous. */
const WIKI_TITLE: Record<string, string> = {
  knight: 'Knight (Zhuo Ding)',
  Knight: 'Knight (Zhuo Ding)',
  Doran: 'Doran (Choi Hyeon-jun)',
  Bin: 'Bin (Chen Ze-Bin)',
  Duke: 'Duke (Lee Ho-seong)',
  Ghost: 'Ghost (Jang Yong-jun)',
  Light: 'Light (Wang Guang-Yu)',
  Hope: 'Hope (Wang Jie)',
  Angel: 'Angel (Xiang Tao)',
  Zero: 'Zero (Yoon Kyung-sup)',
  Missing: 'MISSING',
  Ryu: 'Ryu (Yoo Sang-ook)',
  Lucky: 'Lucky (Liu Jun-Jie)',
  Heart: 'Heart (Lee Gwan-hyung)',
  Spirit: 'Spirit (Lee Da-yoon)',
  Imp: 'Imp (Gu Seung-bin)',
  Wolf: 'Wolf (Lee Jae-wan)',
  Bang: 'Bang (Bae Jun-sik)',
  Scout: 'Scout (Lee Ye-chan)',
  Tian: 'Tian (Gao Tian-Liang)',
  Ming: 'Ming (Shi Sen-Ming)',
  Crisp: 'Crisp (Liu Qing-Song)',
  Teddy: 'Teddy (Park Jin-seong)',
  Canna: 'Canna (Kim Chang-dong)',
  Rascal: 'Rascal (Kim Kwang-hee)',
  Effort: 'Effort (Lee Sang-ho)',
  Ning: 'Ning (Gao Zhen-Ning)',
  Rookie: 'Rookie (Song Eui-jin)',
  Corn: 'Corn (Lei Wen)',
  Cola: 'Cola (Jiang Nan)',
  Ucal: 'Ucal (Son Woo-hyeon)',
  Khan: 'Khan (Kim Dong-ha)',
  Clid: 'Clid (Kim Tae-min)',
  Bdd: 'Bdd (Gwak Bo-seong)',
  Kiin: 'Kiin (Kim Gi-in)',
  Peyz: 'Peyz (Kim Su-hwan)',
  Duro: 'Duro (Joo Min-jun)',
  Shanks: 'Shanks (Cui Xiao-Jun)',
  Kael: 'Kael (Kim Jin-hong)',
  FBI: 'FBI (Ian Victor Huang)',
  IgNar: 'IgNar (Lee Dong-geun)',
  Palafox: 'Palafox (Cristian Palafox)',
  Dhokla: 'Dhokla (Nishant Nimbalkar)',
  Contractz: 'Contractz (Juan Arturo Garcia)',
  BeBe: 'BeBe (Chang Bo-Wei)',
  Viper: 'Viper (Park Do-hyeon)',
  Zeka: 'Zeka (Kim Geon-woo)',
  Tarzan: 'Tarzan (Lee Seung-yong)',
  Pray: 'PraY',
  Life: 'Life',
  Score: 'Score',
  ON: 'ON',
  U: 'U',
  Crown: 'Crown',
  Kaiser: 'Kaiser',
  Shy: 'Shy (Park Sang-myeon)',
  Woong: 'Woong (Jang Gun-woong)',
  Watch: 'Watch (Cho Jae-geol)',
  save: 'save (Baek Young-jin)',
  Cain: 'Cain',
  Cool: 'Cool (Yu Jia-Jun)',
  Cloud: 'Cloud (Hu Jia-Le)',
  san: 'san',
  Smurf: 'Smurf (Dmitrii Ivanov)',
  Kira: 'Kira (Mykhailo Gunko)',
  Ben: 'Ben (Nam Dong-hyun)',
  Wei: 'Wei (Yan Yang-Wei)',
  Niels: 'Niels',
  Amazing: 'Amazing',
  Mithy: 'Mithy',
  'GoSu Pepper': 'Edward',
  Vulcan: 'Vulcan (Philippe Laflamme)',
  Creme: 'Creme (Lin Jian)',
  Quad: 'Quad',
  Massu: 'Massu',
  Busio: 'Busio',
  Inspired: 'Inspired',
  Hang: 'Hang (Fu Ming-Hang)',
  Zika: 'Zika (Liu Zhi-Hao)',
  GALA: 'GALA',
  Cryin: 'Cryin',
  Fudge: 'Fudge',
  Blaber: 'Blaber',
  Zven: 'Zven',
  Malrang: 'Malrang',
  Larssen: 'Larssen',
  Comp: 'Comp',
  Trymbi: 'Trymbi',
  Hjarnan: 'Hjarnan',
  Wadid: 'Wadid',
  Cuzz: 'Cuzz',
  957: '957',
  xiye: 'xiye',
  Condi: 'Condi',
  Mystic: 'Mystic',
  Gogoing: 'Gogoing',
  Loveling: 'Loveling',
  sOAZ: 'sOAZ',
  xPeke: 'xPeke',
  Cyanide: 'Cyanide',
  MadLife: 'MadLife',
  RapidStar: 'RapidStar',
  CloudTemplar: 'CloudTemplar',
  Darien: 'Darien',
  Diamondprox: 'Diamondprox',
  'Alex Ich': 'Alex Ich',
  Genja: 'Genja',
  Likkrit: 'Likkrit',
  aMiracle: 'aMiracle',
  PvPStejos: 'PvPStejos',
  Ggoong: 'Ggoong',
}

const IMAGE_FILE: Record<string, string> = {
  Kanavi: 'JDG Kanavi 2024 Split 1.png',
}

const SKIP_FILE = /logo|square|infobox|flag|unknown|\.mp3|\.svg/i
const TITLE_LIMIT = 20

type Shot = { file: string; team: string; year: number | null }
export type PlayerRef = { name: string; year?: number; teamShort?: string }
export type TeamRef = { name: string; short: string; year?: number }

/** Historic names whose wiki file does not match `{name}logo std.png`. */
const TEAM_LOGO_FILE: Record<string, string> = {
  H2K: 'H2k-Gaminglogo std.png',
  'Edward Gaming': 'EDward Gaminglogo std.png',
  'Moscow Five': 'M5logo std.png',
  'Albus NoX Luna': 'Albus NoX Lunalogo std.png',
  'Oh My God': 'OMGlogo std.png',
  'Team WE': 'WElogo std.png',
  'Longzhu Gaming': 'Longzhu Gaminglogo std.png',
  'Najin Black Sword': 'Najin Black Swordlogo std.png',
  'Azubu Frost': 'Azubu Frostlogo std.png',
  'LNG Esports': 'LNGlogo std.png',
}

const pageCache = new Map<string, string | null>()
const yearCache = new Map<string, string | null>()
const fileCache = new Map<string, string | null>()
const shotsByName = new Map<string, Shot[]>()
const teamCache = new Map<string, string | null>()
const inflight = new Map<string, Promise<void>>()
const portraitListeners = new Map<string, Set<() => void>>()
const teamListeners = new Map<string, Set<() => void>>()
let portraitQueue: PlayerRef[] = []
let portraitFlush: Promise<void> | null = null
let teamQueue: TeamRef[] = []
let teamFlush: Promise<void> | null = null

function addListener(map: Map<string, Set<() => void>>, key: string, fn: () => void) {
  let set = map.get(key)
  if (!set) {
    set = new Set()
    map.set(key, set)
  }
  set.add(fn)
  return () => {
    set!.delete(fn)
    if (set!.size === 0) map.delete(key)
  }
}

function emit(map: Map<string, Set<() => void>>, key: string) {
  const set = map.get(key)
  if (!set) return
  for (const fn of set) fn()
}

function notifyPlayer(name: string, year?: number) {
  emit(portraitListeners, name)
  if (year != null) emit(portraitListeners, yearKey(name, year))
}

function notifyTeam(name: string, year?: number) {
  emit(teamListeners, teamKey(name, year))
  if (year != null) emit(teamListeners, teamKey(name))
}

function wikiTitle(name: string) {
  return WIKI_TITLE[name] ?? name
}

function titlesFor(name: string) {
  const mapped = wikiTitle(name)
  return mapped === name ? [name] : [mapped, name]
}

function yearKey(name: string, year: number) {
  return `${name}|${year}`
}

function teamKey(name: string, year?: number) {
  return `${name}|${year ?? ''}`
}

function logoFiles(team: TeamRef) {
  const dated = team.year != null ? TEAM_LOGO_FILE[`${team.name}|${team.year}`] : undefined
  return [
    ...new Set(
      [
        dated,
        TEAM_LOGO_FILE[team.name],
        TEAM_LOGO_FILE[team.short],
        `${team.name}logo std.png`,
        `${team.short}logo std.png`,
        `${team.name}logo square.png`,
        `${team.short}logo square.png`,
      ].filter((file): file is string => Boolean(file)),
    ),
  ]
}

function follow(start: string, hops: Array<{ from: string; to: string }>) {
  const map = new Map(hops.map((h) => [h.from, h.to]))
  const seen = new Set<string>()
  let cur = start
  while (map.has(cur) && !seen.has(cur)) {
    seen.add(cur)
    cur = map.get(cur)!
  }
  return cur
}

async function wikiJson(params: Record<string, string>) {
  const search = new URLSearchParams({ format: 'json', origin: '*', ...params })
  const res = await fetch(`${API}?${search}`)
  const json = (await res.json()) as {
    error?: { code?: string; info?: string }
    query?: Record<string, unknown>
    cargoquery?: Array<{ title: Record<string, string> }>
  }
  if (!res.ok || json.error) {
    throw new Error(json.error?.info ?? `wiki ${res.status}`)
  }
  return json
}

function yearFromFile(file: string) {
  const m = file.match(/20\d{2}/)
  return m ? Number(m[0]) : null
}

function scoreShot(shot: Shot, year: number, teamShort?: string) {
  if (shot.year == null) return 1
  const dist = Math.abs(shot.year - year)
  let score = 80 - dist * 14
  if (shot.year === year) score += 70
  const worlds = /\b(WC|WCS|Worlds)\b/i.test(shot.file)
  const late = /\b(Summer|Split 2|Split 3)\b/i.test(shot.file)
  if (worlds && dist === 0) score += 45
  else if (worlds && dist === 1) score += 12
  if (late && dist === 0) score += 12
  if (teamShort && shot.file.toLowerCase().includes(teamShort.toLowerCase())) score += 10
  return score
}

async function fileUrl(file: string) {
  if (fileCache.has(file)) return fileCache.get(file) ?? null
  const json = await wikiJson({
    action: 'query',
    titles: `File:${file}`,
    prop: 'imageinfo',
    iiprop: 'url',
    iiurlwidth: '400',
  })
  const pages = Object.values(
    (json.query?.pages ?? {}) as Record<
      string,
      { imageinfo?: Array<{ thumburl?: string; url?: string }> }
    >,
  )
  const src = pages[0]?.imageinfo?.[0]?.thumburl || pages[0]?.imageinfo?.[0]?.url || null
  fileCache.set(file, src)
  return src
}

async function fileUrls(files: string[]) {
  const pending = [...new Set(files)].filter((f) => f && !fileCache.has(f))
  for (let i = 0; i < pending.length; i += TITLE_LIMIT) {
    const chunk = pending.slice(i, i + TITLE_LIMIT)
    const json = await wikiJson({
      action: 'query',
      titles: chunk.map((f) => `File:${f}`).join('|'),
      prop: 'imageinfo',
      iiprop: 'url',
      iiurlwidth: '400',
    })
    const pages = Object.values(
      (json.query?.pages ?? {}) as Record<
        string,
        { title?: string; imageinfo?: Array<{ thumburl?: string; url?: string }> }
      >,
    )
    const byTitle = new Map<string, string>()
    for (const page of pages) {
      const src = page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url
      if (src && page.title) byTitle.set(page.title.replace(/^File:/i, ''), src)
    }
    for (const file of chunk) {
      fileCache.set(file, byTitle.get(file) ?? null)
    }
  }
}

async function portraitFromPage(title: string, name: string) {
  const json = await wikiJson({
    action: 'query',
    generator: 'images',
    titles: title,
    prop: 'imageinfo',
    iiprop: 'url',
    iiurlwidth: '400',
    gimlimit: '40',
  })
  const pages = Object.values(
    (json.query?.pages ?? {}) as Record<
      string,
      { title?: string; imageinfo?: Array<{ thumburl?: string; url?: string }> }
    >,
  )
  const ign = name.replace(/[^a-z0-9]/gi, '').toLowerCase()
  const ranked = pages
    .map((page) => {
      const file = page.title ?? ''
      const src = page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url
      if (!src || SKIP_FILE.test(file)) return null
      const hay = file.replace(/[^a-z0-9]/gi, '').toLowerCase()
      return { src, score: hay.includes(ign) ? 2 : 1 }
    })
    .filter((row): row is { src: string; score: number } => Boolean(row))
    .sort((a, b) => b.score - a.score)
  return ranked[0]?.src ?? null
}

async function pageImages(titles: string[]) {
  const found = new Map<string, string>()
  for (let i = 0; i < titles.length; i += TITLE_LIMIT) {
    const chunk = titles.slice(i, i + TITLE_LIMIT)
    const json = await wikiJson({
      action: 'query',
      redirects: '1',
      prop: 'pageimages',
      pithumbsize: '400',
      titles: chunk.join('|'),
    })
    const query = json.query as {
      pages?: Record<string, { title: string; thumbnail?: { source: string } }>
      redirects?: Array<{ from: string; to: string }>
      normalized?: Array<{ from: string; to: string }>
    }
    const hops = [...(query.normalized ?? []), ...(query.redirects ?? [])]
    const byTitle = new Map<string, string>()
    for (const page of Object.values(query.pages ?? {})) {
      if (page.thumbnail?.source) byTitle.set(page.title, page.thumbnail.source)
    }
    for (const title of chunk) {
      const src = byTitle.get(follow(title, hops))
      if (src) found.set(title, src)
    }
  }
  return found
}

async function queryPageChunk(names: string[]) {
  const pending = names.filter((n) => !pageCache.has(n) && !inflight.has(n))
  if (!pending.length) return

  const job = (async () => {
    try {
      const titles = [...new Set(pending.flatMap(titlesFor))]
      const found = await pageImages(titles)
      const missing: string[] = []
      for (const name of pending) {
        const src = found.get(wikiTitle(name)) ?? found.get(name) ?? null
        if (src) {
          pageCache.set(name, src)
          notifyPlayer(name)
        } else missing.push(name)
      }
      for (const name of missing) {
        const file = IMAGE_FILE[name]
        const src = file
          ? await fileUrl(file)
          : (await portraitFromPage(wikiTitle(name), name)) ??
            (wikiTitle(name) !== name ? await portraitFromPage(name, name) : null)
        pageCache.set(name, src)
        notifyPlayer(name)
      }
    } catch {
      // Leave uncached so a later prefetch can retry.
    }
  })()

  for (const name of pending) inflight.set(name, job)
  await job
  for (const name of pending) inflight.delete(name)
}

async function loadShots(names: string[]) {
  const pending = names.filter((n) => n && !shotsByName.has(n))
  if (!pending.length) return
  for (let i = 0; i < pending.length; i += 8) {
    const chunk = pending.slice(i, i + 8)
    const links = [...new Set(chunk.flatMap(titlesFor))]
    const where = links.map((link) => `Link="${link.replaceAll('"', '')}"`).join(' OR ')
    try {
      const json = await wikiJson({
        action: 'cargoquery',
        tables: 'PlayerImages',
        fields: 'FileName,Link,Team',
        where,
        limit: '400',
      })
      const rows = json.cargoquery ?? []
      const byLink = new Map<string, Shot[]>()
      for (const row of rows) {
        const file = row.title.FileName
        if (!file) continue
        const shot: Shot = {
          file,
          team: row.title.Team ?? '',
          year: yearFromFile(file),
        }
        const link = row.title.Link
        const list = byLink.get(link) ?? []
        list.push(shot)
        byLink.set(link, list)
      }
      for (const name of chunk) {
        const shots = titlesFor(name).flatMap((title) => byLink.get(title) ?? [])
        const uniq = [...new Map(shots.map((s) => [s.file, s])).values()]
        shotsByName.set(name, uniq)
      }
    } catch {
      // Retry later; do not mark empty.
      return
    }
  }
}

async function resolveYearPhotos(players: PlayerRef[]) {
  const uniqueNames = [...new Set(players.map((p) => p.name).filter(Boolean))]
  await loadShots(uniqueNames)

  const picks: Array<{ key: string; file: string }> = []
  for (const player of players) {
    if (!player.name || player.year == null) continue
    const key = yearKey(player.name, player.year)
    if (yearCache.has(key)) continue
    const shots = shotsByName.get(player.name)
    if (!shots) continue
    const best = shots
      .map((shot) => ({ shot, score: scoreShot(shot, player.year!, player.teamShort) }))
      .sort((a, b) => b.score - a.score)[0]
    if (best && best.score >= 40) picks.push({ key, file: best.shot.file })
    else yearCache.set(key, null)
  }

  await fileUrls(picks.map((p) => p.file))
  for (const pick of picks) {
    yearCache.set(pick.key, fileCache.get(pick.file) ?? null)
  }
  for (const player of players) {
    if (player.name) notifyPlayer(player.name, player.year)
  }
}

export async function prefetchPlayerImages(names: string[]) {
  const unique = [...new Set(names)].filter((n) => n && !pageCache.has(n))
  for (let i = 0; i < unique.length; i += TITLE_LIMIT) {
    await queryPageChunk(unique.slice(i, i + TITLE_LIMIT))
  }
}

export async function prefetchPlayerPortraits(players: PlayerRef[]) {
  portraitQueue.push(...players.filter((p) => p.name))
  if (!portraitFlush) {
    portraitFlush = Promise.resolve()
      .then(async () => {
        while (portraitQueue.length) {
          const batch = portraitQueue.splice(0)
          const names = [...new Set(batch.map((p) => p.name))]
          await prefetchPlayerImages(names)
          await resolveYearPhotos(batch)
        }
      })
      .finally(() => {
        portraitFlush = null
      })
  }
  await portraitFlush
}

export function getCachedPlayerImage(name: string, year?: number) {
  if (year != null) {
    const dated = yearCache.get(yearKey(name, year))
    if (dated) return dated
  }
  return pageCache.get(name) ?? null
}

export function subscribePlayerImage(name: string, year: number | undefined, fn: () => void) {
  const unsubName = addListener(portraitListeners, name, fn)
  const unsubYear = year != null ? addListener(portraitListeners, yearKey(name, year), fn) : () => {}
  return () => {
    unsubName()
    unsubYear()
  }
}

export function subscribeTeamLogo(name: string, year: number | undefined, fn: () => void) {
  const unsubDated = addListener(teamListeners, teamKey(name, year), fn)
  const unsubBase = year != null ? addListener(teamListeners, teamKey(name), fn) : () => {}
  return () => {
    unsubDated()
    unsubBase()
  }
}

export function getCachedTeamLogo(name: string, year?: number) {
  if (year != null) {
    const dated = teamCache.get(teamKey(name, year))
    if (dated) return dated
  }
  return teamCache.get(teamKey(name)) ?? null
}

async function resolveTeamLogos(teams: TeamRef[]) {
  const unique = new Map<string, TeamRef>()
  for (const team of teams) {
    if (!team.name) continue
    const key = teamKey(team.name, team.year)
    if (teamCache.has(key) || unique.has(key)) continue
    unique.set(key, team)
  }
  if (!unique.size) return

  const pending = [...unique.values()]
  try {
    await fileUrls(pending.flatMap(logoFiles))
    for (const team of pending) {
      const src =
        logoFiles(team)
          .map((file) => fileCache.get(file) ?? null)
          .find(Boolean) ?? null
      teamCache.set(teamKey(team.name, team.year), src)
      if (!teamCache.has(teamKey(team.name))) teamCache.set(teamKey(team.name), src)
      notifyTeam(team.name, team.year)
    }
  } catch {
    // Leave uncached so a later prefetch can retry.
  }
}

export type WikiRosterRow = { team: string; id: string; role: string }

const STARTER_ROLE_WHERE = '(Role="Top" OR Role="Jungle" OR Role="Mid" OR Role="Bot" OR Role="Support")'

function ignOf(row: Record<string, string>) {
  const id = row.ID?.trim()
  if (id) return id
  return (row.Player ?? '').replace(/\s*\([^)]*\)\s*$/, '').trim()
}

/** Current starter-lane rows from Leaguepedia Players. Batched to stay under the wiki rate limit. */
export async function fetchTeamRosterRows(teams: string[]): Promise<{ rows: WikiRosterRow[]; failed: boolean }> {
  const unique = [...new Set(teams.map((t) => t.trim()).filter(Boolean))]
  const out: WikiRosterRow[] = []
  let failed = false
  for (let i = 0; i < unique.length; i += 5) {
    const chunk = unique.slice(i, i + 5)
    const teamClause = chunk.map((t) => `Team="${t.replaceAll('"', '')}"`).join(' OR ')
    try {
      const json = await wikiJson({
        action: 'cargoquery',
        tables: 'Players',
        fields: 'ID,Player,Team,Role',
        where: `${STARTER_ROLE_WHERE} AND (${teamClause})`,
        limit: '80',
      })
      for (const row of json.cargoquery ?? []) {
        const id = ignOf(row.title)
        const team = row.title.Team?.trim() ?? ''
        const role = row.title.Role?.trim() ?? ''
        if (id && team && role) out.push({ team, id, role })
      }
    } catch {
      failed = true
    }
    if (i + 5 < unique.length) await new Promise((r) => setTimeout(r, 900))
  }
  return { rows: out, failed }
}

export async function prefetchTeamLogos(teams: TeamRef[]) {
  teamQueue.push(...teams.filter((t) => t.name))
  if (!teamFlush) {
    teamFlush = Promise.resolve()
      .then(async () => {
        while (teamQueue.length) {
          const batch = teamQueue.splice(0)
          await resolveTeamLogos(batch)
        }
      })
      .finally(() => {
        teamFlush = null
      })
  }
  await teamFlush
}
