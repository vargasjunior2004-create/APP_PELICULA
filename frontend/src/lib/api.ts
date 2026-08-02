import type { HomeData, HomeRow, Movie } from '@/types/movie'
import { GENRE_LABELS, MOVIES } from '@/data/mockData'
import { getSession, setSession } from './auth'
import type { Profile, Session } from './auth'

/**
 * API simulada: replica el contrato del backend (Django REST Framework).
 * Para conectar el backend real solo hay que reemplazar el cuerpo de cada
 * función por una llamada HTTP (axios/fetch) al mismo endpoint.
 */

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

const WATCHLIST_KEY = 'vista.watchlist.v1'
const PROGRESS_KEY = 'vista.progress.v1'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* sin almacenamiento: mutación solo en memoria */
  }
}

// ---------- Auth (mock) ----------

export async function login(email: string, _password: string): Promise<Session> {
  await delay(400)
  const name = email.split('@')[0] || 'Usuario'
  const session: Session = {
    user: { id: 1, name, email },
    profiles: [
      { id: 1, name: name, avatar: '', maturity: '18+', kids: false },
      { id: 2, name: 'Kids', avatar: '', maturity: '0+', kids: true },
    ],
    activeProfile: null,
  }
  setSession(session)
  return session
}

export async function register(name: string, email: string, _password: string): Promise<Session> {
  await delay(500)
  const session: Session = {
    user: { id: 1, name, email },
    profiles: [
      { id: 1, name: name.split(' ')[0] || name, avatar: '', maturity: '18+', kids: false },
    ],
    activeProfile: null,
  }
  setSession(session)
  return session
}

export function logout(): void {
  setSession(null)
}

export function addProfile(name: string, kids: boolean): Session | null {
  const session = getSession()
  if (!session) return null
  const profile: Profile = {
    id: Date.now(),
    name,
    avatar: '',
    maturity: kids ? '0+' : '18+',
    kids,
  }
  const profiles = [...session.profiles, profile]
  const next = { ...session, profiles }
  setSession(next)
  return next
}

export function selectProfile(profileId: number): Session | null {
  const session = getSession()
  if (!session) return null
  const activeProfile = session.profiles.find((p) => p.id === profileId) ?? null
  setSession({ ...session, activeProfile })
  return { ...session, activeProfile }
}

// ---------- Catálogo (mock) ----------

function withWatchlist(movies: Movie[]): Movie[] {
  const ids = readJson<number[]>(WATCHLIST_KEY, [])
  return movies.map((m) => ({ ...m, in_list: ids.includes(m.id) }))
}

function withProgress(movies: Movie[]): Movie[] {
  const progress = readJson<Record<number, number>>(PROGRESS_KEY, {})
  return movies.map((m) => {
    const p = progress[m.id]
    return p !== undefined ? { ...m, progress: p } : m
  })
}

function enrich(movies: Movie[]): Movie[] {
  return withProgress(withWatchlist(movies))
}

export async function getHome(): Promise<HomeData> {
  await delay()
  const catalog = enrich(MOVIES)
  const hero = catalog.find((m) => m.featured) ?? catalog[0]

  const continueWatching = catalog
    .filter((m) => m.progress !== undefined && m.progress < 100)
    .slice(0, 10)

  const rows: HomeRow[] = []
  if (continueWatching.length > 0) {
    rows.push({ title: 'Continuar viendo', movies: continueWatching })
  }

  const byGenre = (genre: string) => catalog.filter((m) => m.genres.includes(genre)).slice(0, 12)
  rows.push({ title: 'Acción', movies: byGenre('accion') })
  rows.push({ title: 'Ciencia Ficción', movies: byGenre('ciencia-ficcion') })
  rows.push({
    title: 'Populares en Vista',
    movies: [...catalog].sort((a, b) => b.rating - a.rating).slice(0, 12),
  })
  rows.push({ title: 'Animación', movies: byGenre('animacion') })
  rows.push({ title: 'Terror', movies: byGenre('terror') })

  return { hero, rows }
}

export async function getMovies(filters?: { genre?: string }): Promise<Movie[]> {
  await delay()
  let list = MOVIES
  if (filters?.genre) list = list.filter((m) => m.genres.includes(filters.genre!))
  return enrich(list)
}

export async function getMovie(id: number): Promise<Movie> {
  await delay(150)
  const movie = MOVIES.find((m) => m.id === id)
  if (!movie) throw new Error('Película no encontrada')
  return enrich([movie])[0]
}

export async function searchMovies(query: string): Promise<Movie[]> {
  await delay()
  const q = query.toLowerCase().trim()
  if (!q) return []
  return enrich(
    MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.replace('-', ' ').includes(q) || GENRE_LABELS[g]?.toLowerCase().includes(q)),
    ),
  )
}

export async function getSimilar(movieId: number): Promise<Movie[]> {
  await delay(150)
  const movie = MOVIES.find((m) => m.id === movieId)
  if (!movie) return []
  return enrich(
    MOVIES.filter(
      (m) => m.id !== movieId && m.genres.some((g) => movie.genres.includes(g)),
    ).slice(0, 10),
  )
}

// ---------- Mi lista ----------

export function getWatchlistIds(): number[] {
  return readJson<number[]>(WATCHLIST_KEY, [])
}

export async function getWatchlist(): Promise<Movie[]> {
  await delay()
  const ids = getWatchlistIds()
  return enrich(MOVIES.filter((m) => ids.includes(m.id)))
}

export function isInWatchlist(movieId: number): boolean {
  return getWatchlistIds().includes(movieId)
}

export function toggleWatchlist(movieId: number): boolean {
  const ids = getWatchlistIds()
  const added = !ids.includes(movieId)
  writeJson(WATCHLIST_KEY, added ? [...ids, movieId] : ids.filter((id) => id !== movieId))
  return added
}

// ---------- Progreso de reproducción ----------

export function getProgressMap(): Record<number, number> {
  return readJson<Record<number, number>>(PROGRESS_KEY, {})
}

export function saveProgress(movieId: number, percent: number): void {
  const map = getProgressMap()
  map[movieId] = Math.min(99, Math.max(0, Math.round(percent)))
  writeJson(PROGRESS_KEY, map)
}
