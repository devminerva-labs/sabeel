# feat: Laylatul Qadr Mode — Last 10 Nights of Ramadan

## Overview

Transform the Sabeel app for the last 10 nights of Ramadan (days 21–30) with a special Laylatul Qadr visual theme, a live countdown, and a curated set of ibadah features to help users maximise their reward on the holiest nights of the year. Laylatul Qadr ("The Night of Power") is better than 1,000 months of worship — a single night that can earn a lifetime of reward.

---

## Islamic Context

**Laylatul Qadr** falls in the last 10 nights of Ramadan on the odd-numbered nights:

| Night | Ramadan 2026 (approx.) | Priority |
|-------|----------------------|----------|
| 21st night | Evening of 10 March 2026 | High |
| 23rd night | Evening of 12 March 2026 | High |
| 25th night | Evening of 14 March 2026 | High |
| **27th night** | **Evening of 16 March 2026** | **Highest — most widely observed** |
| 29th night | Evening of 18 March 2026 | High |

The Quran says this night is "better than a thousand months" (Surah Al-Qadr, 97:3). The Prophet (SAW) said: "Whoever stands in prayer during Laylatul Qadr with faith and hoping for reward, all his previous sins will be forgiven." (Bukhari & Muslim)

In Sabeel, the last 10 nights begin when `dayNumber >= 21` (from `ramadan-dates.ts`). In Ramadan 2026 this is from 10 March 2026 onwards.

---

## Scope Addition: Landing Page (LandingPage.tsx)

The current landing page (`src/pages/LandingPage.tsx`) explains Sabeel with sections on the Quran, the Five Prayers, Adhkar, and the name "Sabeel." It does not mention Laylatul Qadr or the last 10 nights at all.

During the last 10 days of Ramadan, someone visiting the landing page for the first time should immediately understand what this moment in the calendar means — the urgency, the reward, the opportunity. This is the most powerful marketing copy we can write, and it costs nothing: the Islamic content already exists.

### What to add to LandingPage.tsx

**A new `<Section>` titled "The Last Ten Nights"**, inserted between the "The Quran and Ramadan" section and "The Five Prayers" section. It should:

1. Open with the weight of the occasion — "A single night worth more than 83 years of worship"
2. Explain Laylatul Qadr using Surah Al-Qadr (97:1-5) — the Quran speaks for itself here
3. Include the forgiveness hadith (Bukhari 2014) — "Whoever stands in prayer during Laylatul Qadr..."
4. Include the primary dua from Aisha (RA) — pinned as the most important thing to say
5. Close with a call to action pointing to the Laylatul Qadr feature inside the app (when active during the last 10 nights)

**The landing page should also conditionally update its hero text** during the last 10 nights. Instead of "A companion for those who want to make Ramadan count," it should read something like "The last 10 nights have begun. Every odd night could be Laylatul Qadr." This requires reading `getRamadanDayNumber()` client-side — which is pure logic with no auth dependency, so it's safe on the public landing page.

### Files to modify

| File | Change |
|------|--------|
| `src/pages/LandingPage.tsx` | Add "The Last Ten Nights" section with Surah Al-Qadr, hadiths, and the primary dua |
| `src/pages/LandingPage.tsx` | Conditionally update hero subtitle during days 21–29 |

### Content for the new section

**Section title:** "The Last Ten Nights"

**Opening paragraph:**
> Of all the days and nights in the Islamic calendar, none carry the weight of the last ten nights of Ramadan. Somewhere within them is a single night that the Quran describes as better than a thousand months — eighty-three years of continuous worship, compressed into one evening between Maghrib and Fajr.

**Quran block (Surah Al-Qadr 97:1-5):**
- Arabic: إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ ۝ وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ ۝ لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ ۝ تَنَزَّلُ الْمَلَائِكَةُ وَالرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍ ۝ سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ
- Translation: "Indeed, We sent the Quran down during the Night of Decree. And what can make you know what is the Night of Decree? The Night of Decree is better than a thousand months. The angels and the Spirit descend therein by permission of their Lord for every matter. Peace it is until the emergence of dawn." (Surah Al-Qadr, 97:1-5)
- Render as an existing `<Hadith>` block with `arabic` and `text` props (no `source` for Quran — the surah reference is the source)

