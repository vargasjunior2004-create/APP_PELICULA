import { Outlet, Navigate } from 'react-router-dom'
import { useSession } from '@/lib/auth'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { BottomNav } from '@/components/layout/BottomNav'

/** Guarda el acceso a la app: requiere sesión y perfil activo. */
function GuardLayout() {
  const session = useSession()
  if (!session) return <Navigate to="/entrar" replace />
  if (!session.activeProfile) return <Navigate to="/perfiles" replace />
  return <MainLayout />
}

export function MainLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pb-24 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  )
}

export default GuardLayout
