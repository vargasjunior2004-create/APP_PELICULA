import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { GENRE_LABELS } from '@/data/mockData'
import { getMovie, getSimilar, isInWatchlist, toggleWatchlist } from '@/lib/api'
import { backdropUrl, posterUrl } from '@/lib/images'
import { formatRating, formatRuntime } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { RowCarousel } from '@/components/carousel/RowCarousel'
import { PlayIcon, StarIcon } from '@/components/ui/icons'

export function MovieDetailPage() {
  const { id = '' } = useParams()
  const movieId = Number(id)
  const navigate = useNavigate()
  const [movie, setMovie] = useState<Movie | null>(null)
  const [similar, setSimilar] = useState<Movie[]>([])
  const [inList, setInList] = useState(false)

  useEffect(() => {
    let cancelled = false
    setMovie(null)
    getMovie(movieId)
      .then((m) => {
        if (cancelled) return
        setMovie(m)
        setInList(isInWatchlist(movieId))
        return getSimilar(movieId)
      })
      .then((s) => !cancelled && setSimilar(s ?? []))
      .catch(() => !cancelled && navigate('/peliculas', { replace: true }))
    return () => {
      cancelled = true
    }
  }, [movieId, navigate])

  const toggleList = () => {
    toggleWatchlist(movieId)
    setInList(isInWatchlist(movieId))
  }

  if (!movie) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Skeleton className="h-[45vh] w-full" />
        <div className="mt-6 space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-24 w-full max-w-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div>
      <section className="relative h-[45vh] w-full overflow-hidden md:h-[55vh]">
        <img
          src={backdropUrl(movie.slug)}
          alt={movie.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-fade absolute inset-0" />
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-28 flex flex-col gap-6 sm:flex-row sm:items-end md:-mt-36">
          <img
            src={posterUrl(movie.slug)}
            alt={movie.title}
            className="h-56 w-40 shrink-0 rounded-md3-md object-cover shadow-md3-elevation2 sm:h-72 sm:w-52 md:-mt-8"
          />
          <div className="pb-2">
            <h1 className="text-3xl font-extrabold text-content-primary md:text-4xl">
              {movie.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-content-secondary">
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
            <div className="mt-4 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate(`/ver/${movie.id}`)}>
                <PlayIcon className="h-5 w-5" />
                Reproducir
              </Button>
              <Button variant="ghost" size="lg" onClick={toggleList}>
                {inList ? '✓ En Mi Lista' : '＋ Mi Lista'}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 max-w-3xl">
          <p className="leading-relaxed text-content-secondary">{movie.overview}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {movie.genres.map((slug) => (
              <button
                key={slug}
                onClick={() => navigate(`/categoria/${slug}`)}
                className="rounded-full border border-md3-outline bg-surface-raised px-3 py-1 text-xs font-medium text-content-secondary transition-colors hover:border-accent hover:text-accent"
              >
                {GENRE_LABELS[slug] ?? slug}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 space-y-10">
          {similar.length > 0 && (
            <RowCarousel title="Películas similares" movies={similar} />
          )}
        </div>
      </div>
    </div>
  )
}
