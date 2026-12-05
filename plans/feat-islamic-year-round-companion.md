# feat: Islamic Year-Round Companion — Beyond Ramadan

## Overview

Transform Sabeel from a Ramadan-only guide into a year-round Islamic companion that guides Muslims through all 12 months of the Hijri calendar. Every month, users receive the month's name, its significance in Islamic history, the ibadah the Prophet ﷺ and Sahabah prioritised, key dates to remember, and motivational hadith — keeping them spiritually engaged and growing all year long.

The dashboard becomes the year-round hub: during Ramadan it shows the existing Ramadan experience unchanged; outside Ramadan it shows the current Islamic month with its guidance. A dedicated month-detail page gives the full depth for users who want to go deeper.

---

## Problem Statement / Motivation

Right now, outside of Ramadan, the app's dashboard shows nothing but "Ramadan has not started yet" — and then an empty progress ring. For 11 months of the year, Sabeel offers almost nothing to keep a Muslim engaged and growing.

This leaves the app feeling seasonal, like a Ramadan app rather than an Islamic companion. Islam is not seasonal. The Prophet ﷺ and the Sahabah had specific practices, fasts, and remembrances spread across all 12 months. Dhul Hijjah's first 10 days are described in hadith as the best days of the year for righteous deeds — more beloved to Allah than even jihad. Sha'ban is the month the Prophet fasted the most outside Ramadan. Muharram is the only month called "the Month of Allah" in hadith.

Muslims deserve an app that walks with them all year, not just in Ramadan.

---

## Research Findings

### The 12 Islamic Months — Authoritative Ibadah Guide

The following is the definitive month-by-month content for `islamic-months-data.ts`. Months marked "General" have no specific prescribed ibadah beyond the universal sunnah practices (five prayers, voluntary prayers, Quran recitation, daily adhkar, charity) — the app tracks those universal practices in every month.

---

#### 1. Muharram (محرم) — SACRED MONTH

- One of the four sacred months (Al-Ashhur Al-Hurum)
- **Primary ibadah: Fasting** — "the best fasting after Ramadan is in Muharram" (Muslim 1163)
- Fast the 9th (Tasu'a) and 10th (Ashura) — fasting Ashura expiates the sins of the previous year
- Increase nafl fasting generally throughout the month
- **Key date:** 10th — Day of Ashura (Allah saved Musa ﷺ from Pharaoh)
- **Key date:** 1st — Islamic New Year

---

#### 2. Safar (صفر) — General

- No specific prescribed ibadah
- Reject the pre-Islamic superstition that Safar is an "unlucky" month — the Prophet ﷺ explicitly refuted this (Bukhari 5707)
- Month of general worship, du'a, and tawakkul (trust in Allah)
- **Key date:** 27th — the Prophet ﷺ and Abu Bakr departed Makkah for the Hijrah

---

#### 3. Rabi' al-Awwal (ربيع الأول) — Birth Month of the Prophet ﷺ

- **Primary ibadah: Salawat (durood)** upon the Prophet ﷺ — "whoever sends one blessing upon me, Allah sends ten" (Muslim 408)
- Study the Seerah (prophetic biography) — deepen knowledge of and love for the Prophet ﷺ
- Fast on Mondays — the Prophet fasted Mondays because "that is the day I was born" (Muslim 1162)
- Express gratitude to Allah for sending the Prophet ﷺ as a mercy to the worlds (Quran 21:107)
- Give sadaqah, especially to orphans — in remembrance of the Prophet who was himself an orphan
- **Key date:** 12th — birth and death of the Prophet Muhammad ﷺ

---

#### 4. Rabi' al-Thani (ربيع الآخر) — General

- No specific prescribed ibadah
- Continue the salawat and seerah study begun in Rabi al-Awwal
- Month of istiqamah (steadfastness) — the most beloved deeds to Allah are consistent ones, even if small (Bukhari 6465)

---

#### 5. Jumada al-Awwal (جمادى الأولى) — General

- No specific prescribed ibadah
- General acts of worship and charity
- Reflect on the Battle of Mu'tah and the sacrifice of Zayd, Ja'far, and Ibn Rawahah (RA)

---

#### 6. Jumada al-Thani (جمادى الآخرة) — General

- No specific prescribed ibadah
- Preparation of the heart as the sacred months draw near
- General worship and charity
- **Key date:** 20th — birth of Fatimah al-Zahra (RA); 22nd — death of Abu Bakr al-Siddiq (RA)

---

#### 7. Rajab (رجب) — SACRED MONTH

- One of the four sacred months
- **Primary ibadah: Istighfar + preparation for Ramadan**
- Increase in istighfar (seeking forgiveness)
- Increase voluntary fasting (scholars differ on specific days; fasting generally is recommended)
- **Du'a of Rajab:** "Allahumma barik lana fi Rajab wa Sha'ban wa ballighna Ramadan" — O Allah, bless us in Rajab and Sha'ban and allow us to reach Ramadan
- Reflect on the gift of salah — the five prayers were the direct gift of Al-Isra wal Mi'raj
- Begin preparing a Ramadan plan (Quran goals, fasting intentions, charity budget)
- **Key date:** 27th — Al-Isra wal Mi'raj (Night Journey and Ascension of the Prophet ﷺ)

---

#### 8. Sha'ban (شعبان) — Month of the Prophet's Fasting

- **Primary ibadah: Fasting** — the Prophet ﷺ fasted more in Sha'ban than any other month besides Ramadan (Bukhari 1969)
- Increase voluntary fasting throughout the month
- **Laylat al-Bara'ah (15th Sha'ban):** A night of forgiveness — spend it in worship, du'a, and istighfar; reconcile with those you have wronged
- Complete any missed Ramadan fasts (qada) before entering the next Ramadan
- Spiritual detox and preparation for Ramadan — the Prophet ﷺ said deeds are raised to Allah in Sha'ban and he loved for his to be raised while fasting (Nasa'i)
- **Key date:** 15th — Laylat al-Nisf / Laylat al-Bara'ah

