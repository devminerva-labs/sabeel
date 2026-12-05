# Sabeel Design System — Four-Pillar Redesign

Written alongside `plans/sabeel-four-pillar-redesign.md`. This document extends Sabeel's existing token system (`src/styles/globals.css`) rather than replacing it — every current token stays unless explicitly superseded below. It also formalizes the removal of the Ramadan/Laylatul Qadr-specific visual layer, since the product is no longer Ramadan-scoped.

Reference moodboards used for direction: two Islamic-app UI kits (a deep-forest-green icon-grid style, and a teal-accent prayer-countdown style) plus quran.com as the content-depth reference for the Quran pillar. Sabeel's own existing green (`#1a472a`) was the anchor — both moodboards were evaluated against it, not the other way around.

---

## 1. Color

### Kept unchanged from `globals.css`
```
--color-primary: #1a472a       /* deep manuscript green — anchor, primary actions, hero fields */
--color-secondary: #2d6a4f     /* mid green — active states, secondary surfaces */
--color-accent: #d4a017        /* gold — celebration, Zakat, illumination moments */
--color-status-completed: #22c55e
--color-status-in-progress: #fbbf24
--color-status-not-started: #d1d5db
--font-arabic: 'Amiri Quran', 'Scheherazade New', 'Noto Naskh Arabic', serif
--font-sans: 'Inter', system-ui, sans-serif
--radius: 0.75rem
```

### Refined
The existing neutrals (`#ffffff` background, `#f1f5f1` muted) are flat and undifferentiated from any other app. Replace with a warm paper tone — a deliberate nod to mushaf page color, not a generic off-white:

```
--color-background: #FAF8F2    /* was #ffffff — warm paper */
--color-background-raised: #FFFFFF  /* pure white reserved for cards floating ON the paper background, so there's still a clean surface to lift content off of */
--color-muted: #F1EFE4         /* was #f1f5f1 — warm, same family as background */
--color-foreground: #16241a    /* was #0f1f13 — slightly warmed toward the green hue rather than neutral black */
--color-muted-foreground: #6f7c6a  /* was #6b7c6e — same warm-green bias */
--color-border: #DDD8C8        /* was #d4ddd6 — warm to match */
```

Dark mode: keep the existing dark palette structure (`#111111` background family) — the warm-paper concept is a light-mode-specific refinement; a warm *dark* paper (e.g. near-black with a slight green cast) is a reasonable v2 idea but out of scope for this pass to avoid touching more than necessary.

### New — pillar identity tints (small-scope, icon tiles only)

**Explicitly not a full per-pillar theming system.** The plan review cut a proposal to swap entire background/accent token sets per route (like `.laylah-mode` did) — nothing in the product calls for that. This is much narrower: a single tint color used only on each pillar's icon tile (Home quick-actions grid, pillar headers) so the four pillars are visually distinguishable in a list, without ever changing a whole screen's palette. All four stay inside the green/gold family already established — tonal variation, not new hues — so "the green app" stays true even with four pillars present:

```
--pillar-quran: #2d6a4f    /* = existing secondary green */
--pillar-salah: #6b8f5a    /* warm sage — lighter, warmer green */
--pillar-zakat: #d4a017    /* = existing gold accent */
--pillar-zikr: #1f5f5b     /* deep teal-green — coolest of the four */
```

### Removed
- `.laylah-mode` theme block (`globals.css:65-159`) — the full star-field/night theme tied to the last-10-nights feature. Delete entirely along with the feature.
- Any Ramadan-specific seasonal color logic in `Layout.tsx`'s theme-toggling `useEffect`.

---

## 2. Typography

No new typefaces introduced — Sabeel already has the right pairing, this section makes the *usage rule* explicit so it's applied consistently across the redesign rather than ad hoc:

- **Amiri Quran** — reserved for actual Arabic script only: verse text, Bismillah, dhikr Arabic, du'a Arabic. This is the app's one characterful, high-emotion face — never used decoratively for English headings, never diluted by using it for UI chrome.
- **Inter** — everything else: all English UI text, labels, buttons, translations, transliterations, numbers.
- **Inter, uppercase, `letter-spacing: 0.05em`, `text-sm`** — the utility role: section eyebrows ("CONTINUE READING", "TODAY'S PROGRESS"), Hijri date stamps, category labels. This is the one place personality comes from restraint rather than a different face.

