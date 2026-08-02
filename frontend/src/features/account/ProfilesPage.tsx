import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useSession } from '@/lib/auth'
import { addProfile, logout, selectProfile } from '@/lib/api'
import { ProfileCard } from '@/components/cards/ProfileCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LogoutIcon, PlusIcon, PlayIcon } from '@/components/ui/icons'

export function ProfilesPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [kids, setKids] = useState(false)

  if (!session) return <Navigate to="/entrar" replace />

  const handleSelect = (id: number) => {
    selectProfile(id)
    navigate('/')
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addProfile(name.trim(), kids)
    setName('')
    setKids(false)
    setAdding(false)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-4 py-10">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-md3-sm bg-primary">
          <PlayIcon className="h-5 w-5 text-white" />
        </span>
        <span className="text-xl font-extrabold text-content-primary">Vista</span>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-bold text-content-primary">¿Quién está viendo?</h1>
        <p className="mt-1 text-sm text-content-secondary">{session.user.email}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {session.profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            selected={session.activeProfile?.id === profile.id}
            onSelect={handleSelect}
          />
        ))}
        <button
          onClick={() => setAdding((v) => !v)}
          className="flex flex-col items-center gap-2 rounded-md3-md p-3 text-content-secondary transition-colors hover:bg-surface-raised hover:text-content-primary focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="flex h-24 w-24 items-center justify-center rounded-md3-md border-2 border-dashed border-md3-outline sm:h-32 sm:w-32">
            <PlusIcon className="h-8 w-8" />
          </span>
          <span className="text-sm font-medium">Agregar perfil</span>
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="w-full max-w-sm space-y-4 rounded-md3-md bg-surface-raised p-5">
          <Input
            label="Nombre del perfil"
            placeholder="Ej. Lucas"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <label className="flex items-center gap-2 text-sm text-content-secondary">
            <input
              type="checkbox"
              checked={kids}
              onChange={(e) => setKids(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Perfil infantil (contenido apto para todos)
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={!name.trim()}>
              Crear
            </Button>
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      <Button
        variant="ghost"
        onClick={() => {
          logout()
          navigate('/entrar')
        }}
      >
        <LogoutIcon className="h-4 w-4" />
        Cerrar sesión
      </Button>
    </div>
  )
}
