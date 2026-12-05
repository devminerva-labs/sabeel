import { useMemo } from 'react'
import { getPrayerTimes } from '@/lib/prayer-times'
import type { PrayerName } from '@/types'

const FARD_ORDER: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']

export function useNextPrayer() {
  return useMemo(() => {
    const now = new Date()
    const times = getPrayerTimes(now)
    for (const name of FARD_ORDER) {
      if (times[name] > now) return { name, time: times[name] }
    }
    // After Isha — next prayer is tomorrow's Fajr
    const tomorrow = getPrayerTimes(new Date(now.getTime() + 24 * 60 * 60 * 1000))
    return { name: 'fajr' as PrayerName, time: tomorrow.fajr }
  }, [])
}
