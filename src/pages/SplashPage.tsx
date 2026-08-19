import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

// Visually continues the static #boot-splash inlined in index.html (which
// paints before the JS bundle loads) — same colors/marks, so there's no
// flash when React takes over. Holds for a minimum duration so it reads as
// a real splash even when auth resolves instantly, then routes to /app for
// a returning signed-in user or /login otherwise — the standard "check
// auth during splash" native-app pattern, not a marketing page.
const MIN_DISPLAY_MS = 10000
const navigationStart = performance.now()

export function SplashPage() {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isLoading) return

    const elapsed = performance.now() - navigationStart
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed)
    const timer = setTimeout(() => {
      navigate(user ? '/app' : '/login', { replace: true })
    }, remaining)

    return () => clearTimeout(timer)
  }, [isLoading, user, navigate])

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-1"
      style={{ background: 'radial-gradient(circle at 50% 32%, #204a30, #0f2417 75%)' }}
      aria-hidden="true"
    >
      <span
        className="leading-none"
        style={{
          fontFamily: "'Amiri Quran', 'Scheherazade New', 'Noto Naskh Arabic', serif",
          fontSize: '5.5rem',
          color: '#faf8f2',
          textShadow: '0 0 40px rgba(212, 160, 23, 0.35)',
        }}
      >
        س
      </span>
      <span
        className="mt-2 uppercase"
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: '0.95rem',
          fontWeight: 800,
          letterSpacing: '0.16em',
          color: '#faf8f2',
        }}
      >
        Sabeel
      </span>
      <div
        className="mt-8 w-6 h-6 rounded-full animate-spin"
        style={{ border: '2px solid rgba(250, 248, 242, 0.25)', borderTopColor: '#faf8f2' }}
      />
    </div>
  )
}
