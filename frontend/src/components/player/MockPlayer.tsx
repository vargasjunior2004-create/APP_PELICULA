import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Movie } from '@/types/movie'
import { backdropUrl } from '@/lib/images'
import { cn, formatClock } from '@/lib/utils'
import {
  BackIcon,
  FullscreenIcon,
  PauseIcon,
  PlayIcon,
  SettingsIcon,
  SubtitlesIcon,
  VolumeIcon,
} from '@/components/ui/icons'

const QUALITIES = ['Auto', '1080p', '720p', '480p']

interface MockPlayerProps {
  movie: Movie
  initialProgress?: number
  onProgress: (percent: number) => void
}

/**
 * Mock del reproductor: usa una imagen estática (backdrop) para simular el video.
 * Cuando exista el proveedor real (Mux/HLS), este componente se reemplaza por el
 * player de video manteniendo la misma interfaz de controles.
 */
export function MockPlayer({ movie, initialProgress = 0, onProgress }: MockPlayerProps) {
  const navigate = useNavigate()
  const totalSeconds = movie.runtime_minutes * 60

  const [playing, setPlaying] = useState(true)
  const [progress, setProgress] = useState(initialProgress)
  const [showControls, setShowControls] = useState(true)
  const [quality, setQuality] = useState('Auto')
  const [qualityOpen, setQualityOpen] = useState(false)
  const [subtitles, setSubtitles] = useState(false)
  const [muted, setMuted] = useState(false)
  const hideTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setProgress((p) => {
        const next = p + (100 / 90000) * 250 // película completa en ~90s
        if (next >= 100) {
          setPlaying(false)
          onProgress(100)
          return 100
        }
        return next
      })
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  useEffect(() => {
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current)
    }
  }, [])

  const wakeControls = () => {
    setShowControls(true)
    if (hideTimer.current) window.clearTimeout(hideTimer.current)
    if (playing) {
      hideTimer.current = window.setTimeout(() => setShowControls(false), 3000)
    }
  }

  useEffect(() => {
    if (playing) {
      hideTimer.current = window.setTimeout(() => setShowControls(false), 3000)
    } else {
      if (hideTimer.current) window.clearTimeout(hideTimer.current)
      setShowControls(true)
    }
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current)
    }
  }, [playing])

  const togglePlay = () => setPlaying((v) => !v)

  const seekTo = (percent: number) => {
    setProgress(Math.min(100, Math.max(0, percent)))
    wakeControls()
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {})
    else document.exitFullscreen().catch(() => {})
  }

  const elapsed = (progress / 100) * totalSeconds

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-black"
      onClick={wakeControls}
      onMouseMove={wakeControls}
    >
      <img
        src={backdropUrl(movie.slug)}
        alt={movie.title}
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition-transform duration-1000',
          playing ? 'scale-100' : 'scale-[1.02]',
        )}
        draggable={false}
      />
      <div className="absolute inset-0 bg-black/20" />

      {!playing && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            togglePlay()
          }}
          aria-label="Reproducir"
          className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/90 p-5 text-white shadow-md3-elevation2 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <PlayIcon className="h-10 w-10" />
        </button>
      )}

      {/* Top bar */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-gradient-to-b from-black/80 to-transparent p-4 transition-opacity',
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <button
          onClick={() => navigate(-1)}
          aria-label="Volver"
          className="rounded-full p-2 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <BackIcon className="h-6 w-6" />
        </button>
        <div>
          <p className="text-sm font-semibold text-white">{movie.title}</p>
          <p className="text-xs text-white/60">
            {formatClock(elapsed)} / {formatClock(totalSeconds)}
          </p>
        </div>
        <span className="ml-auto hidden rounded border border-white/30 px-1.5 py-0.5 text-[10px] text-white/80 sm:block">
          {movie.maturity_level}
        </span>
      </div>

      {/* Bottom controls */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 z-20 space-y-2 bg-gradient-to-t from-black/90 to-transparent px-4 pb-4 pt-12 transition-opacity',
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <div className="group relative h-1.5 w-full cursor-pointer rounded-full bg-white/25">
          <div className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${progress}%` }} />
          <div
            className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-accent opacity-0 shadow transition-opacity group-hover:opacity-100"
            style={{ left: `${progress}%` }}
          />
          <div className="absolute inset-0" onClick={(e) => {
            const rect = e.currentTarget.parentElement!.getBoundingClientRect()
            seekTo(((e.clientX - rect.left) / rect.width) * 100)
          }} />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); togglePlay() }}
            aria-label={playing ? 'Pausar' : 'Reproducir'}
            className="rounded-full p-2 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent"
          >
            {playing ? <PauseIcon className="h-6 w-6" /> : <PlayIcon className="h-6 w-6" />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setMuted((v) => !v) }}
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
            className={cn(
              'rounded-full p-2 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent',
              muted ? 'text-white/40' : 'text-white',
            )}
          >
            <VolumeIcon className="h-5 w-5" />
          </button>
          <span className="text-xs text-white/80">
            {formatClock(elapsed)} / {formatClock(totalSeconds)}
          </span>

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); setSubtitles((v) => !v) }}
              aria-label="Subtítulos"
              className={cn(
                'rounded-full p-2 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent',
                subtitles ? 'text-accent' : 'text-white',
              )}
            >
              <SubtitlesIcon className="h-5 w-5" />
            </button>

            <div className="relative">
              <button
                onClick={(e) => { e.stopPropagation(); setQualityOpen((v) => !v) }}
                aria-label="Calidad"
                className="flex items-center gap-1 rounded-full p-2 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent"
              >
                <SettingsIcon className="h-5 w-5" />
                <span className="text-xs font-semibold">{quality}</span>
              </button>
              {qualityOpen && (
                <div className="absolute bottom-12 right-0 w-36 rounded-md3-md bg-surface-raised p-1 shadow-md3-elevation2">
                  {QUALITIES.map((q) => (
                    <button
                      key={q}
                      onClick={(e) => {
                        e.stopPropagation()
                        setQuality(q)
                        setQualityOpen(false)
                      }}
                      className={cn(
                        'block w-full rounded-md3-sm px-3 py-1.5 text-left text-xs font-medium transition-colors hover:bg-white/10',
                        q === quality ? 'text-accent' : 'text-content-primary',
                      )}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={(e) => { e.stopPropagation(); toggleFullscreen() }}
              aria-label="Pantalla completa"
              className="rounded-full p-2 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent"
            >
              <FullscreenIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {subtitles && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 text-center">
          <p className="inline bg-black/60 px-3 py-1 text-sm text-white">
            (Subtítulos simulados — [ES] {movie.title})
          </p>
        </div>
      )}
    </div>
  )
}