**Forgiveness hadith:**
- Use existing `<Hadith>` component
- arabic: مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ
- text: "Whoever stands in prayer during Laylatul Qadr with faith and hoping for reward, all his previous sins will be forgiven."
- source: Sahih al-Bukhari 2014, Muslim 760

**The dua paragraph + dua block:**
> The Prophet (ﷺ) was asked by Aisha (may Allah be pleased with her): if she knew which night was Laylatul Qadr, what should she say? He taught her one dua. That dua is still the answer.
Then display the dua in the same `<Hadith>` component style:
- arabic: اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
- text: "O Allah, You are Pardoning, You love to pardon, so pardon me."
- source: Jami at-Tirmidhi 3513, narrated by Aisha (may Allah be pleased with her)

**Closing paragraph:**
> Sabeel is built for Ramadan. But it is built especially for these ten nights. The last third of each odd night is the window. The forgiveness is real. The opportunity closes at Fajr.

---

## Problem Statement / Motivation

The app currently treats all 30 days of Ramadan uniformly. Days 21–30 are the spiritual climax of the month — the nights when Allah's mercy descends, when angels fill the earth, and when the reward for every good deed is multiplied exponentially. The app should reflect this gravity with:

1. A **distinct visual identity** that evokes the solemnity and beauty of these nights
2. A **countdown** that builds anticipation before the last 10 days and tracks each night during them
3. **Targeted ibadah features** so the user knows exactly what to do and can track their acts of worship

---

## Proposed Solution

### Phase 1 — Detection & Countdown

Add logic to determine which "phase" of Ramadan the user is in and what night they are approaching, then surface this prominently in the UI.

**Three countdown states:**
- **Before last 10 nights** (day 1–20): Show "X days until the last 10 nights begin" banner on the Dashboard
- **During last 10 nights** (day 21–29): Show "Night X of the last 10" with an indicator for whether tonight is an odd night (potential Laylatul Qadr)
- **27th night specifically**: Highlight as the most widely observed candidate with extra prominence

### Phase 2 — Laylatul Qadr Theme

When `dayNumber >= 21`, automatically switch the app's visual theme to a Laylatul Qadr night-sky aesthetic. The user can dismiss back to normal if desired.

**Visual identity:**
- Deep midnight/indigo/navy background replacing the normal `--color-background`
- Stars and subtle celestial particle effects (CSS-only, no canvas — performance safe for PWA)
- Gold (`--color-accent: #d4a017`) and silver white used liberally for text and accents
- Arabic calligraphy rendering of "ليلة القدر" (Laylatul Qadr) as a decorative header
- Glowing/shimmer effects on cards using CSS `box-shadow` with gold hue
- The 27th night gets a special "Grand Night" banner

### Phase 3 — Ibadah Features

A new `LaylatulQadrPage` (route: `/app/laylah`) accessible from the Dashboard during the last 10 nights. Contains:

1. **The Primary Dua** — Pinned at the top, the dua taught by the Prophet to Aisha (RA):
   - Arabic: اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
   - Transliteration: *Allahumma innaka Afuwwun tuhibbul afwa fa'fu anni*
   - Translation: "O Allah, You are Pardoning, You love to pardon, so pardon me."
   - Source: Tirmidhi 3513, Hasan Sahih

2. **Night Ibadah Tracker** — Checklist per night for:
   - Prayed Qiyam ul-Layl (night prayer after Isha)
   - Completed Witr
   - Read Quran (log pages/juz)
   - Made the Laylatul Qadr dua
   - Gave Sadaqah
   - Observed I'tikaf (optional)

3. **Qiyam ul-Layl Guide** — Concise guide: how many rakats, when (last third of night from prayer times), what to recite (Surah Al-Muzzammil, Al-Mulk, Al-Sajdah, Al-Insan recommended)

