import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { getMovie, getProgressMap, saveProgress } from '@/lib/api'
import { MockPlayer } from '@/components/player/MockPlayer'

export function WatchPage() {
  const { id = '' } = useParams()
  const movieId = Number(id)
  const navigate = useNavigate()
  const [movie, setMovie] = useState<Movie | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    getMovie(movieId)
      .then(setMovie)
      .catch(() => setNotFound(true))
  }, [movieId])

  if (notFound) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-black px-4 text-center">
        <p className="text-lg font-semibold text-white">No se encontró la película.</p>
        <button
          onClick={() => navigate('/', { replace: true })}
          className="rounded-md3-md bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent/90"
        >
          Volver al inicio
        </button>
      </div>
    )
  }

  if (!movie) {
    return <div className="h-dvh w-full bg-black" />
  }

  const initialProgress = getProgressMap()[movieId] ?? 0

  return (
    <div className="h-dvh w-full bg-black">
      <MockPlayer
        movie={movie}
        initialProgress={initialProgress}
        onProgress={(p) => saveProgress(movieId, p)}
      />
    </div>
  )
}
