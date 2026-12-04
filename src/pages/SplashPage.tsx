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
      className="fixed inset-0 flex flex-col items-center justify-center gap-1 overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 32%, #204a30, #0f2417 75%)' }}
      aria-hidden="true"
    >
      <div
        className="absolute pointer-events-none"
        style={{
          top: '18%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '20rem',
          height: '20rem',
          background: 'radial-gradient(circle, rgba(232, 185, 79, 0.16), transparent 70%)',
        }}
      />
      <span
        className="leading-none relative"
        style={{
          fontFamily: "'Amiri Quran', 'Scheherazade New', 'Noto Naskh Arabic', serif",
          fontSize: '7rem',
          color: '#faf8f2',
          textShadow: '0 0 56px rgba(232, 185, 79, 0.4)',
        }}
      >
        س
      </span>
      <div
        style={{
          width: '1.5rem',
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(232, 185, 79, 0.6), transparent)',
          margin: '20px 0 16px',
        }}
      />
      <span
        className="uppercase"
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: '1.0625rem',
          fontWeight: 800,
          letterSpacing: '0.22em',
          color: '#faf8f2',
        }}
      >
        Sabeel
      </span>
      <p
        style={{
          fontFamily: "'Fraunces', Georgia, serif",
          fontSize: '1rem',
          color: 'rgba(250, 248, 242, 0.72)',
          marginTop: '10px',
          letterSpacing: '0.01em',
        }}
      >
        <em style={{ fontStyle: 'italic', color: '#e8b94f' }}>Your path,</em> to Allah.
      </p>
      <div
        className="mt-10 w-6 h-6 rounded-full animate-spin"
        style={{ border: '2px solid rgba(250, 248, 242, 0.25)', borderTopColor: '#e8b94f' }}
      />
    </div>
  )
}