4. **Special Adhkar Section** — Laylatul Qadr-specific dhikr set added to the existing adhkar system:
   - Primary dua (repeated)
   - Istighfar: "Astaghfirullah al-Azheem alladhi la ilaha illa Huwal-Hayyul-Qayyum wa atubu ilayh" (100x)
   - Salawat: "Allahumma salli ala Muhammad wa ala ali Muhammad" (100x)
   - Subhanallah, Alhamdulillah, Allahu Akbar (100x each via existing TasbihCounter)

5. **Odd Night Indicator** — For each of the 10 nights, a visual badge showing "Odd Night — potential Laylatul Qadr" vs "Even Night" so users know when to intensify worship

---

## Technical Approach

### Architecture

The feature is fully **offline-first** and follows the app's existing patterns (no new dependencies required).

```
src/
  lib/
    ramadan-dates.ts          # ADD: isLastTenNights(), getLaylahPhase(), isOddNight()
    laylatul-qadr-data.ts     # NEW: Duas, adhkar, guide content for Laylatul Qadr
  hooks/
    useRamadanContext.ts      # EXTEND: expose laylahPhase, isOddNight, nightsRemaining
    useLaylatulQadrTracker.ts # NEW: per-night ibadah checklist backed by Dexie
  pages/
    LaylatulQadrPage.tsx      # NEW: /app/laylah route
  components/
    LaylatulQadrBanner.tsx    # NEW: countdown + phase banner shown on Dashboard
    LaylatulQadrTheme.tsx     # NEW: CSS class injector for the night theme
    NightChecklist.tsx        # NEW: nightly ibadah tracker UI
    PrimaryDuaCard.tsx        # NEW: featured dua with Arabic + transliteration + translation
    OddNightBadge.tsx         # NEW: indicator component
  styles/
    globals.css               # EXTEND: add --laylah-* CSS vars + .laylah-mode class
  lib/db.ts                   # EXTEND: v8 migration adding laylah_tracker Dexie table
  router.tsx                  # EXTEND: add /app/laylah lazy route
```

### Key Logic

**`ramadan-dates.ts` additions:**
```ts
// Returns null | 'pre' | 'active' | 'ended'
function getLaylahPhase(year: RamadanYear): 'pre' | 'active' | 'ended' | null

// Returns true if today's Ramadan day number is an odd number >= 21
function isOddNight(year: RamadanYear): boolean

// Returns how many days until day 21 starts (negative when already in last 10)
function daysUntilLastTen(year: RamadanYear): number
```

**`useLaylatulQadrTracker.ts`** — wraps a new Dexie table `laylah_tracker`:
```ts
interface LaylahEntry {
  id?: number
  date: string           // 'YYYY-MM-DD' (sv-SE locale, consistent with app)
  nightNumber: number    // 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30
  prayedQiyam: boolean
  completedWitr: boolean
  readQuran: boolean
  madeDua: boolean
  gaveSadaqah: boolean
  observedItikaf: boolean
}
```

**Theme injection** — Add `.laylah-mode` class to `<html>` (alongside `.dark`) during last 10 nights. CSS in `globals.css`:
```css
.laylah-mode {
  --color-background: #0b0f1f;
  --color-foreground: #f0e6c8;
  --color-primary: #c9a84c;
  --color-primary-foreground: #0b0f1f;
  --color-muted: #141928;
  --color-card: #111526;
  --color-border: #2a3158;
  /* Stars via CSS background-image radial gradients — no JS */
}
```

**Countdown component** uses `useEffect` + `useState` with a 1-second `setInterval` cleared on unmount. Targets the Maghrib prayer time from the existing `getPrayerTimes()` in `prayer-times.ts` for the 21st night.

### Dexie Migration

Extend `db.ts` to version 8:
```ts
this.version(8).stores({
  laylah_tracker: '++id, date, nightNumber'
})
```

---

## Acceptance Criteria

### Functional Requirements

