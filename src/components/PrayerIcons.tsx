import type { SVGProps } from 'react'
import type { PrayerName } from '@/types'

export function FajrIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" {...props}>
      <circle cx="12" cy="17" r="4" /><path d="M12 3v4M4 17h1M19 17h1M6 10l1 1M17 11l1-1" />
    </svg>
  )
}
export function DhuhrIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" {...props}>
      <circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M4 12H2M22 12h-2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
    </svg>
  )
}
export function AsrIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" {...props}>
      <path d="M4 15a5 5 0 0 1 9.6-2M17 15a3 3 0 1 0-2.8-4" /><circle cx="12" cy="6" r="2" />
    </svg>
  )
}
export function MaghribIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" {...props}>
      <path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M8 8l1.5 1.5M16 8l-1.5 1.5" />
    </svg>
  )
}
export function IshaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  )
}

export const PRAYER_ICONS: Record<PrayerName, (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  fajr: FajrIcon,
  dhuhr: DhuhrIcon,
  asr: AsrIcon,
  maghrib: MaghribIcon,
  isha: IshaIcon,
}