---

#### 9. Ramadan (رمضان) — The Month of the Quran

*Handled by the existing Ramadan feature. The calendar companion detects month 9 and defers entirely to the Ramadan dashboard and tracker.*

- Obligatory fasting (fard) — the entire month
- Tarawih prayers every night
- Qiyam al-Layl — especially the last 10 nights
- Laylat al-Qadr — seek it on the odd nights: 21st, 23rd, 25th, 27th, 29th
- I'tikaf — seclusion in the masjid, especially last 10 days
- Complete at least one full Quran khatm
- Sadaqah — the Prophet ﷺ was most generous in Ramadan
- Umrah in Ramadan — reward equivalent to Hajj

---

#### 10. Shawwal (شوال) — Month of Six Fasts

- **Primary ibadah: Six voluntary fasts** — "whoever fasts Ramadan then follows it with six days of Shawwal, it is as if he fasted the entire year" (Muslim 1164)
- **Key date:** 1st — Eid al-Fitr: prayer, Zakat al-Fitr, celebration
- Fast any 6 days of Shawwal (NOT 1st Shawwal — Eid is forbidden for fasting)
- Maintain the good habits built in Ramadan — do not let them collapse
- Shawwal is a blessed month for nikah (Aisha RA in Muslim 1423)

---

#### 11. Dhul Qa'dah (ذو القعدة) — SACRED MONTH

- One of the four sacred months
- **Primary ibadah: Hajj preparation + Umrah**
- Spiritual and practical preparation for Hajj (for those going)
- Performing Umrah in Dhul Qa'dah is directly Sunnah — the Prophet ﷺ performed Umrah three out of four times in this month (Bukhari; Abu Dawud)
- Increase in tawbah and istighfar — sins are amplified in sacred months
- Reconcile disputes and mend relationships before Dhul Hijjah
- **Key date:** Dhul Qa'dah 6 AH — Treaty of Hudaybiyyah

---

