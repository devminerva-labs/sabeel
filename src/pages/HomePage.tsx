import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { usePrayerLog } from '@/hooks/usePrayerLog'
import { useZakatObligation } from '@/hooks/useZakatObligation'
import { useAdhkarSession } from '@/hooks/useAdhkarSession'
import { useLastReadingBookmark } from '@/hooks/useLastReadingBookmark'
import { useRecitationStreak } from '@/hooks/useRecitationStreak'
import { useNextPrayer } from '@/hooks/useNextPrayer'
import { useShareCard } from '@/hooks/useShareCard'
import { getPrayerTimes, formatPrayerTime } from '@/lib/prayer-times'
import { formatHijriDate } from '@/lib/hijri-date'
import { getHaulDueDate, daysUntil } from '@/lib/zakat'
import { currentTimeCategory } from '@/lib/adhkar-time'
import { PRAYER_ICONS } from '@/components/PrayerIcons'
import { QuranIcon, SalahIcon, ZakatIcon, ZikrIcon } from '@/components/PillarIcons'
import { JUZ_DATA } from '@/content/juz-data'
import { CATEGORIES } from '@/content/adhkar-data'
import type { PrayerName } from '@/types'

const FARD_ORDER: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
const GREETING_VISIBLE_MS = 3000

function firstNameFromEmail(email?: string | null): string | null {
  if (!email) return null
  const local = email.split('@')[0]?.split(/[.\d_+-]/)[0]
  if (!local) return null
  return local.charAt(0).toUpperCase() + local.slice(1)
}

