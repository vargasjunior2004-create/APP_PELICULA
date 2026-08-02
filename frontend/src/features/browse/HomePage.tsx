import { useEffect, useState } from 'react'
import type { HomeData } from '@/types/movie'
import { getHome, isInWatchlist, toggleWatchlist } from '@/lib/api'
import { Hero } from '@/components/layout/Hero'
import { RowCarousel } from '@/components/carousel/RowCarousel'
import { Skeleton } from '@/components/ui/Skeleton'

export function HomePage() {
  const [home, setHome] = useState<HomeData | null>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    getHome().then(setHome)
  }, [])

  const toggleHeroList = () => {
    if (!home) return
    toggleWatchlist(home.hero.id)
    setTick((t) => t + 1)
  }

  if (!home) {
    return (
      <div>
        <Skeleton className="h-[60vh] w-full rounded-none md:h-[75vh]" />
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-6 w-48" />
              <div className="flex gap-3">
                {[0, 1, 2, 3, 4, 5].map((j) => (
                  <Skeleton key={j} className="h-48 w-32 shrink-0 sm:w-40 md:w-44 lg:w-48" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <Hero
        movie={home.hero}
        inList={isInWatchlist(home.hero.id)}
        onToggleList={toggleHeroList}
      />
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {home.rows.map((row) => (
          <RowCarousel key={row.title} title={row.title} movies={row.movies} />
        ))}
      </div>
    </div>
  )
}
