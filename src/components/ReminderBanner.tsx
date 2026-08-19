import { Link } from 'react-router-dom'
import { useActiveReminder } from '@/hooks/useActiveReminder'
import type { ReminderType } from '@/lib/reminders'

const TINTS: Record<ReminderType, string> = {
  salah: 'var(--color-pillar-salah)',
  zikr: 'var(--color-pillar-zikr)',
  quran: 'var(--color-pillar-quran)',
}

export function ReminderBanner() {
  const { reminder, dismiss } = useActiveReminder()
  if (!reminder) return null

  return (
    <div className="max-w-lg mx-auto px-4 pt-3">
      <div
        role="status"
        className="rounded-xl border border-border bg-muted/60 pl-3 pr-2 py-2.5 flex items-start gap-3"
        style={{ borderLeftColor: TINTS[reminder.type], borderLeftWidth: 3 }}
      >
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{reminder.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{reminder.message}</p>
          <Link
            to={reminder.ctaPath}
            onClick={dismiss}
            className="inline-block mt-1.5 text-xs font-semibold"
            style={{ color: TINTS[reminder.type] }}
          >
            {reminder.ctaLabel} →
          </Link>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss reminder"
          className="text-muted-foreground hover:text-foreground p-1 shrink-0"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