- [ ] Dashboard shows "X days until the Last 10 Nights" when `dayNumber < 21`
- [ ] Dashboard shows "Night X of the Last 10 — [Odd/Even Night]" banner when `dayNumber >= 21`
- [ ] 27th night of Ramadan shows extra-prominent "Grand Night (27th)" styling
- [ ] App visual theme switches to Laylatul Qadr mode automatically when `dayNumber >= 21`
- [ ] Theme switch is dismissible / togglable via a settings option
- [ ] `/app/laylah` page is accessible and linked from the Dashboard banner during last 10 nights
- [ ] Primary dua (Aisha's dua) is displayed with Arabic, transliteration, and translation
- [ ] Per-night ibadah checklist persists across app restarts (stored in Dexie)
- [ ] Odd night badge correctly identifies nights 21, 23, 25, 27, 29
- [ ] Laylatul Qadr adhkar appear in the existing AdhkarPage under a new "Laylatul Qadr" category
- [ ] Qiyam ul-Layl guide shows the correct "last third of night" time based on Fajr from `prayer-times.ts`
- [ ] All features work offline (no Supabase dependency)
- [ ] Landing page (`/`) includes a "The Last Ten Nights" section with Surah Al-Qadr, the forgiveness hadith, and the primary dua from Aisha (RA)
- [ ] Landing page hero subtitle conditionally updates during days 21–29 to reflect the urgency of the last 10 nights

### Non-Functional Requirements

- [ ] Stars/celestial CSS effect does not cause layout shift or repaint jank on low-end devices
- [ ] Arabic text rendered via existing `ArabicText` component + Amiri Quran font
- [ ] No new npm dependencies introduced
- [ ] Theme class added to `<html>` consistently with existing `.dark` class pattern
- [ ] Dexie migration is additive (v8 stores only add new table, don't alter existing)
- [ ] New route is lazy-loaded following `lazyWithReload` pattern in `router.tsx`

---

## Implementation Phases

### Phase 1 — Countdown & Detection (1–2 days)

- [ ] Add `getLaylahPhase()`, `isOddNight()`, `daysUntilLastTen()` to `ramadan-dates.ts`
- [ ] Extend `useRamadanContext.ts` to expose `laylahPhase`, `isOddNight`, `daysUntilLastTen`
- [ ] Build `LaylatulQadrBanner.tsx` (countdown + phase text) and wire into `DashboardPage.tsx`
- [ ] Write unit tests for the date logic (Ramadan 2026 + 2027)

### Phase 2 — Laylatul Qadr Theme (1–2 days)

- [ ] Add `.laylah-mode` CSS variables to `globals.css`
- [ ] Add CSS star effect (radial gradient dots on pseudo-element of `body`)
- [ ] Build `LaylatulQadrTheme.tsx` — adds/removes `.laylah-mode` from `<html>` based on `laylahPhase`
- [ ] Add a "Laylatul Qadr mode" toggle to `SettingsPage.tsx` (override auto-switching)
- [ ] Test on dark mode + Laylatul Qadr mode combined

### Phase 3 — Ibadah Page & Tracker (2–3 days)

- [ ] Create `laylatul-qadr-data.ts` with duas, adhkar content, qiyam guide text
- [ ] Add v8 Dexie migration to `db.ts`
- [ ] Build `useLaylatulQadrTracker.ts` hook
- [ ] Build `NightChecklist.tsx` component
- [ ] Build `PrimaryDuaCard.tsx` component
- [ ] Build `OddNightBadge.tsx` component
- [ ] Build `LaylatulQadrPage.tsx` assembling the above
- [ ] Add `/app/laylah` route to `router.tsx`
- [ ] Add Laylatul Qadr category to `adhkar-data.ts`
- [ ] Link banner on Dashboard → `/app/laylah`

---

## Key Files to Modify

| File | Change |
|------|--------|
| `src/lib/ramadan-dates.ts` | Add phase/detection helpers |
| `src/hooks/useRamadanContext.ts` | Expose new phase fields |
| `src/lib/db.ts` | v8 migration: `laylah_tracker` table |
| `src/styles/globals.css` | `.laylah-mode` CSS vars + star effect |
| `src/content/adhkar-data.ts` | New "laylatul_qadr" adhkar category |
| `src/pages/DashboardPage.tsx` | Add `LaylatulQadrBanner` |
| `src/pages/SettingsPage.tsx` | Add theme override toggle |
| `src/pages/LandingPage.tsx` | Add "The Last Ten Nights" section + conditional hero text |
| `src/router.tsx` | Add `/app/laylah` route |

**New files to create:**
- `src/lib/laylatul-qadr-data.ts`
- `src/hooks/useLaylatulQadrTracker.ts`
- `src/pages/LaylatulQadrPage.tsx`
- `src/components/LaylatulQadrBanner.tsx`
- `src/components/LaylatulQadrTheme.tsx`
- `src/components/NightChecklist.tsx`
- `src/components/PrimaryDuaCard.tsx`
- `src/components/OddNightBadge.tsx`

---

## Design Mockup Description

### Banner (Dashboard, pre-last-10):
```
┌─────────────────────────────────────────────┐
│ ✦  5 days until the Last 10 Nights begin   │
│    Prepare your heart. Laylatul Qadr awaits │
└─────────────────────────────────────────────┘
```

### Banner (Dashboard, during last 10 — odd night):
```
┌─────────────────────────────────────────────┐
│ ✦  Night 25 of Ramadan                     │
│    ODD NIGHT — Potential Laylatul Qadr      │
│    [Open Laylatul Qadr Guide →]             │
└─────────────────────────────────────────────┘
```

### Laylatul Qadr Page Header:
```
     ✦  ✦     ✦        ✦  ✦
  ✦      ✦          ✦        ✦
        ليلة القدر
      The Night of Power
   Better than a thousand months
```

### Night Checklist Card:
```
┌─── Tonight's Ibadah ────────────────────────┐
│ ☐  Prayed Qiyam ul-Layl                    │
│ ☐  Completed Witr                           │
│ ☐  Read Quran                               │
│ ☑  Made the Laylatul Qadr Dua              │
│ ☐  Gave Sadaqah                             │
└─────────────────────────────────────────────┘
```

---

## Risk Analysis

| Risk | Mitigation |
|------|-----------|
| User in timezone where night differs from date | Use existing prayer-times Maghrib to define "start of night" rather than midnight |
| Laylah phase detection relies on hardcoded Ramadan dates table | 2026 + 2027 already in `ramadan-dates.ts`; add note to update for future years |
| Star CSS effect causes battery drain | Use very subtle static CSS gradient, no animation loops |
| User may not want the forced theme change | Provide clear opt-out toggle in Settings |
| `dayNumber >= 21` triggers on day 21 but the 21st **night** starts after Maghrib on day 20 | Night starts at Maghrib — use Maghrib prayer time comparison, not just date check |

---

## Spiritual Content Library

This section defines all Islamic content to be built into `src/lib/laylatul-qadr-data.ts` and displayed across the Laylatul Qadr page.

---

### Hadiths to Feature

Display 2–3 hadiths on the page as rotating "reminder" cards or a dedicated section. Each hadith card shows the Arabic, translation, and source.

**1. The Forgiveness Hadith (pinned — most important)**
> Arabic: مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ
> Translation: "Whoever stands in prayer during Laylatul Qadr with faith and hoping for reward, all his previous sins will be forgiven."
> Source: Bukhari 2014, Muslim 760

**2. The Odd Nights Hadith**
> Translation: "Seek it (Laylatul Qadr) in the odd nights of the last ten nights of Ramadan."
> Source: Bukhari 2017

**3. The I'tikaf Hadith**
> Translation: "The Prophet (SAW) used to observe I'tikaf in the last ten days of Ramadan until Allah took his soul, then his wives observed I'tikaf after him."
> Source: Bukhari 2026, Muslim 1172

**4. The Signs Hadith**
> Translation: "The sign of Laylatul Qadr is that it is a serene, clear night — neither hot nor cold — and the sun rises the following morning faint and reddish, without rays."
> Source: Ibn Khuzaymah 2190, Hasan

**5. The Ihya Hadith (reviving the night)**
> Translation: "Whoever stays awake and prays on the night of Eid and the night of the 15th of Sha'ban, his heart will not die on the day hearts die." — Similarly, the Prophet (SAW) would revive all 10 nights of Laylatul Qadr.
> Source: Aisha (RA) reported: "When the last ten days began, the Prophet (SAW) would tighten his waist-wrapper (i.e., stay away from his wives for worship), stay up at night, and wake his family." — Bukhari 2024, Muslim 1174

---

### Special Duas

**Primary Dua (always pinned at top)**
- Arabic: اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
- Transliteration: *Allahumma innaka Afuwwun tuhibbul afwa fa'fu anni*
- Translation: "O Allah, You are Pardoning, You love to pardon, so pardon me."
- Source: Tirmidhi 3513, Hasan Sahih — taught directly by the Prophet (SAW) to Aisha (RA)

**Dua for Good in Both Worlds**
- Arabic: رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
- Transliteration: *Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina azaban-nar*
- Translation: "Our Lord, give us good in this world and good in the Hereafter and protect us from the punishment of the Fire."
- Source: Al-Baqarah 2:201 — the most comprehensive dua in the Quran

**Dua for Forgiveness and Mercy**
- Arabic: رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ
- Transliteration: *Rabbighfir warham wa anta khayrur-rahimin*
- Translation: "My Lord, forgive and have mercy, for You are the best of those who show mercy."
- Source: Al-Mu'minun 23:118

**Dua for Protection from Hellfire**
- Arabic: اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ
- Transliteration: *Allahumma ajirni minan-nar*
- Translation: "O Allah, save me from the Fire."
- Note: The Prophet (SAW) recommended saying this 7 times after Fajr and Maghrib

**Dua of the Heart**
- Arabic: اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى
- Transliteration: *Allahumma inni as'alukal-huda wat-tuqa wal-afafa wal-ghina*
- Translation: "O Allah, I ask You for guidance, piety, chastity, and contentment."
- Source: Muslim 2721

---

### Special Adhkar (Dhikr)

These are added as a dedicated "Laylatul Qadr" category in the adhkar system, surfaced via the existing `AdhkarPage` and also displayed on the Laylatul Qadr page.

| Dhikr | Arabic | Count | Benefit |
|-------|--------|-------|---------|
| Istighfar | أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ | 100x | Seeking Allah's forgiveness |
| Salawat | اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ | 100x | Sending blessings on the Prophet (SAW) |
| Tasbih | سُبْحَانَ اللَّهِ | 100x | Glory to Allah |
| Tahmid | الْحَمْدُ لِلَّهِ | 100x | All praise to Allah |
| Takbir | اللَّهُ أَكْبَرُ | 100x | Allah is the Greatest |
| Tahlil | لَا إِلَهَ إِلَّا اللَّهُ | 100x | The best dhikr |
| Laylatul Qadr dua | اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي | Repeated | The specific sunnah dua |
| Tasbih ul-Laylah | سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ | 100x | "Two words light on the tongue, heavy on the scale, beloved to the Most Merciful" — Bukhari |

---

### Recommended Surahs to Recite and Ponder

Display as a curated reading list on the Laylatul Qadr page with a brief explanation for each surah, linking directly to the existing Quran reader.

**Surah Al-Qadr (97) — The Surah of This Night**
- 5 ayaat | Why: This surah IS about Laylatul Qadr — Allah Himself describes the night. Recite repeatedly, slowly, pondering each word.
- Key verse: "The Night of Decree is better than a thousand months." (97:3)

**Surah Al-Baqarah (2) — The Greatest Surah**
- 286 ayaat | Why: Contains Ayat al-Kursi, the dua of Ibrahim building the Ka'bah, the closing duas (Amana Rasul). The Prophet (SAW) said: "Recite Al-Baqarah, for taking it is a blessing and abandoning it is a loss, and the magicians cannot confront it." (Muslim 804)
- Special emphasis: Ayat al-Kursi (2:255), last two ayaat (2:285-286)

**Surah Al-Mulk (67) — Protection from Punishment of the Grave**
- 30 ayaat | Why: The Prophet (SAW) never slept until he had recited this surah. It intercedes for its reader until they are forgiven. (Abu Dawud 1400)
- Recite every night of the last 10.

**Surah Al-Sajdah (32) — The Prostration**
- 30 ayaat | Why: The Prophet (SAW) would recite this surah in Qiyam on Friday nights and especially recommended in the last 10 nights. It describes the creation of man, the Hereafter, and the mercy of Allah.
- Contains ayaat of Sajdah (prostration) — deeply spiritual in night prayer.

**Surah Al-Insan / Ad-Dahr (76) — Man**
- 31 ayaat | Why: Paired with Al-Sajdah for Qiyam — Prophet (SAW) recited both in Fajr prayer on Fridays and in night prayer during Ramadan. Describes the rewards of the righteous in Jannah.

**Surah Al-Muzzammil (73) — The Wrapped One**
- 20 ayaat | Why: Allah commands the Prophet (SAW) to stand in night prayer in this surah. "Rise [to pray] the night, except for a little — half of it or a little less, or a little more, and recite the Quran with measured recitation." (73:2-4) Sets the foundation for Qiyam ul-Layl.

**Surah Ad-Dukhan (44) — The Smoke**
- 59 ayaat | Why: This surah refers directly to Laylatul Qadr — "Indeed, We sent it down during a blessed night. Indeed, We were to warn [mankind]. On that night is made distinct every precise matter." (44:3-4). The Quran was first revealed on this night.

**Surah Al-Ikhlas, Al-Falaq, An-Nas (112–114) — Protection**
- Why: The Prophet (SAW) recited these three surahs three times after Fajr and Maghrib. Recite 3x before sleeping each night.

---

### Qiyam ul-Layl Guide Content

Display as a collapsible guide card on the Laylatul Qadr page.

**What is Qiyam ul-Layl?**
Standing in voluntary prayer after Isha during the night. On Laylatul Qadr, the Prophet (SAW) said it causes all previous sins to be forgiven.

**Best time:** The last third of the night — from approximately 2 hours before Fajr until the Adhan of Fajr. The app should calculate this as: `Fajr time - 2 hours` using the existing `getPrayerTimes()` function.

**How many rakats?**
- The Prophet (SAW) prayed 11 rakats total: 8 (in pairs of 2) + 3 Witr
- You may pray as few as 2 rakats — there is no upper limit
- Witr (odd-number final prayer) is Wajib (necessary) according to Hanafi; Sunnah Mu'akkadah according to others

**What to recite?**
- Long surahs recited slowly with pondering are superior to rushing through short ones
- Recommended: Al-Baqarah, Al-Imran, An-Nisa in the first sections; Al-Sajdah, Al-Insan, Al-Mulk
- After each ruku and sujud: make long, heartfelt dua

**Salat ul-Tasbih (optional)**
A special prayer of 4 rakats in which "Subhanallahi wal-hamdu lillahi wa la ilaha illallahu wallahu akbar" is said 75 times per rakat (300 total). Highly recommended for Laylatul Qadr nights.

---

## References & Research

### Internal References

- Ramadan date logic: `src/lib/ramadan-dates.ts`
- Context hook: `src/hooks/useRamadanContext.ts`
- Theme system: `src/hooks/useTheme.ts`, `src/styles/globals.css`
- Prayer times: `src/lib/prayer-times.ts`
- Dexie DB schema: `src/lib/db.ts`
- Adhkar data: `src/content/adhkar-data.ts`
- TasbihCounter (component pattern to follow): `src/components/TasbihCounter.tsx`
- Routing: `src/router.tsx`
- ArabicText component: `src/components/ArabicText.tsx`

### Islamic Sources

- Primary dua: Tirmidhi 3513, Ibn Majah 3850 (Hasan Sahih)
- Qiyam ul-Layl reward: Bukhari 2014, Muslim 760
- Surah Al-Qadr (97:1-5) — the night is "better than a thousand months"
- Ibn Rajab al-Hanbali, *Lata'if al-Ma'arif* — spiritual preparation for the last 10 nights
- Nawawi's *Al-Adhkar* — recommended dhikr for special occasions

### Design Inspiration

- Colour palette: Midnight navy (`#0b0f1f`), deep indigo (`#141928`), celestial gold (`#c9a84c`), moonlit white (`#f0e6c8`)
- Arabic calligraphy style: match existing Amiri Quran font usage in the app
- Star motif: CSS-only, no external assets, using `radial-gradient` dots
