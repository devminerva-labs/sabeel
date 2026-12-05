import { useEffect, useRef, useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { OfflineIndicator } from '@/components/OfflineIndicator'
import { ReminderBanner } from '@/components/ReminderBanner'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'
import { HomeIcon, QuranIcon, SalahIcon, ZakatIcon, ZikrIcon } from '@/components/PillarIcons'

const navItems = [
  { to: '/app', label: 'Home', Icon: HomeIcon, tint: 'var(--color-primary)' },
  { to: '/app/quran', label: 'Quran', Icon: QuranIcon, tint: 'var(--color-pillar-quran)' },
  { to: '/app/prayer', label: 'Salah', Icon: SalahIcon, tint: 'var(--color-pillar-salah)' },
  { to: '/app/zakat', label: 'Zakat', Icon: ZakatIcon, tint: 'var(--color-pillar-zakat)' },
  { to: '/app/adhkar', label: 'Zikr', Icon: ZikrIcon, tint: 'var(--color-pillar-zikr)' },
] as const

const SIGNED_OUT_BANNER_MS = 6000

export function Layout() {
  const { isDark, setTheme } = useTheme()
  const { user, isLoading } = useAuth()
  const [showSignedOutBanner, setShowSignedOutBanner] = useState(false)
  const prevUserIdRef = useRef<string | null>(null)

  // Most pages work without an account, so they don't hard-redirect when the
  // user becomes unauthenticated — they just fall back to a signed-out state
  // (e.g. HalaqahPage's NotLoggedIn). That's silent, though: if a session
  // expires mid-use, nothing tells the user why their data/avatar vanished.
  // Surface that transition once, here, for every /app/* page.
  useEffect(() => {
    if (isLoading) return
    if (prevUserIdRef.current && !user) {
      setShowSignedOutBanner(true)
    }
    prevUserIdRef.current = user?.id ?? null
  }, [user, isLoading])

  useEffect(() => {
    if (!showSignedOutBanner) return
    const timer = setTimeout(() => setShowSignedOutBanner(false), SIGNED_OUT_BANNER_MS)
    return () => clearTimeout(timer)
  }, [showSignedOutBanner])

  function toggleTheme() {
    setTheme(isDark ? 'light' : 'dark')
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <OfflineIndicator />

      {/* Sticky header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 h-11">
          <NavLink to="/app" end className="text-sm font-semibold text-primary">Sabeel</NavLink>
          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
            >
              {isDark ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-yellow-400">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            {/* Account button */}
            <NavLink
              to="/app/settings"
              aria-label="Account & Settings"
              className={({ isActive }) =>
                `p-1.5 rounded-md hover:bg-muted transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`
              }
            >
              {user ? (
                <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                  {user.email?.[0]?.toUpperCase() ?? '?'}
                </div>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
              )}
            </NavLink>
          </div>
        </div>
      </header>

      <ReminderBanner />

      {showSignedOutBanner && (
        <div className="max-w-lg mx-auto px-4 pt-3">
          <div
            role="status"
            className="rounded-xl border border-border bg-muted/60 pl-3 pr-2 py-2.5 flex items-center justify-between gap-3"
          >
            <p className="text-sm text-foreground">You've been signed out.</p>
            <button
              onClick={() => setShowSignedOutBanner(false)}
              aria-label="Dismiss"
              className="text-muted-foreground hover:text-foreground p-1 shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 px-4 py-6 pb-28 max-w-lg mx-auto w-full">
        <Outlet />
      </main>

      {/* Bottom navigation — floating pill, not a full-width bar */}
      <nav className="fixed bottom-4 inset-x-4 safe-area-pb">
        <div className="max-w-lg mx-auto flex items-center justify-around bg-background-raised rounded-full shadow-lg px-2 py-2">
          {navItems.map(({ to, label, Icon, tint }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/app'}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-full text-[11px] font-semibold transition-colors ${
                  isActive ? 'bg-muted text-foreground' : 'text-muted-foreground'
                }`
              }
              style={({ isActive }) => (isActive ? { color: tint } : undefined)}
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
