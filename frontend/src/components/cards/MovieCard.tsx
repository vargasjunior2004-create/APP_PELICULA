import { useNavigate } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { posterUrl } from '@/lib/images'
import { cn, formatRating } from '@/lib/utils'
import { PlayIcon, StarIcon } from '@/components/ui/icons'

interface MovieCardProps {
  movie: Movie
  onPlay?: (id: number) => void
  showProgress?: boolean
  className?: string
}

export function MovieCard({ movie, onPlay, showProgress = true, className }: MovieCardProps) {
  const navigate = useNavigate()
  const handleClick = () => {
    if (onPlay) onPlay(movie.id)
    else navigate(`/pelicula/${movie.id}`)
  }

  return (
    <button
      onClick={handleClick}
      aria-label={movie.title}
      className={cn(
        'group relative w-full overflow-hidden rounded-md3-md bg-surface-raised text-left',
        'transition-transform duration-200 hover:scale-[1.03] hover:shadow-md3-elevation2',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <img
        src={posterUrl(movie.slug)}
        alt={movie.title}
        loading="lazy"
        className="aspect-[2/3] w-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 pt-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        <p className="line-clamp-2 text-sm font-semibold text-content-primary">{movie.title}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-content-secondary">
          <StarIcon className="h-3.5 w-3.5 text-accent" />
          {formatRating(movie.rating)} · {movie.release_year}
        </p>
      </div>
      {onPlay && (
        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="rounded-full bg-accent/90 p-3 text-white shadow-md3-elevation2">
            <PlayIcon className="h-6 w-6" />
          </span>
        </span>
      )}
      {showProgress && movie.progress !== undefined && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
          <div
            className="h-full bg-accent"
            style={{ width: `${Math.min(100, movie.progress)}%` }}
          />
        </div>
      )}
    </button>
  )
}