Type scale (extends existing, unchanged where already defined): Arabic verse text stays large (`text-2xl`–`text-3xl` depending on context, already established in `QuranReader.tsx`); English body settles at `text-base`/`text-sm`; headings use `text-xl`/`text-2xl` with `text-wrap: balance` and a slightly tighter tracking than body text for a more considered, less default-Inter feel.

---

## 3. Layout & component patterns

### Cards
Two card types (was one flat white card everywhere):
- **Raised card** (`--color-background-raised`, white): for content the user reads or interacts with closely — a prayer-row, a dhikr card, a note. Subtle shadow, `--radius` corners.
- **Field card** (`--color-primary` or a primary→secondary gradient): for hero/summary moments — the Home greeting card, the next-prayer countdown, a khatm/streak celebration. Used sparingly — one per screen, at the top, never stacked.

### Pillar quick-tiles (Home)
A 2×2 (or 4×1 on wider viewports) grid of rounded tiles, each with: pillar icon (tinted per §1), pillar name, and a one-line live stat (e.g. Quran → "Juz 12, Al-Kahf"; Salah → "3/5 today"; Zakat → "Next haul: 42 days"; Zikr → "Morning adhkar done"). This is the direct replacement for the old unified Ramadan-progress Dashboard.

### Prayer-time rows (Salah)
Row-per-prayer, each with: small time-of-day icon (sunrise/sun/cloud-sun/sunset/moon matching Fajr/Dhuhr/Asr/Maghrib/Isha), prayer name, time, and a status pill (not-prayed / prayed / on-time badge). Tapping cycles status, matching existing `usePrayerLog` behavior — this is a visual refinement of the existing pattern, not a new interaction model.

### Digital tasbih (Zikr)
Large tabular-numeral counter as the visual anchor of the screen (not a small corner widget), a single large tap target beneath it, and a thin progress ring around the counter showing progress toward the session goal. Milestone completions (33, 100, custom) get a distinct pulse animation, not identical to the per-tap pulse (per the plan's existing anti-repetition requirement).

### Quran reader
Ayah-by-ayah: Arabic (Amiri Quran, large) → transliteration (Inter, italic, muted) → translation (Inter, regular) — this ordering is already established in Sabeel and is kept. Tafsir opens in a bottom sheet (existing `AyahDetailSheet` pattern, kept) with a tab strip if multiple tafsir sources are ever added. Reciter control is a slim bar pinned to the bottom of the reader (new — replaces the current inline per-ayah play button only) so continuous surah playback has a persistent, always-reachable control surface.

### Bottom navigation
4 items (Quran, Salah, Zakat, Zikr), each pillar's tint (§1) applied only to the active-state icon — inactive icons stay neutral `--color-muted-foreground` so the tint reads as "you are here," not decoration.

---

## 4. What's explicitly removed

Per direct product decision (no longer building for a Ramadan-only season):

- `LaylatulQadrPage.tsx` and its route (`/app/laylah`)
- `LaylatulQadrBanner.tsx`
- `.laylah-mode` CSS theme block and its activation logic in `Layout.tsx`
- The Ramadan-specific framing on the old Dashboard (day counter, khatm catch-up messaging, "Ramadan has not started yet" state)
- `quranProgress`/`surahProgress`'s `RamadanYear` scoping as the *primary* Quran-tracking surface — the year-round `recitationSessions` streak (already planned in `plans/sabeel-four-pillar-redesign.md`) becomes the only Quran habit-tracking surface. (Whether the juz/surah completion *mechanic* itself survives in some year-round form, or is retired outright, is a product-plan question, not a visual-design one — flagged back to the main redesign plan to resolve.)

This removes an entire seasonal visual language (night/star theme) from scope, simplifying the design system to one consistent green identity year-round.

---

## 5. Open design questions

1. Does the Quran completion mechanic (juz/surah grid) survive year-round in some form, or does `recitationSessions` fully replace it? Affects whether the Quran pillar mockup needs a progress-grid component at all.
2. Pillar tile live-stats (§ Pillar quick-tiles) need a defined "nothing to show yet" state for a brand-new user with no history in any pillar.
3. Dark mode warm-paper equivalent (§1) is deferred — confirm this is acceptable to defer, or should be done in the same pass.
