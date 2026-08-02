import { Link } from 'react-router-dom'
import { PlayIcon } from '@/components/ui/icons'

export function Footer() {
  return (
    <footer className="mt-12 border-t border-md3-outline/60 bg-surface-raised/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-content-secondary sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md3-sm bg-primary">
            <PlayIcon className="h-3 w-3 text-white" />
          </span>
          <span className="font-semibold text-content-primary">Vista</span>
          <span className="ml-1">© {new Date().getFullYear()}</span>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link to="/peliculas" className="hover:text-content-primary">
            Catálogo
          </Link>
          <Link to="/mi-lista" className="hover:text-content-primary">
            Mi Lista
          </Link>
          <Link to="/perfiles" className="hover:text-content-primary">
            Perfiles
          </Link>
        </div>
        <p className="text-xs">Prototipo de plataforma de streaming — sin videos reales.</p>
      </div>
    </footer>
  )
}
