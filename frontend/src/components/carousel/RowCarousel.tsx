import type { Movie } from '@/types/movie'
import { MovieCard } from '@/components/cards/MovieCard'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons'
import { useRef } from 'react'

interface RowCarouselProps {
  title: string
  movies: Movie[]
  onPlay?: (id: number) => void
}

export function RowCarousel({ title, movies, onPlay }: RowCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)

  const scrollBy = (dir: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: dir * Math.floor(track.clientWidth * 0.8), behavior: 'smooth' })
  }

  if (movies.length === 0) return null

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-content-primary">{title}</h2>
        <div className="hidden gap-2 md:flex">
          <button
            onClick={() => scrollBy(-1)}
            aria-label={`Desplazar ${title} a la izquierda`}
            className="rounded-full border border-md3-outline p-1.5 text-content-secondary transition-colors hover:border-content-secondary hover:text-content-primary focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => scrollBy(1)}
            aria-label={`Desplazar ${title} a la derecha`}
            className="rounded-full border border-md3-outline p-1.5 text-content-secondary transition-colors hover:border-content-secondary hover:text-content-primary focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
      >
        {movies.map((movie) => (
          <div key={movie.id} className="w-32 shrink-0 snap-start sm:w-40 md:w-44 lg:w-48">
            <MovieCard movie={movie} onPlay={onPlay} />
          </div>
        ))}
      </div>
    </section>
  )
}
