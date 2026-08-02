import { NavLink } from 'react-router-dom'
import { HomeIcon, ListIcon, SearchIcon, UserIcon } from '@/components/ui/icons'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', label: 'Inicio', icon: HomeIcon, end: true },
  { to: '/buscar', label: 'Buscar', icon: SearchIcon },
  { to: '/mi-lista', label: 'Mi Lista', icon: ListIcon },
  { to: '/perfiles', label: 'Perfil', icon: UserIcon },
]

export function BottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-md3-outline/60 bg-surface-raised/95 backdrop-blur-md md:hidden"
      aria-label="Navegación inferior"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium',
                isActive ? 'text-accent' : 'text-content-secondary',
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
