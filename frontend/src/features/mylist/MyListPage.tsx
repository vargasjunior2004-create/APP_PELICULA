import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { getWatchlist } from '@/lib/api'
import { MovieCard } from '@/components/cards/MovieCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { ListIcon } from '@/components/ui/icons'

export function MyListPage() {
  const [movies, setMovies] = useState<Movie[] | null>(null)

  useEffect(() => {
    getWatchlist().then(setMovies)
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-content-primary">Mi Lista</h1>

      <section className="mt-6">
        {!movies ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] w-full" />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-raised text-content-secondary">
              <ListIcon className="h-8 w-8" />
            </span>
            <p className="text-content-secondary">Tu lista está vacía.</p>
            <Link to="/peliculas">
              <Button>Explorar el catálogo</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
