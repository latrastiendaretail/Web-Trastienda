'use client'

import { useSignIn } from '@clerk/nextjs/legacy'
import { useAuth } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, Suspense } from 'react'
import Image from 'next/image'
import { safeRedirectPath } from '@/lib/safe-redirect'

const TEMAS = [
  'KPIs de tienda',
  'Liderazgo en el punto de venta',
  'Formación para managers',
  'Rutinas y hábitos',
  'Desarrollo de talento',
  'Empleabilidad',
]

const LABEL = 'block font-mono text-[10px] text-cuero uppercase tracking-[0.1em] mb-2'

function LoginForm() {
  const { isLoaded, signIn, setActive } = useSignIn()
  const { isSignedIn } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // After login, go back to where the user was trying to go
  const redirectUrl =
    typeof window === 'undefined'
      ? '/campus'
      : safeRedirectPath(searchParams.get('redirect_url'), window.location.origin)

  useEffect(() => {
    if (isSignedIn) router.replace(redirectUrl)
  }, [isSignedIn, router, redirectUrl])

  async function handleGoogleLogin() {
    if (!isLoaded) return
    setError(null)
    setGoogleLoading(true)
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: redirectUrl,
      })
    } catch (err: unknown) {
      const e = err as { errors?: { message: string }[] }
      setError(e?.errors?.[0]?.message ?? 'Error al conectar con Google')
      setGoogleLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return
    setError(null)
    setLoading(true)
    try {
      const result = await signIn.create({ identifier: email, password })
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        router.push(redirectUrl)
      } else {
        setError(`Estado inesperado: ${result.status}. Contacta con el administrador.`)
      }
    } catch (err: unknown) {
      const e = err as { errors?: { message: string }[] }
      setError(e?.errors?.[0]?.message ?? 'Credenciales incorrectas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm">
      <h2 className="font-display text-2xl font-medium text-tinta mb-6">Entra a tu campus</h2>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={googleLoading || loading || !isLoaded}
        className="w-full flex items-center justify-center gap-3 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-tinta border border-tinta hover:bg-tinta hover:text-papel transition-colors duration-200 cursor-pointer min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed mb-6"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden>
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        {googleLoading ? 'Redirigiendo...' : 'Continuar con Google'}
      </button>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-lino/60" />
        <span className="font-sans text-[14px] text-tinta/50">o</span>
        <div className="flex-1 h-px bg-lino/60" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className={LABEL}>
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border-b border-tinta/30 bg-transparent pb-3 font-sans text-base text-tinta placeholder:text-tinta/30 focus:border-tinta focus:outline-none transition-colors duration-200"
            placeholder="tu@email.com"
          />
        </div>

        <div>
          <label htmlFor="password" className={LABEL}>
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border-b border-tinta/30 bg-transparent pb-3 font-sans text-base text-tinta placeholder:text-tinta/30 focus:border-tinta focus:outline-none transition-colors duration-200"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <p className="font-sans text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !isLoaded}
          className="group w-full inline-flex items-center justify-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-tinta bg-acento hover:bg-tinta hover:text-papel transition-colors duration-200 cursor-pointer min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Entrando…' : 'Entrar al campus'}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </button>
      </form>

      <div className="mt-8 pt-8 border-t border-lino/40 flex items-center justify-between">
        <a
          href="/"
          className="font-sans text-[15px] text-tinta/65 hover:text-tinta transition-colors duration-200 cursor-pointer"
        >
          ← Volver a la web
        </a>
        <span className="font-sans text-[13px] text-tinta/45">
          Secured by <strong className="font-medium">Clerk</strong>
        </span>
      </div>
    </div>
  )
}

export default function CampusLoginPage() {
  return (
    <main className="min-h-screen bg-papel flex flex-col overflow-hidden">
      <header className="flex">
        <a href="/" className="flex items-center bg-tinta px-8 md:px-14 h-20" aria-label="La Trastienda">
          <Image src="/images/Logos/imagotipov2.svg" alt="La Trastienda" width={120} height={44} className="brightness-0 invert" priority />
        </a>
      </header>

      <div className="relative flex-1 grid items-center gap-12 px-6 md:px-14 py-12 lg:grid-cols-[1.2fr_minmax(0,24rem)] lg:gap-20">
        <div
          aria-hidden
          className="pointer-events-none select-none absolute left-[-1%] bottom-[-0.12em] font-display font-medium leading-none text-tinta/[0.04]"
          style={{ fontSize: 'clamp(8rem, 19vw, 18rem)', letterSpacing: '-0.04em' }}
        >
          CAMPUS
        </div>

        <div className="relative">
          <div className="anim-hero-1 flex items-center gap-4 mb-6">
            <div className="h-px w-10 bg-acento anim-line" />
            <span className="font-mono text-[9px] text-cuero uppercase tracking-[0.18em]">Campus de formación</span>
          </div>
          <h1
            className="anim-hero-2 font-display font-medium text-tinta tracking-[-0.025em] leading-[1.05]"
            style={{ fontSize: 'clamp(2.6rem, 6vw, 5.5rem)' }}
          >
            El comercio,{' '}
            <span className="relative inline-block">
              <em className="italic text-acento">desde dentro.</em>
              <span aria-hidden className="absolute inset-x-0 bottom-1 h-px bg-acento/30 anim-line" />
            </span>
          </h1>
        </div>

        <div className="anim-hero-3 relative w-full max-w-sm justify-self-center lg:justify-self-end">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>

      <div className="border-t border-lino py-3 overflow-hidden" aria-hidden>
        <div className="flex whitespace-nowrap anim-marquee">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="flex items-center shrink-0">
              {TEMAS.map((tema) => (
                <span key={tema} className="font-mono text-[9px] text-cuero uppercase tracking-[0.14em]">
                  <span className="px-7">{tema}</span>
                  <span className="text-acento">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
