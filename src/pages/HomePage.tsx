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

function firstNameFromEmail(email?: string | null): string | null {
  if (!email) return null
  const local = email.split('@')[0]?.split(/[.\d_+-]/)[0]
  if (!local) return null
  return local.charAt(0).toUpperCase() + local.slice(1)
}

export function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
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

  const bookmarkJuz = bookmark ? JUZ_DATA.find((j) => j.id === bookmark.juzNumber) : null
  const quranStat = bookmarkJuz ? `Juz ${bookmarkJuz.id} · ${bookmarkJuz.startSurah}` : 'Start reading'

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

  const tiles = [
    { label: 'Quran', stat: quranStat, tint: 'var(--color-pillar-quran)', to: '/app/quran', Icon: QuranIcon },
    { label: 'Salah', stat: `${prayedCount}/5 today`, tint: 'var(--color-pillar-salah)', to: '/app/prayer', Icon: SalahIcon },
    { label: 'Zakat', stat: zakatStat, tint: 'var(--color-pillar-zakat)', to: '/app/zakat', Icon: ZakatIcon },
    { label: 'Zikr', stat: zikrStat, tint: 'var(--color-pillar-zikr)', to: '/app/adhkar', Icon: ZikrIcon },
  ]

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
          {formatHijriDate(now)}
        </p>
        <p className="text-[1.75rem] font-semibold text-foreground mt-1 tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
          Assalamu Alaikum{name ? `, ${name}` : ''}
        </p>
      </div>

      <div
        className="relative overflow-hidden rounded-[2rem] p-5 text-white shadow-xl"
        style={{ background: 'linear-gradient(155deg, var(--color-primary), var(--color-secondary))' }}
      >
        <div
          className="absolute pointer-events-none"
          style={{ top: '-40%', right: '-20%', width: '70%', height: '140%', background: 'radial-gradient(circle, rgba(255,255,255,.22), transparent 65%)' }}
        />
        <p className="relative text-[11px] font-bold uppercase tracking-wide opacity-80">
          Next — {next.name.charAt(0).toUpperCase() + next.name.slice(1)}
        </p>
        <p className="relative text-[2.125rem] font-semibold mt-1 mb-3 tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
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
                <Icon className="h-4 w-4 opacity-90" />
                <span className={`text-xs ${isNext ? 'font-bold' : 'opacity-80'}`}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </span>
                <span className={`text-xs tabular-nums ${isNext ? 'font-bold' : 'opacity-80'}`}>
                  {formatPrayerTime(times[p])}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map(({ label, stat, tint, to, Icon }) => (
          <button
            key={label}
            onClick={() => navigate(to)}
            className="rounded-[1.5rem] bg-background-raised p-4 text-left shadow-sm hover:shadow-md transition-shadow"
          >
            <div
              className="h-10 w-10 rounded-full flex items-center justify-center mb-2.5"
              style={{ backgroundColor: `color-mix(in srgb, ${tint} 16%, var(--color-background-raised))`, color: tint }}
            >
              <Icon className="h-[18px] w-[18px]" />
            </div>
            <p className="text-sm font-bold text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">{stat}</p>
          </button>
        ))}
      </div>

      {bookmark && (
        <div className="w-full rounded-[1.5rem] bg-primary/5 shadow-sm hover:shadow-md transition-shadow flex items-start">
          <button
            onClick={() => navigate('/app/quran', { state: { resumeJuz: bookmark.juzNumber } })}
            className="flex-1 min-w-0 text-left p-5"
          >
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Continue Reading</p>
            <p className="text-base font-semibold text-foreground mt-0.5">
              Juz {bookmark.juzNumber}
              {bookmarkJuz && (
                <span className="text-sm font-normal text-muted-foreground ml-2">{bookmarkJuz.name}</span>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Page {bookmark.page + 1} · {bookmarkJuz?.startSurah}
            </p>
          </button>
          <button
            onClick={handleShareQuran}
            aria-label="Share your Quran progress"
            className="h-8 w-8 mt-4 mr-4 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0"
          >
            <ShareIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      )}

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
    { label: 'Stories', sub: 'Of the Prophets', to: '/app/prophets', Icon: StoriesIcon },
    { label: 'Halaqah', sub: 'Study circles', to: '/app/halaqah', Icon: HalaqahIcon },
    { label: 'Musabaqah', sub: 'Quiz · 1-4 players', to: '/app/musabaqah', Icon: MusabaqahIcon },
  ]
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">More</p>
      <div className="grid grid-cols-3 gap-2">
        {items.map(({ label, sub, to, Icon }) => (
          <button
            key={to}
            onClick={() => navigate(to)}
            className="rounded-2xl bg-background-raised p-3 text-left shadow-sm hover:shadow-md transition-shadow"
          >
            <Icon className="h-5 w-5 text-muted-foreground mb-2" />
            <p className="text-xs font-bold text-foreground">{label}</p>
            <p className="text-[10px] text-muted-foreground leading-tight">{sub}</p>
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
