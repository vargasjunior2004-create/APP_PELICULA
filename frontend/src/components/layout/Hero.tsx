import { useNavigate } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { backdropUrl } from '@/lib/images'
import { formatRating, formatRuntime } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { InfoIcon, PlayIcon, StarIcon } from '@/components/ui/icons'

interface HeroProps {
  movie: Movie
  inList: boolean
  onToggleList: () => void
}

export function Hero({ movie, inList, onToggleList }: HeroProps) {
  const navigate = useNavigate()

  return (
    <section className="relative min-h-[60vh] w-full overflow-hidden md:min-h-[75vh]">
      <img
        src={backdropUrl(movie.slug)}
        alt={movie.title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="hero-fade absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-[60vh] items-end px-4 pb-20 sm:px-6 md:min-h-[75vh] md:pb-28 lg:px-8">
        <div className="max-w-xl space-y-4">
          <h1 className="text-3xl font-extrabold leading-tight text-content-primary sm:text-4xl md:text-5xl">
            {movie.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-content-secondary">
            <span className="flex items-center gap-1 font-semibold text-content-primary">
              <StarIcon className="h-4 w-4 text-accent" />
              {formatRating(movie.rating)}
            </span>
            <span>{movie.release_year}</span>
            <span>{formatRuntime(movie.runtime_minutes)}</span>
            <span className="rounded border border-content-secondary/50 px-1.5 py-0.5 text-xs">
              {movie.maturity_level}
            </span>
          </div>
          <p className="line-clamp-3 max-w-lg text-sm text-content-secondary md:text-base">
            {movie.overview}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button size="lg" onClick={() => navigate(`/ver/${movie.id}`)}>
              <PlayIcon className="h-5 w-5" />
              Reproducir
            </Button>
            <Button variant="ghost" size="lg" onClick={onToggleList}>
              {inList ? '✓ En Mi Lista' : '＋ Mi Lista'}
            </Button>
            <Button
              variant="tonal"
              size="lg"
              onClick={() => navigate(`/pelicula/${movie.id}`)}
              className="hidden sm:inline-flex"
            >
              <InfoIcon className="h-5 w-5" />
              Más información
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
