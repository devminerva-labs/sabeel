import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useMemo } from 'react'
import { db } from '@/lib/db'
import { getPrayerTimes, getPrayerTimeByName } from '@/lib/prayer-times'
import { computeStreak, computeOnTimeRate, FARD_NAMES } from '@/lib/salah-streak'
import type { PrayerName } from '@/types'

function todayISO(): string {
  return new Date().toLocaleDateString('sv-SE')
}

const LOOKBACK_DAYS = 90

export function useSalahStats() {
  const cutoff = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - LOOKBACK_DAYS)
    return d.toLocaleDateString('sv-SE')
  }, [])

  const records = useLiveQuery(
    () => db.prayerLogs.where('date').aboveOrEqual(cutoff).toArray(),
    [cutoff],
    [],
  )

  const byDate = useMemo(() => {
    const map = new Map<string, Set<PrayerName>>()
    for (const r of records) {
      if (r.status !== 'prayed') continue
      if (!map.has(r.date)) map.set(r.date, new Set())
      map.get(r.date)!.add(r.prayer)
    }
    return map
  }, [records])

  const streak = useMemo(() => {
    const today = todayISO()
    return computeStreak(today, (dateISO) => {
      const prayed = byDate.get(dateISO)
      return !!prayed && FARD_NAMES.every((name) => prayed.has(name))
    })
  }, [byDate])

  const onTimeRate = useMemo(() => {
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const weekAgoISO = weekAgo.toLocaleDateString('sv-SE')

    const entries = records
      .filter((r) => r.status === 'prayed' && r.prayedAt && r.date >= weekAgoISO)
      .map((r) => ({ date: r.date, prayer: r.prayer, prayedAt: r.prayedAt! }))

    return computeOnTimeRate(entries, (dateISO, prayer) => {
      try {
        const times = getPrayerTimes(new Date(dateISO + 'T12:00:00'))
        return getPrayerTimeByName(times, prayer as PrayerName)
      } catch {
        return null
      }
    })
  }, [records])

  const setKhushuRating = useCallback(async (date: string, prayer: PrayerName, rating: number) => {
    const existing = await db.prayerLogs.where('[date+prayer]').equals([date, prayer]).first()
    if (existing?.id) {
      await db.prayerLogs.update(existing.id, { khushuRating: rating })
    }
  }, [])

  return { streak, onTimeRate, setKhushuRating }
}
