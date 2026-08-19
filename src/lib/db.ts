import Dexie, { type Table } from 'dexie'
import type { JuzId, SurahId, RamadanYear, ProgressStatus, AdhkarCategory, AdhkarCounts, PrayerName, PrayerStatus, VoluntaryPrayerType } from '@/types'

export interface QuranProgressRecord {
  id?: number
  juzId: JuzId
  ramadanYear: RamadanYear
  status: ProgressStatus
  completedAt?: string
  updatedAt: string
  syncedAt?: string
}

export interface AdhkarSessionRecord {
  id?: number
  sessionDate: string // ISO date YYYY-MM-DD
  category: AdhkarCategory
  completed: boolean
  counts: AdhkarCounts
  completedAt?: string
  syncedAt?: string
}

export interface PrayerLogRecord {
  id?: number
  date: string // YYYY-MM-DD
  prayer: PrayerName
  status: PrayerStatus
  prayedAt?: string
  /** Optional 1-5 self-rating, never shown as a trend/average — see Salah pillar plan */
  khushuRating?: number
  updatedAt: string
  syncedAt?: string
}

export interface VoluntaryPrayerRecord {
  id?: number
  date: string // YYYY-MM-DD
  type: VoluntaryPrayerType
  completed: boolean
  completedAt?: string
  syncedAt?: string
}

export interface QuranCacheRecord {
  juzNumber: number // 1-30, used as PK
  ayahs: Array<{ surah: number; ayah: number; arabic: string; translation: string; isBismillah?: boolean }>
  fetchedAt: string
  schemaVersion?: number // bump when API source or edition changes to force re-fetch
}

export interface SurahCacheRecord {
  surahNumber: number // 1-114, used as PK
  ayahs: Array<{ surah: number; ayah: number; arabic: string; translation: string; isBismillah?: boolean }>
  fetchedAt: string
  schemaVersion?: number
}

export interface TafsirCacheRecord {
  surahAyah: string // "2:255" — used as PK
  transliteration: string
  tafsir: string
  fetchedAt: string
  schemaVersion?: number // bump when the tafsir source/edition changes to force re-fetch
}

export interface SurahProgressRecord {
  id?: number
  surahId: SurahId
  ramadanYear: RamadanYear
  status: ProgressStatus
  completedAt?: string
  updatedAt: string
  syncedAt?: string
}

export interface ReadingBookmarkRecord {
  juzNumber: number // 1-30, used as PK
  page: number
  updatedAt: string
}

export interface QuranNoteRecord {
  id?: number
  surahId: number
  ayahNumber: number
  text: string
  createdAt: string
  updatedAt: string
  syncedAt?: string
}

export interface RecitationSessionRecord {
  id?: number
  date: string // YYYY-MM-DD, year-round (not Ramadan-scoped)
  engaged: boolean
  syncedAt?: string
}

export interface ZakatPayment {
  amount: number
  date: string // YYYY-MM-DD
  note?: string
}

export interface ZakatObligationRecord {
  id?: number
  haulStartDate: string // YYYY-MM-DD — the anchor date; obligation total never recomputes from this
  nisabStandard: 'gold' | 'silver'
  nisabThreshold: number // manually entered — no live price feed in v1
  currency: string // ISO 4217, e.g. "USD"
  // v1 asset values are entered directly in `currency` — there's no live
  // gold/silver price feed yet to convert grams, see Phase 3 of the plan.
  assets: {
    cash: number
    goldSilverValue: number
    businessInventory: number
  }
  obligationTotal: number
  payments: ZakatPayment[]
  status: 'open' | 'finalized'
  createdAt: string
  updatedAt: string
  syncedAt?: string // local-only for now — never auto-synced (financial data)
}

class SabeelDB extends Dexie {
  quranProgress!: Table<QuranProgressRecord>
  surahProgress!: Table<SurahProgressRecord>
  adhkarSessions!: Table<AdhkarSessionRecord>
  prayerLogs!: Table<PrayerLogRecord>
  voluntaryPrayers!: Table<VoluntaryPrayerRecord>
  quranCache!: Table<QuranCacheRecord>
  surahCache!: Table<SurahCacheRecord>
  tafsirCache!: Table<TafsirCacheRecord>
  readingBookmarks!: Table<ReadingBookmarkRecord>
  quranNotes!: Table<QuranNoteRecord>
  recitationSessions!: Table<RecitationSessionRecord>
  zakatObligations!: Table<ZakatObligationRecord>

  constructor() {
    super('SabeelDB')
    this.version(2).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
    })
    this.version(3).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
    })
    this.version(4).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
      tafsirCache: 'surahAyah',
    })
    this.version(5).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      surahProgress: '++id, ramadanYear, [surahId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
      tafsirCache: 'surahAyah',
    })
    this.version(6).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      surahProgress: '++id, ramadanYear, [surahId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
      tafsirCache: 'surahAyah',
      readingBookmarks: 'juzNumber',
    })
    this.version(7).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      surahProgress: '++id, ramadanYear, [surahId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
      surahCache: 'surahNumber',
      tafsirCache: 'surahAyah',
      readingBookmarks: 'juzNumber',
    })
    // v8 — additive only, per the four-pillar redesign plan. Adds notes,
    // year-round recitation streak, and the local-only Zakat table.
    this.version(8).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      surahProgress: '++id, ramadanYear, [surahId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
      surahCache: 'surahNumber',
      tafsirCache: 'surahAyah',
      readingBookmarks: 'juzNumber',
      quranNotes: '++id, [surahId+ayahNumber], surahId, syncedAt',
      recitationSessions: '++id, date, syncedAt',
      zakatObligations: '++id, status, syncedAt',
    })
    // v9 — additive: prayerLogs previously only had a [date+prayer] compound
    // index, but the Salah streak/on-time stats need to range-query by date
    // alone (see useSalahStats.ts). Adding the plain `date` index.
    this.version(9).stores({
      quranProgress: '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
      surahProgress: '++id, ramadanYear, [surahId+ramadanYear], syncedAt',
      adhkarSessions: '++id, [sessionDate+category], syncedAt',
      prayerLogs: '++id, date, [date+prayer], syncedAt',
      voluntaryPrayers: '++id, [date+type], syncedAt',
      quranCache: 'juzNumber',
      surahCache: 'surahNumber',
      tafsirCache: 'surahAyah',
      readingBookmarks: 'juzNumber',
      quranNotes: '++id, [surahId+ayahNumber], surahId, syncedAt',
      recitationSessions: '++id, date, syncedAt',
      zakatObligations: '++id, status, syncedAt',
    })
  }
}

export const db = new SabeelDB()
