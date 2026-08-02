import { Navigate, Route, Routes } from 'react-router-dom'
import { useSession } from '@/lib/auth'
import GuardLayout from '@/components/layout/AppLayout'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { ProfilesPage } from '@/features/account/ProfilesPage'
import { HomePage } from '@/features/browse/HomePage'
import { PeliculasPage } from '@/features/browse/PeliculasPage'
import { CategoryPage } from '@/features/browse/CategoryPage'
import { SearchPage } from '@/features/browse/SearchPage'
import { MovieDetailPage } from '@/features/browse/MovieDetailPage'
import { MyListPage } from '@/features/mylist/MyListPage'
import { WatchPage } from '@/features/watch/WatchPage'

function WatchRoute() {
  const session = useSession()
  if (!session) return <Navigate to="/entrar" replace />
  if (!session.activeProfile) return <Navigate to="/perfiles" replace />
  return <WatchPage />
}

export default function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/perfiles" element={<ProfilesPage />} />

      <Route element={<GuardLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/peliculas" element={<PeliculasPage />} />
        <Route path="/categoria/:slug" element={<CategoryPage />} />
        <Route path="/buscar" element={<SearchPage />} />
        <Route path="/pelicula/:id" element={<MovieDetailPage />} />
        <Route path="/mi-lista" element={<MyListPage />} />
      </Route>

      <Route path="/ver/:id" element={<WatchRoute />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
