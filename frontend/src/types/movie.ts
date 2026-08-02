export interface Movie {
  id: number
  slug: string
  title: string
  overview: string
  release_year: number
  runtime_minutes: number
  rating: number
  genres: string[]
  maturity_level: string
  featured?: boolean
  /** % de avance para "Continuar viendo" (agregado por la API mock) */
  progress?: number
  /** true si está en Mi Lista (agregado por la API mock) */
  in_list?: boolean
}

export interface HomeRow {
  title: string
  movies: Movie[]
}

export interface HomeData {
  hero: Movie
  rows: HomeRow[]
}
