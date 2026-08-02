import { useParams } from 'react-router-dom'
import { GENRE_LABELS } from '@/data/mockData'
import { MovieGrid } from './MovieGrid'

export function CategoryPage() {
  const { slug = '' } = useParams()
  const label = GENRE_LABELS[slug] ?? 'Categoría'
  return <MovieGrid genre={slug} title={label} />
}
