import type { PrayerStatus } from '@/types'
import type { PrayerInfo } from '@/content/prayer-data'
import { PRAYER_ICONS } from '@/components/PrayerIcons'

interface PrayerCardProps {
  prayer: PrayerInfo
  time: string
  status: PrayerStatus | null
  onToggle: () => void
  isNext?: boolean
}

function StatusPill({ status, isNext }: { status: PrayerStatus | null; isNext: boolean }) {
  if (status === 'prayed') {
    return <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-400">Prayed</span>
  }
  if (status === 'missed') {
    return <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-red-500/15 text-red-700 dark:text-red-400">Missed</span>
  }
  if (isNext) {
    return <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-status-in-progress/25 text-amber-800 dark:text-amber-300">Soon</span>
  }
  return <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-muted text-muted-foreground">—</span>
}

export function PrayerCard({ prayer, time, status, onToggle, isNext = false }: PrayerCardProps) {
  const Icon = PRAYER_ICONS[prayer.name]

  return (
    <button
      onClick={onToggle}
      className={`w-full rounded-2xl p-3.5 flex items-center gap-3 transition-shadow active:scale-[0.98] ${
        isNext ? 'bg-primary/5 shadow-md' : 'bg-background-raised shadow-sm hover:shadow-md'
      }`}
    >
      <div
        className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
          isNext ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary'
        }`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div className="text-left flex-1 min-w-0">
        <p className="font-semibold text-foreground">{prayer.english}</p>
        <p className="text-xs opacity-70 font-arabic">{prayer.arabic}</p>
      </div>
      <span className="text-sm text-muted-foreground tabular-nums">{time}</span>
      <StatusPill status={status} isNext={isNext} />
    </button>
  )
}
