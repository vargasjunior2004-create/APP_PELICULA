import { useSyncExternalStore } from 'react'
import { avatarUrl } from './images'

export interface Profile {
  id: number
  name: string
  avatar: string
  maturity: string
  kids: boolean
}

export interface UserInfo {
  id: number
  name: string
  email: string
}

export interface Session {
  user: UserInfo
  profiles: Profile[]
  activeProfile: Profile | null
}

const SESSION_KEY = 'vista.session.v1'

function load(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

let session: Session | null = load()
const listeners = new Set<() => void>()

function persist(next: Session | null) {
  session = next
  try {
    if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* almacenamiento no disponible: sesión solo en memoria */
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getSnapshot(): Session | null {
  return session
}

/** Hook reactivo: se re-renderiza al cambiar la sesión. */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSnapshot)
}

export function getSession(): Session | null {
  return session
}

export function setSession(next: Session | null): void {
  persist(next)
}

export function defaultProfile(userName: string): Profile {
  return {
    id: 1,
    name: userName.split(' ')[0] || 'Perfil',
    avatar: avatarUrl(userName.toLowerCase().replace(/\s+/g, '-')),
    maturity: '18+',
    kids: false,
  }
}

export function createSession(user: UserInfo): Session {
  const profiles = [defaultProfile(user.name)]
  return { user, profiles, activeProfile: profiles[0] }
}