#### 12. Dhul Hijjah (ذو الحجة) — SACRED MONTH / Best 10 Days

- **Primary ibadah: The first 10 days are the best days of the entire year** — "no days are more beloved to Allah for righteous deeds than these ten" (Bukhari 969)
- Fast the first 9 days — especially **Day of Arafah (9th)** which expiates sins of the current and previous year (Muslim 1162)
- Abundant dhikr: **Takbir, Tahlil, Tahmid** — say aloud: Allahu Akbar, La ilaha illallah, Alhamdulillah
- **Hajj** (fard for those able) — 8th–13th Dhul Hijjah
- **Eid al-Adha** (10th) — prayer, then sacrifice
- **Udhiyah/Qurbani** — sacrifice from 10th–13th (Days of Tashreeq)
- Those doing Qurbani: avoid cutting hair and nails from 1st until after sacrifice
- Takbir al-Tashreeq: after every obligatory prayer from Fajr of Arafah (9th) to Asr of 13th
- Do NOT fast on 10th–13th Dhul Hijjah (Eid + Days of Tashreeq are forbidden for fasting)
- **Key date:** 9th — Day of Arafah (greatest du'a day of the year); 10th — Eid al-Adha

---

### Summary Table

| # | Month | Arabic | Sacred? | Primary Focus | Key Date |
|---|-------|--------|---------|---------------|----------|
| 1 | Muharram | محرم | YES | Fasting — fast 9th+10th (Ashura) | 10th: Ashura |
| 2 | Safar | صفر | No | Tawakkul / General worship | 27th: Hijrah departs |
| 3 | Rabi' al-Awwal | ربيع الأول | No | Salawat + Seerah | 12th: Birth of Prophet ﷺ |
| 4 | Rabi' al-Thani | ربيع الآخر | No | Istiqamah (consistency) | — |
| 5 | Jumada al-Awwal | جمادى الأولى | No | General worship + charity | — |
| 6 | Jumada al-Thani | جمادى الآخرة | No | Preparation of heart | 20th: Birth of Fatimah |
| 7 | Rajab | رجب | YES | Istighfar + Ramadan prep | 27th: Al-Isra wal Mi'raj |
| 8 | Sha'ban | شعبان | No | Fasting + Ramadan prep | 15th: Laylat al-Bara'ah |
| 9 | Ramadan | رمضان | No (highest rank) | [Existing Ramadan feature] | Last 10 odd nights |
| 10 | Shawwal | شوال | No | Six fasts of Shawwal | 1st: Eid al-Fitr |
| 11 | Dhul Qa'dah | ذو القعدة | YES | Umrah + Hajj preparation | Treaty of Hudaybiyyah |
| 12 | Dhul Hijjah | ذو الحجة | YES | Best 10 days + Hajj + Eid al-Adha | 9th: Arafah; 10th: Eid |

### General Ibadah Tracked in Every Month

For months with no specific prescribed ibadah (Safar, Rabi al-Thani, Jumada al-Awwal, Jumada al-Thani), the app tracks and encourages the universal sunnah practices:

- Five daily prayers (fard)
- Voluntary prayers: Sunnah rawatib, Duha, Tahajjud
- Daily Quran recitation (wird)
- Morning and evening adhkar
- Fasting the White Days: 13th, 14th, 15th of every lunar month
- Fasting Mondays and Thursdays
- Regular sadaqah (charity)

### Strongest Ibadah Season Progression
- **Rajab:** "O Allah, bless us in Rajab and Sha'ban and allow us to reach Ramadan" — preparation begins
- **Sha'ban:** The Prophet's most intense fasting month outside Ramadan — warm-up and deeds raised
- **Ramadan:** Peak worship — fasting, Quran, Laylat al-Qadr
- **Shawwal:** Consolidation — six fasts = year's reward; maintain Ramadan habits
- **Dhul Hijjah 1–10:** Second peak of the year — more beloved for deeds than even jihad (Bukhari 969)

### Four Sacred Months
Muharram, Rajab, Dhul Qa'dah, Dhul Hijjah — good deeds carry greater weight; sins are more severe. The app should surface this context prominently in those months.

---

## Proposed Solution

### Architecture

#### 1. Hijri Date Detection — `@tabby_ai/hijri-converter`

**Recommended library:** `@tabby_ai/hijri-converter`
- 11.4 kB minified + gzip, zero dependencies
- Umm al-Qura algorithm (same as Saudi government calendar — what users see on mosque schedules)
- TypeScript-first, actively maintained
- Date range: 1343–1500 AH (1924–2077 CE) — covers all users alive today

**Why not `Intl.DateTimeFormat`:** iOS Safari has documented bugs (WebKit bug 230827) that cause incorrect Hijri dates on older iOS versions. The `Intl` approach is fragile across the `islamic` vs `islamic-umalqura` variant split. Use `Intl` only for *displaying* the formatted Hijri date string to the user, never for determining which month's content to show.

**Why not `moment-hijri`:** 74 kB gzip (requires moment.js), which is in maintenance-only mode since 2020.

#### 2. Content Architecture — Static TypeScript

All month content lives in `src/content/islamic-months-data.ts` as a typed `const`. This matches the existing pattern for `adhkar-data.ts`, `juz-data.ts`, and `laylatul-qadr-data.ts`. Static TypeScript means:
- Tree-shaken and bundled by Vite — no network request needed
- Available offline without any additional PWA configuration (`vite.config.ts`'s `globPatterns: ['**/*.{js,css,html,svg,png,woff2}']` already covers it)
- TypeScript compiler validates every field

#### 3. Dashboard as Year-Round Hub

The dashboard already conditionally renders based on `ramadanYear`. The addition is minimal:
- When `ramadanYear` is set: render the existing Ramadan experience, unchanged
- When Hijri month is Dhul Hijjah, days 1–9: render a special Dhul Hijjah banner (analogous to `LaylatulQadrBanner`)
- Otherwise (11 other months): render an `IslamicMonthBanner` with the current month's name, significance summary, and primary ibadah callout
- The banner taps through to `/app/calendar` for full detail

#### 4. No New Nav Tab Required

The nav bar is already at 6 items and fills the full width on mobile. Adding a 7th would require a redesign. Instead, the calendar feature is accessed from the Dashboard — the current month card is always visible there, and the full detail page is one tap away. This keeps the nav clean.

---

## Technical Approach

### Files to Create

#### `src/lib/hijri-date.ts`

```ts
// Thin wrapper around @tabby_ai/hijri-converter
// Returns { year, month (1-12), day } for a given JS Date

import { toHijri } from '@tabby_ai/hijri-converter'

export interface HijriDate {
  year: number
  month: HijriMonth   // 1 = Muharram, 9 = Ramadan, 12 = Dhul Hijjah
  day: number
}

export type HijriMonth = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

export function getHijriDate(date: Date = new Date()): HijriDate {
  const { year, month, day } = toHijri(
    date.getFullYear(), date.getMonth() + 1, date.getDate()
  )
  return { year, month: month as HijriMonth, day }
}

export const SACRED_MONTHS: HijriMonth[] = [1, 7, 11, 12]

export function isSacredMonth(month: HijriMonth): boolean {
  return SACRED_MONTHS.includes(month)
}
```

#### `src/hooks/useHijriDate.ts`

Mirrors the structure of `useRamadanContext.ts` exactly — computes on mount and re-evaluates at midnight using the same `tick` / `setTimeout` pattern:

```ts
// Returns the current Hijri date, recomputed at midnight
export function useHijriDate(): {
  hijriYear: number
  hijriMonth: HijriMonth
  hijriDay: number
  isRamadan: boolean       // month 9 — defer to existing Ramadan UI
  isDhulHijjah: boolean    // month 12
  isSacredMonth: boolean
}
```

#### `src/content/islamic-months-data.ts`

```ts
export interface IslamicMonthData {
  month: HijriMonth          // 1–12
  name: string               // "Muharram"
  arabicName: string         // "مُحَرَّم"
  meaning: string            // "The Forbidden / The Sacred"
  isSacred: boolean
  ibadahFocus: string        // "Fasting — fast the 9th and 10th (Ashura)"
  significance: string       // 2–3 sentences factual summary
  primaryHadith: Hadith      // the single most motivating hadith for this month
  recommendations: IbadahRecommendation[]
  keyDates: KeyDate[]
  historicalHighlight: string  // one sentence about the most important event
}

export interface Hadith {
  arabic?: string
  text: string               // English translation
  source: string             // "Sahih Muslim 1163"
}

export interface IbadahRecommendation {
  id: string                 // e.g. 'muharram-fast-ashura'
  title: string
  description: string
  type: 'fasting' | 'prayer' | 'charity' | 'quran' | 'dhikr' | 'dua' | 'salawat' | 'general'
  source?: string
  isUnique: boolean          // true = specific to this month; false = universal sunnah
}

export interface KeyDate {
  day: number
  label: string              // "Ashura — Fast and increase dhikr"
  isFasting?: boolean
  isFestival?: boolean
}

export const ISLAMIC_MONTHS: Record<HijriMonth, IslamicMonthData> = { ... }
```

#### `src/pages/IslamicCalendarPage.tsx`

Dedicated route at `/app/calendar`. Full month detail with:
- Month name (Arabic + English) at the top
- Primary hadith card (Arabic + transliteration + translation)
- Historical highlight
- Key dates timeline
- Ibadah recommendations accordion (grouped by type)
- Universal Sunnah reminder card (White Days, Mon/Thu fasts)

#### `src/components/IslamicMonthBanner.tsx`

Compact card for the Dashboard (outside Ramadan):
- Month name in Arabic and English
- One-line significance
- Primary ibadah callout with small hadith snippet
- "See this month's guide →" tap-through to `/app/calendar`

#### `src/components/DhulHijjahBanner.tsx`

Analogous to `LaylatulQadrBanner`. Shows during Dhul Hijjah days 1–9:
- "The 10 Best Days of the Year"
- Countdown to Day of Arafah
- Takbir reminder
- Fast status tracker (days 1–9)

### Files to Modify

#### `src/router.tsx`
Add lazy-loaded route:
```ts
{ path: '/app/calendar', element: <IslamicCalendarPage /> }
```

#### `src/pages/DashboardPage.tsx`
Replace the `!ramadanYear` placeholder with year-round content:

```tsx
// Before (line 99–101):
{!ramadanYear && (
  <p className="text-muted-foreground">Ramadan has not started yet</p>
)}

// After:
{ramadanYear ? (
  <DashboardProgress ... />
) : (
  <IslamicMonthSection />
)}
```

`IslamicMonthSection` is a new inner component that reads from `useHijriDate()` and renders either `DhulHijjahBanner` (days 1–9 of Dhul Hijjah) or `IslamicMonthBanner`.

The dashboard heading `"Your Ramadan Dashboard"` should also become context-aware: show `"Your Islamic Dashboard"` year-round and `"Your Ramadan Dashboard"` during Ramadan.

#### `src/lib/db.ts`
Add Dexie version 8 with an `ibadahLogs` table for tracking month-specific ibadah completion:

```ts
// New table for year-round ibadah tracking
this.version(8).stores({
  ibadahLogs: '++id, [hijriYear+hijriMonth], ibadahId, date, syncedAt',
})

// ibadahLogs record shape:
interface IbadahLogRecord {
  id?: number
  date: string           // YYYY-MM-DD (Gregorian, for sorting)
  hijriYear: number
  hijriMonth: HijriMonth
  ibadahId: string       // matches IbadahRecommendation.id
  completed: boolean
  syncedAt?: string
}
```

#### `vite.config.ts`
Update `manifest.name` from `"Sabeel - Ramadan Companion"` to `"Sabeel - Your Islamic Guide"` (or similar) to reflect the year-round scope.

#### `src/types/domain.ts`
Add new adhkar categories for month-specific dhikr:
```ts
// Extend AdhkarCategory with:
type AdhkarCategory =
  | ... existing categories ...
  | 'dhul_hijjah'   // Takbir during first 10 days
  | 'ashura'        // Dhikr and du'a on Ashura
```

### Dexie Schema Notes

When adding version 8, Dexie requires listing all prior table definitions too (follow the pattern in current `db.ts`). The `syncedAt` field follows the same pattern as `AdhkarSessionRecord` and `PrayerLogRecord` — unsynced records have `syncedAt: undefined`, a filtered query finds them for Supabase sync.

---

## Content Design

### IslamicMonthBanner (compact Dashboard card)

```
┌─────────────────────────────────────────────┐
│  Sha'ban · شعبان                     1446 AH │
│                                              │
│  The month of the Prophet's fasting         │
│                                              │
│  "It is a month people neglect, between      │
│   Rajab and Ramadan. Deeds are raised to     │
│   Allah and I love to be fasting." — Nasa'i  │
│                                              │
│  Fast abundantly · Make up missed Ramadan    │
│  fasts · Begin your Ramadan plan             │
│                                             →│
└─────────────────────────────────────────────┘
```

### DhulHijjahBanner (special top card)

```
┌─────────────────────────────────────────────┐
│  ✦  The 10 Best Days of the Year  ✦         │
│                                              │
│  "No days are more beloved to Allah for      │
│   righteous deeds than these ten days."      │
│                           — Bukhari 969      │
│                                              │
│  Day 3 of 10 ·  Day of Arafah in 6 days     │
│                                             →│
└─────────────────────────────────────────────┘
```

### IslamicCalendarPage — Month Detail

```
رَجَب  ·  Rajab                    [1 of 4 Sacred Months]

"O Allah, bless us in Rajab and Sha'ban
 and allow us to reach Ramadan."
                    — Musnad Ahmad

The seventh month of the Islamic year and one of
the four sacred months. The Night Journey and
Ascension of the Prophet ﷺ took place in Rajab.

KEY DATES
▸ 27 Rajab — Al-Isra wal Mi'raj

IBADAH THIS MONTH
▾ Salah — recommit to the gift of prayer
   The five prayers are the direct gift of the
   Mi'raj. Every salah is your personal ascent
   to Allah. Focus on khushu' this month.
▾ Fasting — increase voluntary fasts
▾ Du'a — make the du'a of Rajab daily
▾ Preparation — begin your Ramadan plan

EVERY MONTH (Universal Sunnah)
  • Fast the White Days: 13th, 14th, 15th
  • Fast Mondays and Thursdays
  • Daily Quran wird
```

---

## Implementation Phases

### Phase 1: Foundation (no UI changes yet)
**Goal:** Hijri date calculation works correctly across all devices

- [ ] Install `@tabby_ai/hijri-converter`
- [ ] Create `src/lib/hijri-date.ts` — wrapper function
- [ ] Create `src/hooks/useHijriDate.ts` — hook with midnight recompute
- [ ] Write unit tests in `src/hooks/__tests__/useHijriDate.test.ts` — verify known Gregorian→Hijri conversions
- [ ] Create `src/content/islamic-months-data.ts` — full 12-month content

**Success criteria:** `useHijriDate()` returns the correct Hijri month for today's date; all 12 months have complete content with hadith sources.

### Phase 2: Dashboard Integration
**Goal:** The dashboard is useful all year, not just in Ramadan

- [ ] Create `src/components/IslamicMonthBanner.tsx`
- [ ] Create `src/components/DhulHijjahBanner.tsx`
- [ ] Update `src/pages/DashboardPage.tsx` — replace "Ramadan has not started yet" with `IslamicMonthSection`
- [ ] Update dashboard heading to be context-aware (Ramadan vs year-round)
- [ ] Update `DashboardProgress` khatm banner copy if needed

**Success criteria:** Outside Ramadan, the dashboard shows the current Islamic month with its name, significance, primary ibadah, and a motivating hadith. During Dhul Hijjah days 1–9, the DhulHijjahBanner appears.

### Phase 3: Month Detail Page
**Goal:** Users can explore the full month's guidance

- [ ] Create `src/pages/IslamicCalendarPage.tsx` — full month detail with accordion recommendations
- [ ] Add route `/app/calendar` to `src/router.tsx`
- [ ] Wire up the banner's "→" tap to navigate to `/app/calendar`
- [ ] ArabicText component used for Arabic month names and hadith

**Success criteria:** Tapping the month banner opens a full-page guide with hadith, key dates, and grouped ibadah recommendations.

### Phase 4: Ibadah Tracking
**Goal:** Users can track completion of month-specific ibadah

- [ ] Add `ibadahLogs` table to `src/lib/db.ts` (Dexie version 8)
- [ ] Create `src/hooks/useIbadahLog.ts` — `logIbadah(id)`, `getMonthLogs(year, month)`, `isLogged(id)`
- [ ] Add checkboxes/tap-to-complete to each `IbadahRecommendation` on `IslamicCalendarPage`
- [ ] Add a simple completion ring or progress bar to `IslamicMonthBanner` showing X/Y recommended acts completed

**Success criteria:** User can tap ibadah items to mark them complete; the Dashboard banner shows progress (e.g. "3 of 5 this month").

### Phase 5: Supabase Sync (optional, separate PR)
**Goal:** Ibadah logs sync to the cloud for multi-device users

- [ ] Create `src/lib/api/ibadah-log.api.ts` — same sync pattern as `prayer-log.api.ts`
- [ ] Add `ibadah_logs` table to Supabase schema
- [ ] Wire sync into `useAuth.ts` SIGNED_IN handler (same as prayer logs)

### Phase 6: Rebranding
**Goal:** The app's identity reflects its year-round scope

- [ ] Update `manifest.name` in `vite.config.ts` from `"Sabeel - Ramadan Companion"` to `"Sabeel - Your Islamic Guide"`
- [ ] Update `<title>` in `index.html`
- [ ] Update `LandingPage.tsx` headline and description copy
- [ ] Update `src/pages/DashboardPage.tsx` heading

---

## Acceptance Criteria

### Functional
- [ ] `useHijriDate()` returns the correct Hijri month for today — verified against known dates
- [ ] The hook recomputes at midnight without a page reload (same `tick` pattern as `useRamadanContext`)
- [ ] Dashboard shows `IslamicMonthBanner` for all months except month 9 (Ramadan, handled by existing UI)
- [ ] Dashboard shows `DhulHijjahBanner` during Dhul Hijjah days 1–9
- [ ] During Ramadan (month 9), the existing Ramadan experience is completely unchanged
- [ ] Each of the 12 months has: Arabic name, English name, primary hadith with source, at least 3 ibadah recommendations, key dates
- [ ] `IslamicCalendarPage` is accessible from the Dashboard banner
- [ ] All content is available offline — no network request required for month data
- [ ] Four sacred months are clearly marked as sacred in the UI

### Non-Functional
- [ ] Bundle size increase from the hijri-converter library is under 15 kB gzip
- [ ] All existing Ramadan features remain unaffected
- [ ] TypeScript compiles cleanly with no `any` types in new files
- [ ] Dark mode renders correctly for all new components
- [ ] All Arabic text uses the `ArabicText` component (`dir="rtl"` + `lang="ar"` + Amiri Quran font)
- [ ] Hadith sources are cited accurately and traceable to Kutub al-Sittah or Musnad Ahmad

### Content Quality
- [ ] Each recommended ibadah has an authentic hadith source (no fabricated/very weak hadith presented as established practice)
- [ ] Scholarly differences (Mawlid, 15th Sha'ban specific prayers, exact date of Mi'raj) are acknowledged, not adjudicated
- [ ] "Safar is unlucky" is explicitly addressed and refuted with the authentic hadith (Bukhari 5707)

---

## Dependencies & Risks

| Dependency | Risk | Mitigation |
|---|---|---|
| `@tabby_ai/hijri-converter` | Library abandonment | MIT licensed; tiny file we could vendor if needed |
| Hijri month boundaries | Can be 1–2 days off vs local moon sighting | Use Umm al-Qura (standard in most apps/mosques); note this in UI |
| Nav bar space | Already at 6 items, no room for 7th tab | Month detail accessed from Dashboard, no new tab needed |
| Dexie version migration | Schema change requires careful versioning | Follow existing `db.ts` pattern; version 7→8 |
| Content accuracy | Incorrect hadith would be harmful | All hadiths traced to Sahih collections; citation included for verification |
| Ramadan regression | Changes to Dashboard might affect Ramadan flow | `ramadanYear` check remains the primary gate; Ramadan path unchanged |

---

## References

### Internal
- `src/lib/ramadan-dates.ts` — Ramadan season gating pattern to mirror for Hijri months
- `src/hooks/useRamadanContext.ts` — midnight recompute hook pattern to mirror exactly
- `src/pages/DashboardPage.tsx:87–111` — where `IslamicMonthSection` replaces the placeholder
- `src/components/LaylatulQadrBanner.tsx` — analogous banner component to model `DhulHijjahBanner` on
- `src/content/adhkar-data.ts` — content file interface + `const` array pattern
- `src/lib/laylatul-qadr-data.ts` — `Hadith`, `Dua`, `ChecklistItem` interface shapes to reuse/adapt
- `src/types/ids.ts` — branded type pattern (consider `HijriMonth` branded type: 1–12)
- `src/types/domain.ts` — `AdhkarCategory` to extend with `'dhul_hijjah'` and `'ashura'`
- `src/components/Layout.tsx:6–13` — nav items array (do not add a 7th item without redesigning nav)
- `src/lib/db.ts` — Dexie version 7 (new tables go in version 8 block)
- `src/styles/globals.css` — CSS token pattern for potential `dhul-hijjah-mode` theme class

### External
- [@tabby_ai/hijri-converter on npm](https://www.npmjs.com/package/@tabby_ai/hijri-converter)
- [Sunnah.com — Muharram](https://sunnah.com/ashura)
- [Sunnah.com — Fasting in Sha'ban (Bukhari 1969)](https://sunnah.com/bukhari:1969)
- [Sunnah.com — Six fasts of Shawwal (Muslim 1164)](https://sunnah.com/muslim:1164)
- [Sunnah.com — Ten Days of Dhul Hijjah (Bukhari 969)](https://sunnah.com/bukhari:969)
- [Islam Q&A — Virtues of the Ten Days of Dhul Hijjah](https://islamqa.info/en/answers/1699)
- [Islam Q&A — Is fasting in Rajab recommended?](https://islamqa.info/en/answers/75394)
- [NN/G — Bottom Sheets and Progressive Disclosure](https://www.nngroup.com/articles/bottom-sheet/)

### Content Sources (for verification)
All hadith in `islamic-months-data.ts` should be traceable to:
- Sahih al-Bukhari, Sahih Muslim — highest authority
- Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah — Sunan (verified by grading where noted)
- Musnad Ahmad — with grading noted

---

## Future Considerations

- **Dhul Hijjah mode (CSS theme):** Like `laylah-mode`, a `dhul-hijjah-mode` CSS class on `<html>` could apply a special theme during the first 9 days — golden/amber tones reflecting the importance of these days
- **Month notifications (PWA push):** Notify users at the start of each sacred month or key date (Ashura, Day of Arafah) — requires a push notification backend
- **Hijri date display everywhere:** Once `useHijriDate` exists, it can surface the Hijri date in the app header or settings page alongside the Gregorian date
- **Seerah timeline:** A dedicated section surfacing the Prophet's key life events month by month across the Islamic year
- **`ProphetStory.ramadanLesson`:** Currently a Ramadan-specific field. Could be generalised to `monthLesson: Partial<Record<HijriMonth, string>>` to surface the right story in the right month
