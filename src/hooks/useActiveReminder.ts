import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { db } from '@/lib/db'
import { currentPrayerWindow, currentZikrWindow, pickActiveReminder } from '@/lib/reminders'
import { findPendingKeyDua } from '@/content/adhkar-data'

const DISMISSED_KEY = 'sabeel_dismissed_reminders'

function todayISO(): string {
  return new Date().toLocaleDateString('sv-SE')
}

function loadDismissed(): Set<string> {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

function saveDismissed(ids: Set<string>) {
  // Bounded so this never grows unbounded across days.
  localStorage.setItem(DISMISSED_KEY, JSON.stringify(Array.from(ids).slice(-20)))
}

/** Phase 0a v1: foreground-only reminder banner, checked once per app open
 *  (the time-window is fixed at mount, no polling/timers), but reactive to
 *  Dexie writes so the banner disappears the moment the user acts on it. */
export function useActiveReminder() {
  const [now] = useState(() => new Date())
  const [dismissed, setDismissed] = useState(loadDismissed)
  const date = todayISO()

  const salahWindow = currentPrayerWindow(now)
  const zikrCategory = currentZikrWindow(now)

  const salahLog = useLiveQuery(
    () => (salahWindow ? db.prayerLogs.where('[date+prayer]').equals([date, salahWindow]).first() : undefined),
    [date, salahWindow],
  )
  const zikrSession = useLiveQuery(
    () =>
      zikrCategory
        ? db.adhkarSessions.where('[sessionDate+category]').equals([date, zikrCategory]).first()
        : undefined,
    [date, zikrCategory],
  )
  const recitation = useLiveQuery(() => db.recitationSessions.where('date').equals(date).first(), [date])

  // Resolved here, not in reminders.ts — that module stays content-agnostic
  // and easily unit-testable, this hook already owns the content-adjacent
  // Dexie query. Reused across renders each time the category or counts change.
  const pendingKeyDua = useMemo(
    () => (zikrCategory ? findPendingKeyDua(zikrCategory, zikrSession?.counts ?? {}) : null),
    [zikrCategory, zikrSession],
  )

  const reminder = useMemo(
    () =>
      pickActiveReminder(now, {
        salahStatus: salahLog?.status ?? null,
        zikrCompleted: zikrSession?.completed ?? false,
        pendingKeyDua,
        quranEngaged: recitation?.engaged ?? false,
      }),
    [now, salahLog, zikrSession, pendingKeyDua, recitation],
  )

  const visible = reminder && !dismissed.has(reminder.id) ? reminder : null

  function dismiss() {
    if (!reminder) return
    const next = new Set(dismissed).add(reminder.id)
    setDismissed(next)
    saveDismissed(next)
  }

  return { reminder: visible, dismiss }
}
