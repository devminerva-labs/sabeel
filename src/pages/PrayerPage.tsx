import { useMemo, useEffect, useState, useCallback } from 'react'
import { PrayerCard } from '@/components/PrayerCard'
import { usePrayerLog } from '@/hooks/usePrayerLog'
import { useVoluntaryPrayers } from '@/hooks/useVoluntaryPrayers'
import { useGeolocation } from '@/hooks/useGeolocation'
import { useAuth } from '@/hooks/useAuth'
import { useSalahStats } from '@/hooks/useSalahStats'
import { useNextPrayer } from '@/hooks/useNextPrayer'
import { useShareCard } from '@/hooks/useShareCard'
import type { PrayerName } from '@/types'
import {
  getPrayerTimes,
  formatPrayerTime,
  CALCULATION_METHODS,
  getSavedCalculationMethod,
  saveCalculationMethod,
  saveCoordinates,
  type CalculationMethodKey,
} from '@/lib/prayer-times'
import { FARD_PRAYERS, RAWATIB_PRAYERS, STANDALONE_PRAYERS, ALL_VOLUNTARY_PRAYERS } from '@/content/prayer-data'

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// Common city coordinates
const COMMON_CITIES = [
  { name: 'Makkah', lat: 21.4225, lng: 39.8262 },
  { name: 'Madinah', lat: 24.5247, lng: 39.5692 },
  { name: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { name: 'Istanbul', lat: 41.0082, lng: 28.9784 },
  { name: 'London', lat: 51.5074, lng: -0.1278 },
  { name: 'New York', lat: 40.7128, lng: -74.0060 },
  { name: 'Lagos', lat: 6.5244, lng: 3.3792 },
  { name: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Karachi', lat: 24.8607, lng: 67.0011 },
  { name: 'Kuala Lumpur', lat: 3.1390, lng: 101.6869 },
]

export function PrayerPage() {
  const { user } = useAuth()
  const { getStatus, togglePrayer, prayedCount, date, records: prayerRecords } = usePrayerLog(user?.id)
  const { isCompleted, toggle, completedCount, weeklyCount } = useVoluntaryPrayers()
  const { status: geoStatus, error: geoError, requestLocation, clearLocation, hasCoords } = useGeolocation()
  const { streak, onTimeRate, setKhushuRating } = useSalahStats()
  const next = useNextPrayer()
  const { share: shareCard, portal: sharePortal } = useShareCard()

  async function handleShareSalah() {
    await shareCard(
      { kind: 'salah-streak', streakDays: streak },
      { filename: 'sabeel-salah-streak.png', title: 'My Salah streak', text: `${streak}-day Salah streak on Sabeel` },
    )
  }

  async function handleShareSunnah() {
    await shareCard(
      { kind: 'voluntary-streak', weeklyCount },
      { filename: 'sabeel-sunnah-streak.png', title: 'My Sunnah prayers', text: `${weeklyCount} Sunnah prayers this week on Sabeel` },
    )
  }
  const [khushuDismissed, setKhushuDismissed] = useState<Set<PrayerName>>(new Set())

  const [method, setMethod] = useState<CalculationMethodKey>(getSavedCalculationMethod)
  // Bump to force recompute after geolocation changes
  const [coordsVersion, setCoordsVersion] = useState(0)
  // Bump at midnight so prayer times recompute for the new day
  const [dateVersion, setDateVersion] = useState(0)
  useEffect(() => {
    const now = new Date()
    const msUntilMidnight =
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
    const timer = setTimeout(() => setDateVersion((v) => v + 1), msUntilMidnight + 500)
    return () => clearTimeout(timer)
  }, [dateVersion])
  // Manual location input state
  const [showManualInput, setShowManualInput] = useState(false)
  const [manualLat, setManualLat] = useState('')
  const [manualLng, setManualLng] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)

  // Auto-request geolocation on mount if no saved coords
  useEffect(() => {
    if (!hasCoords) {
      requestLocation()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // When geolocation completes, bump version to recalculate times
  useEffect(() => {
    if (geoStatus === 'granted') {
      setCoordsVersion((v) => v + 1)
    }
  }, [geoStatus])

  const handleManualLocationSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    setManualError(null)
    const lat = parseFloat(manualLat)
    const lng = parseFloat(manualLng)
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setManualError('Invalid coordinates. Latitude: -90 to 90, Longitude: -180 to 180')
      return
    }
    saveCoordinates(lat, lng)
    setCoordsVersion((v) => v + 1)
    setShowManualInput(false)
  }, [manualLat, manualLng])

  const handleCitySelect = useCallback((lat: number, lng: number) => {
    saveCoordinates(lat, lng)
    setManualLat(lat.toString())
    setManualLng(lng.toString())
    setCoordsVersion((v) => v + 1)
    setShowManualInput(false)
  }, [])

  const handleClearLocation = useCallback(() => {
    clearLocation()
    setCoordsVersion((v) => v + 1)
    setManualLat('')
    setManualLng('')
  }, [])

  const handleMethodChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMethod = e.target.value as CalculationMethodKey
    saveCalculationMethod(newMethod)
    setMethod(newMethod)
  }, [])

  const times = useMemo(
    () => getPrayerTimes(new Date()),
    [method, coordsVersion, dateVersion] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const pendingKhushuPrayer = prayerRecords
    .filter((r) => r.status === 'prayed' && r.prayedAt && r.khushuRating == null && !khushuDismissed.has(r.prayer))
    .sort((a, b) => (b.prayedAt! > a.prayedAt! ? 1 : -1))[0]

  const locationLabel =
    geoStatus === 'requesting'
      ? 'Detecting your location...'
      : geoStatus === 'granted'
        ? 'Using your location'
        : geoStatus === 'denied' || geoStatus === 'unavailable'
          ? geoError ?? 'Using default (Makkah)'
          : 'Using default (Makkah)'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.625rem] font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Prayer Tracker</h1>
        <p className="text-sm text-muted-foreground">{formattedDate}</p>
      </div>

      {/* Streak + on-time — grace-based, non-punitive; see plans/sabeel-four-pillar-redesign.md */}
      <div className="flex gap-3">
        <div className="flex-1 relative rounded-2xl bg-background-raised p-3.5 text-center shadow-sm">
          {streak > 0 && (
            <button
              onClick={handleShareSalah}
              aria-label="Share your streak"
              className="absolute top-2 right-2 h-6 w-6 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <ShareIcon className="h-3.5 w-3.5" />
            </button>
          )}
          <p className="text-2xl font-extrabold tabular-nums tracking-tight" style={{ color: 'var(--color-pillar-salah)' }}>
            {streak}
          </p>
          <p className="text-[11px] text-muted-foreground uppercase tracking-wide mt-1.5">Day streak</p>
        </div>
        <div className="flex-1 rounded-2xl bg-background-raised p-3.5 text-center shadow-sm">
          <p className="text-2xl font-extrabold tabular-nums tracking-tight" style={{ color: 'var(--color-pillar-salah)' }}>
            {Math.round(onTimeRate * 100)}%
          </p>
          <p className="text-[11px] text-muted-foreground uppercase tracking-wide mt-1.5">On time / week</p>
        </div>
      </div>

      {/* Fard Prayers — no heading/instructions clutter, matches the reference layout */}
      <div className="space-y-3">
        {FARD_PRAYERS.map((prayer) => (
          <PrayerCard
            key={prayer.name}
            prayer={prayer}
            time={formatPrayerTime(times[prayer.name])}
            status={getStatus(prayer.name)}
            onToggle={() => togglePrayer(prayer.name)}
            isNext={!getStatus(prayer.name) && next.name === prayer.name}
          />
        ))}
      </div>

      {/* Khushu rating — optional, private, never shown as a trend or average */}
      {pendingKhushuPrayer && (
        <div className="rounded-2xl bg-background-raised p-4 space-y-2 shadow-sm">
          <p className="text-sm font-semibold text-foreground">
            How was your focus in {capitalize(pendingKhushuPrayer.prayer)}?
          </p>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={async () => {
                  await setKhushuRating(pendingKhushuPrayer.date, pendingKhushuPrayer.prayer, n)
                }}
                className="h-8 w-8 rounded-full border border-border text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setKhushuDismissed((prev) => new Set(prev).add(pendingKhushuPrayer.prayer))}
              className="ml-auto text-xs text-muted-foreground hover:text-foreground"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="rounded-lg bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
        {prayedCount}/5 prayers prayed · {completedCount}/{ALL_VOLUNTARY_PRAYERS.length} Sunnah completed
      </div>

      {/* Sunnah Rawatib */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Sunnah Rawatib</h2>
          {weeklyCount > 0 && (
            <button
              onClick={handleShareSunnah}
              aria-label="Share your Sunnah prayers"
              className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <ShareIcon className="h-[18px] w-[18px]" />
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">12 rakats of regular Sunnah prayers</p>
        <div className="space-y-2">
          {RAWATIB_PRAYERS.map((prayer) => (
            <label
              key={prayer.type}
              className="flex items-center gap-3 rounded-2xl bg-background-raised p-3.5 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
            >
              <input
                type="checkbox"
                checked={isCompleted(prayer.type)}
                onChange={() => toggle(prayer.type)}
                className="h-5 w-5 rounded border-border accent-primary"
              />
              <div className="flex-1">
                <p className="text-sm font-medium">{prayer.english}</p>
                <p className="text-xs text-muted-foreground font-arabic">{prayer.arabic} · {prayer.rakats} rakats</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Standalone voluntary */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Additional Prayers</h2>
        <div className="space-y-2">
          {STANDALONE_PRAYERS.map((prayer) => (
            <label
              key={prayer.type}
              className="flex items-center gap-3 rounded-2xl bg-background-raised p-3.5 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
            >
              <input
                type="checkbox"
                checked={isCompleted(prayer.type)}
                onChange={() => toggle(prayer.type)}
                className="h-5 w-5 rounded border-border accent-primary"
              />
              <div className="flex-1">
                <p className="text-sm font-medium">{prayer.english}</p>
                <p className="text-xs text-muted-foreground font-arabic">{prayer.arabic} · {prayer.rakats} rakats</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Location & method settings — moved out of the primary flow so the tracker stays uncluttered */}
      <details className="rounded-xl border border-border bg-background-raised p-4">
        <summary className="text-sm font-semibold text-foreground cursor-pointer">
          Location & calculation method
        </summary>
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{locationLabel}</span>
            <div className="flex items-center gap-2">
              {(geoStatus === 'denied' || geoStatus === 'idle' || geoStatus === 'unavailable') && (
                <>
                  <button
                    onClick={requestLocation}
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    {geoStatus === 'denied' ? 'Retry' : 'Detect'}
                  </button>
                  <span className="text-xs text-muted-foreground">|</span>
                  <button
                    onClick={() => setShowManualInput(!showManualInput)}
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    Manual
                  </button>
                </>
              )}
              {hasCoords && (
                <button
                  onClick={handleClearLocation}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Manual location input */}
          {showManualInput && (
            <form onSubmit={handleManualLocationSubmit} className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-medium text-foreground">Enter coordinates or select a city:</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  placeholder="Latitude"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  className="flex-1 text-sm rounded-md border border-border bg-background px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Longitude"
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                  className="flex-1 text-sm rounded-md border border-border bg-background px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-primary text-primary-foreground text-sm rounded-md hover:opacity-90"
                >
                  Set
                </button>
              </div>
              {manualError && <p className="text-xs text-red-500">{manualError}</p>}
              <div className="flex flex-wrap gap-1 pt-1">
                {COMMON_CITIES.map((city) => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => handleCitySelect(city.lat, city.lng)}
                    className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/70 transition-colors"
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </form>
          )}

          <div>
            <label htmlFor="calc-method" className="text-xs text-muted-foreground block mb-1">
              Calculation method
            </label>
            <select
              id="calc-method"
              value={method}
              onChange={handleMethodChange}
              className="w-full text-sm rounded-md border border-border bg-background px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {Object.entries(CALCULATION_METHODS).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </details>

      <details className="rounded-xl border border-border bg-background-raised p-4">
        <summary className="text-sm font-semibold text-foreground cursor-pointer">
          Planning your day around Salah
        </summary>
        <p className="text-xs text-muted-foreground leading-relaxed mt-3">
          Rather than fitting salah into your schedule, build your schedule
          around it — the five prayers already divide the day into natural
          blocks of focused work between them. Know tomorrow's Fajr and
          Maghrib times tonight, and treat each prayer as a hard stop, not an
          interruption to negotiate around.
        </p>
      </details>
      {sharePortal}
    </div>
  )
}

function ShareIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  )
}