export function HomePage() {
  const navigate = useNavigate()
  const { user, isLoading: authLoading } = useAuth()
  const { prayedCount } = usePrayerLog(user?.id)
  const { obligation } = useZakatObligation()
  const zikrCategory = currentTimeCategory()
  const { completed: zikrDone } = useAdhkarSession(zikrCategory, user?.id)
  const bookmark = useLastReadingBookmark()
  const { streak: quranStreak } = useRecitationStreak(user?.id)
  const { share: shareCard, portal: sharePortal } = useShareCard()

  const now = new Date()
  const times = getPrayerTimes(now)
  const next = useNextPrayer()

  const name = firstNameFromEmail(user?.email)

  // Greets once per visit, then gets out of the way so the dashboard content
  // isn't competing with a line of text that's only useful for a moment.
  // The countdown only starts once auth has resolved, so a slow session
  // fetch can't make the greeting disappear before the user's name appears.
  const [greetingVisible, setGreetingVisible] = useState(true)
  useEffect(() => {
    if (authLoading) return
    const timer = setTimeout(() => setGreetingVisible(false), GREETING_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [authLoading])

  // `undefined` means the bookmark query hasn't resolved yet (Dexie's
  // useLiveQuery always starts at undefined) — don't render the featured
  // card's content until we actually know, or a returning reader briefly
  // sees the "no bookmark" copy on every visit.
  const bookmarkLoaded = bookmark !== undefined
  const bookmarkJuz = bookmark ? JUZ_DATA.find((j) => j.id === bookmark.juzNumber) : null

  const zakatStat = obligation
    ? `Haul in ${daysUntil(getHaulDueDate(obligation.haulStartDate))}d`
    : 'Calculator'

  const zikrLabel = CATEGORIES.find((c) => c.id === zikrCategory)?.label ?? 'Zikr'
  const zikrStat = zikrDone ? `${zikrLabel} done` : `${zikrLabel} pending`

  async function handleShareQuran(e: React.MouseEvent) {
    e.stopPropagation()
    if (!bookmark) return
    await shareCard(
      { kind: 'quran-streak', streakDays: quranStreak, juz: bookmark.juzNumber, juzName: bookmarkJuz?.name },
      { filename: 'sabeel-quran-progress.png', title: 'My Quran progress', text: 'Tracking my Quran reading on Sabeel' },
    )
  }

  // Quran gets its own featured card below (merged with what used to be a
  // separate "Continue Reading" card), so the tri-row only carries the
  // other three pillars.
  const tiles = [
    { label: 'Salah', stat: `${prayedCount}/5 today`, tint: 'var(--color-pillar-salah)', to: '/app/prayer', Icon: SalahIcon },
    { label: 'Zakat', stat: zakatStat, tint: 'var(--color-pillar-zakat)', to: '/app/zakat', Icon: ZakatIcon },
    { label: 'Zikr', stat: zikrStat, tint: 'var(--color-pillar-zikr)', to: '/app/adhkar', Icon: ZikrIcon },
  ]

  // Driven by bookmark.juzNumber directly (not the JUZ_DATA lookup above) so
  // a corrupted/out-of-range juzNumber can't show "0 of 30" under a headline
  // that still displays the real number.
  const quranProgressPct = ((bookmark?.juzNumber ?? 0) / JUZ_DATA.length) * 100

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          {formatHijriDate(now)}
        </p>
        <div
          className="grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none"
          style={{ gridTemplateRows: greetingVisible ? '1fr' : '0fr', opacity: greetingVisible ? 1 : 0 }}
        >
          <div className="overflow-hidden">
            <p className="text-[1.75rem] font-semibold text-foreground mt-1 tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              Assalamu Alaikum{name ? `, ${name}` : ''}
            </p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[var(--radius-lg)] p-5 bg-background-raised shadow-card">
        <div
          className="absolute pointer-events-none"
          style={{ top: '-35%', right: '-18%', width: '65%', height: '130%', background: 'radial-gradient(circle, color-mix(in srgb, var(--color-glow-gold) 24%, transparent), transparent 65%)' }}
        />
        <p className="relative text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          Next — {next.name.charAt(0).toUpperCase() + next.name.slice(1)}
        </p>
        <p
          className="relative text-[2.125rem] font-semibold mt-1 mb-3 tracking-tight text-primary"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {(() => {
            const diffMs = next.time.getTime() - now.getTime()
            const mins = Math.max(0, Math.round(diffMs / 60000))
            const h = Math.floor(mins / 60)
            const m = mins % 60
            return h > 0 ? `in ${h}h ${m}m` : `in ${m}m`
          })()}
        </p>
        <div className="relative flex justify-between">
          {FARD_ORDER.map((p) => {
            const Icon = PRAYER_ICONS[p]
            const isNext = p === next.name
            return (
              <div key={p} className="flex flex-col items-center gap-1">
                <Icon className={`h-4 w-4 ${isNext ? 'text-foreground' : 'text-muted-foreground'}`} />
                <span className={`text-xs ${isNext ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </span>
                <span className={`text-xs tabular-nums ${isNext ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                  {formatPrayerTime(times[p])}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {bookmarkLoaded && (
        <div className="relative w-full rounded-[var(--radius-lg)] bg-background-raised shadow-card">
          <button
            onClick={() =>
              navigate('/app/quran', bookmark ? { state: { resumeJuz: bookmark.juzNumber } } : undefined)
            }
            className="w-full text-left p-[1.375rem]"
          >
            <div className="flex items-center gap-2 pr-8">
              <span
                className="h-7 w-7 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'color-mix(in srgb, var(--color-pillar-quran) 14%, var(--color-background-raised))', color: 'var(--color-pillar-quran)' }}
              >
                <QuranIcon className="h-[15px] w-[15px]" />
              </span>
              <span className="text-[0.625rem] font-bold uppercase tracking-wide text-muted-foreground">
                Quran — {bookmark ? 'Continue Reading' : 'Start Reading'}
              </span>
            </div>
            <p
              className="text-[1.75rem] font-semibold mt-3 tracking-tight text-primary"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {bookmark ? `Juz ${bookmark.juzNumber}` : 'Begin Juz 1'}
              {bookmarkJuz && (
                <span className="text-base font-normal text-muted-foreground ml-2" style={{ fontFamily: 'var(--font-sans)' }}>
                  {bookmarkJuz.name}
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {bookmark ? `Page ${bookmark.page + 1} · ${bookmarkJuz?.startSurah ?? ''}` : 'Tap to start your first Juz'}
            </p>
            <div className="h-[5px] rounded-full bg-muted mt-4 overflow-hidden">
              <div className="h-full rounded-full bg-primary" style={{ width: `${quranProgressPct}%` }} />
            </div>
            <p className="text-[0.6875rem] text-muted-foreground mt-2">
              {bookmark?.juzNumber ?? 0} of {JUZ_DATA.length} Juz
            </p>
          </button>
          {bookmark && (
            <button
              onClick={handleShareQuran}
              aria-label="Share your Quran progress"
              className="absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <ShareIcon className="h-[18px] w-[18px]" />
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map(({ label, stat, tint, to, Icon }) => (
          <button
            key={label}
            onClick={() => navigate(to)}
            className="rounded-[var(--radius)] bg-background-raised p-3.5 text-left shadow-sm hover:shadow-md transition-shadow"
          >
            <div
              className="h-9 w-9 rounded-full flex items-center justify-center mb-2.5"
              style={{ backgroundColor: `color-mix(in srgb, ${tint} 14%, var(--color-background-raised))`, color: tint }}
            >
              <Icon className="h-4 w-4" />
            </div>
            <p className="text-sm font-bold text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">{stat}</p>
          </button>
        ))}
      </div>

      <MoreSection />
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

function MoreSection() {
  const navigate = useNavigate()
  const items = [
    { label: 'Stories of the Prophets', to: '/app/prophets', Icon: StoriesIcon },
    { label: 'Halaqah', to: '/app/halaqah', Icon: HalaqahIcon },
    { label: 'Musabaqah', to: '/app/musabaqah', Icon: MusabaqahIcon },
  ]
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">More</p>
      <div className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map(({ label, to, Icon }) => (
          <button
            key={to}
            onClick={() => navigate(to)}
            className="flex items-center gap-2 shrink-0 whitespace-nowrap rounded-full bg-background-raised px-4 py-2.5 text-[13px] font-semibold text-foreground shadow-sm hover:shadow-md transition-shadow"
          >
            <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function StoriesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z" />
      <path d="M4 19.5V6.5" />
    </svg>
  )
}

function HalaqahIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6" />
      <path d="M17 4.5a3 3 0 0 1 0 5.9M22 21c0-2.8-2-5-4.5-5.8" />
    </svg>
  )
}

function MusabaqahIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
    </svg>
  )
}
