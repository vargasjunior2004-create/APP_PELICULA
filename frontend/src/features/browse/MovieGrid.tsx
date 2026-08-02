import { useEffect, useState } from 'react'
import type { Movie } from '@/types/movie'
import { ALL_GENRES, GENRE_LABELS } from '@/data/mockData'
import { getMovies } from '@/lib/api'
import { cn } from '@/lib/utils'
import { MovieCard } from '@/components/cards/MovieCard'
import { Skeleton } from '@/components/ui/Skeleton'

interface MovieGridProps {
  genre?: string
  title: string
}

export function MovieGrid({ genre, title }: MovieGridProps) {
  const [movies, setMovies] = useState<Movie[] | null>(null)
  const [activeGenre, setActiveGenre] = useState<string | null>(genre ?? null)

  useEffect(() => {
    setMovies(null)
    getMovies(activeGenre ? { genre: activeGenre } : undefined).then(setMovies)
  }, [activeGenre])

  return (
    <div>
      <header className="mx-auto max-w-7xl px-4 pt-2 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-content-primary">{title}</h1>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-2">
          <GenreChip
            label="Todos"
            active={activeGenre === null}
            onClick={() => setActiveGenre(null)}
          />
          {ALL_GENRES.map((slug) => (
            <GenreChip
              key={slug}
              label={GENRE_LABELS[slug]}
              active={activeGenre === slug}
              onClick={() => setActiveGenre(slug)}
            />
          ))}
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {!movies ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
        {movies && movies.length === 0 && (
          <p className="py-16 text-center text-content-secondary">
            No hay películas en esta categoría todavía.
          </p>
        )}
      </section>
    </div>
  )
}

function GenreChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
        active
          ? 'border-accent bg-accent text-white'
          : 'border-md3-outline bg-surface-raised text-content-secondary hover:border-content-secondary hover:text-content-primary',
      )}
    >
      {label}
    </button>
  )
}
