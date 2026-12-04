import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'
import { usePushNotifications } from '@/hooks/usePushNotifications'

export function SettingsPage() {
  const { theme, setTheme, isDark } = useTheme()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const push = usePushNotifications(user?.id)

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  function handleRefresh() {
    window.location.reload()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-[1.625rem] font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Account</h1>

      {/* Account info */}
      {user ? (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Signed in as</h2>
          <div className="rounded-2xl bg-background-raised p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-base">
                {user.email?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
                <p className="text-xs text-muted-foreground">
                  {user.app_metadata?.provider === 'google' ? 'Google account' : 'Email account'}
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleRefresh}
                className="flex-1 rounded-full bg-muted px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/70 transition-colors flex items-center justify-center gap-1.5"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10" />
                  <polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
                Refresh
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 rounded-full bg-red-50 dark:bg-red-900/20 px-3 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-background-raised p-4 space-y-3 shadow-sm">
          <p className="text-sm text-muted-foreground">You're not signed in. Sign in to sync your progress across devices.</p>
          <Link
            to="/login"
            className="block w-full rounded-full bg-primary text-primary-foreground px-3 py-2.5 text-sm font-semibold text-center hover:opacity-90 transition-opacity shadow-lg"
          >
            Sign in
          </Link>
        </div>
      )}

      {/* Notifications — push requires an account (server needs synced
          prayer/zikr/quran state to know what's already been done) */}
      {user && push.supported && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Notifications</h2>
          {push.needsIosInstall ? (
            <div className="rounded-2xl bg-background-raised p-4 shadow-sm">
              <p className="text-sm text-foreground">Install Sabeel to get notifications</p>
              <p className="text-xs text-muted-foreground mt-1">
                iOS only allows notifications for installed apps. Tap Share, then "Add to Home Screen," then open
                Sabeel from your Home Screen and come back here.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-background-raised p-4 space-y-2 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">Salah, Zikr &amp; Quran reminders</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Real notifications at your prayer times, even when Sabeel is closed.
                  </p>
                </div>
                <button
                  onClick={push.subscribed ? push.disable : push.enable}
                  disabled={push.loading}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
                    push.subscribed
                      ? 'bg-muted text-foreground hover:bg-muted/70'
                      : 'bg-primary text-primary-foreground hover:opacity-90'
                  }`}
                >
                  {push.loading ? '…' : push.subscribed ? 'Disable' : 'Enable'}
                </button>
              </div>
              {push.error && <p className="text-xs text-red-600 dark:text-red-400">{push.error}</p>}
            </div>
          )}
        </div>
      )}

      {/* Appearance */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Appearance</h2>
        <div className="flex gap-1 bg-muted rounded-full p-1">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`flex-1 rounded-full px-3 py-2 text-sm font-semibold capitalize transition-colors ${
                theme === t
                  ? 'bg-background-raised text-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Currently: {isDark ? 'Dark' : 'Light'} mode
        </p>
      </div>

      {/* Admin link — only visible to admin */}
      {user?.id && ['41dc3097-39b0-482f-a087-62c9a6bdbc5d', 'c0910e56-47e9-4474-bff6-5cdb747c555f'].includes(user.id) && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Admin</h2>
          <Link
            to="/app/admin"
            className="block rounded-2xl bg-background-raised px-4 py-3 text-sm font-medium text-foreground shadow-sm hover:shadow-md transition-shadow"
          >
            User Dashboard
            <span className="block text-xs text-muted-foreground mt-0.5">View all signed-in users and their progress</span>
          </Link>
        </div>
      )}

      {/* About */}
      <div className="space-y-2">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">About</h2>
        <p className="text-sm text-muted-foreground">
          Sabeel v1.0 — Your path to Allah. Quran, Salah, Zakat, and Zikr.
        </p>
      </div>
    </div>
  )
}
