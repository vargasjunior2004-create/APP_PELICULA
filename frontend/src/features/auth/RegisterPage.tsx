import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '@/lib/auth'
import { register } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PlayIcon } from '@/components/ui/icons'

export function RegisterPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (session?.activeProfile) navigate('/', { replace: true })
    else if (session) navigate('/perfiles', { replace: true })
  }, [session, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password) {
      setError('Completa todos los campos.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await register(name.trim(), email.trim(), password)
      navigate('/perfiles')
    } catch {
      setError('No se pudo crear la cuenta.')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at 20% 10%, rgba(10,36,99,0.6) 0%, transparent 55%), radial-gradient(ellipse at 90% 90%, rgba(30,58,138,0.5) 0%, transparent 55%), #0B0B0B',
        }}
      />
      <div className="w-full max-w-md rounded-md3-lg bg-surface-raised p-8 shadow-md3-elevation2">
        <div className="mb-6 flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-md3-md bg-primary">
            <PlayIcon className="h-6 w-6 text-white" />
          </span>
          <h1 className="text-2xl font-extrabold text-content-primary">Crear cuenta</h1>
          <p className="text-sm text-content-secondary">Disfruta del catálogo de Vista</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Input
            label="Nombre"
            placeholder="María López"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
          <Input
            label="Correo electrónico"
            type="email"
            placeholder="maria@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          {error && <p className="text-sm text-md3-error">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Creando…' : 'Registrarme'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-content-secondary">
          ¿Ya tienes cuenta?{' '}
          <button
            onClick={() => navigate('/entrar')}
            className="font-semibold text-accent hover:underline"
          >
            Inicia sesión
          </button>
        </p>
      </div>
    </div>
  )
}
