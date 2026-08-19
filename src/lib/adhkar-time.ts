import type { AdhkarCategory } from '@/types'

/** A reasonable time-of-day default for which adhkar category is most relevant right now. */
export function currentTimeCategory(): AdhkarCategory {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'after_prayer'
  return 'evening'
}
