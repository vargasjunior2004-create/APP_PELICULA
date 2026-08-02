import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useSession } from '@/lib/auth'
import { avatarUrl } from '@/lib/images'
import { cn } from '@/lib/utils'
import {
  FilmIcon,
  ListIcon,
  LogoutIcon,
  PlayIcon,
  SearchIcon,
  UserIcon,
} from '@/components/ui/icons'
import { logout } from '@/lib/api'

const navLinks = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/peliculas', label: 'Películas' },
  { to: '/mi-lista', label: 'Mi Lista' },
]

export function Navbar() {
  const session = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const profile = session?.activeProfile

  return (
    <header className="sticky top-0 z-40 border-b border-md3-outline/60 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md3-sm bg-primary">
            <PlayIcon className="h-4 w-4 text-white" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-content-primary">Vista</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Principal">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                cn(
                  'rounded-md3-sm px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-content-secondary hover:text-content-primary',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/buscar"
            aria-label="Buscar"
            className="rounded-full p-2 text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-2 focus-visible:outline-accent"
          >
            <SearchIcon className="h-5 w-5" />
          </Link>
          <Link
            to="/perfiles"
            aria-label="Cambiar de perfil"
            className="rounded-md3-md transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
          >
            {profile ? (
              <img
                src={avatarUrl(profile.name)}
                alt={profile.name}
                className="h-8 w-8 rounded-md3-sm object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-md3-sm bg-surface-raised text-content-secondary">
                <UserIcon className="h-5 w-5" />
              </span>
            )}
          </Link>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menú"
            className="rounded-md3-sm p-2 text-content-secondary hover:text-content-primary md:hidden"
          >
            <FilmIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-md3-outline/60 bg-surface-raised px-4 py-2 md:hidden"
          aria-label="Menú móvil"
        >
          {[...navLinks, { to: '/buscar', label: 'Buscar' }].map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'block rounded-md3-sm px-3 py-2.5 text-sm font-medium',
                  isActive ? 'bg-primary text-white' : 'text-content-secondary',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
          <button
            onClick={() => {
              setMenuOpen(false)
              logout()
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-md3-sm px-3 py-2.5 text-sm font-medium text-md3-error"
          >
            <LogoutIcon className="h-4 w-4" />
            Cerrar sesión
          </button>
        </nav>
      )}
    </header>
  )
}
