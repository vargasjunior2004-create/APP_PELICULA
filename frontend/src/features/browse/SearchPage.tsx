import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { searchMovies } from '@/lib/api'
import { MovieCard } from '@/components/cards/MovieCard'
import { Input } from '@/components/ui/Input'
import { SearchIcon } from '@/components/ui/icons'

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const [results, setResults] = useState<Movie[] | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!query.trim()) {
        setResults([])
        return
      }
      searchMovies(query).then(setResults)
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="relative max-w-xl">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-content-secondary" />
        <Input
          aria-label="Buscar películas"
          placeholder="Buscar por título o género…"
          value={query}
          onChange={(e) => {
            const value = e.target.value
            if (value) setParams({ q: value })
            else setParams({})
          }}
          className="pl-11"
          autoFocus
        />
      </div>

      <h1 className="mt-8 text-xl font-bold text-content-primary">
        {query.trim() ? `Resultados para "${query}"` : 'Buscar en Vista'}
      </h1>

      <section className="mt-4">
        {!query.trim() ? (
          <p className="py-10 text-content-secondary">
            Escribe para encontrar películas por título o género (ej: "drama", "animación").
          </p>
        ) : results === null ? (
          <p className="py-10 text-content-secondary">Buscando…</p>
        ) : results.length === 0 ? (
          <p className="py-10 text-content-secondary">Sin resultados para tu búsqueda.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
