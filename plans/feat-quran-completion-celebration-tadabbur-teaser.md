# feat: Quran completion celebration + Tadabbur coming-soon teaser

## Overview

When a user marks all 30 juz as complete, show a rich congratulations modal that:
1. Celebrates the achievement with the Quran completion du'a in Arabic
2. Transitions gently into an invitation to begin *tadabbur* (pondering/reflection)
3. Teases the upcoming Tadabbur feature — where users will be able to reflect deeply on every surah

This is a pure UX enhancement with no new data model. Everything already exists to detect completion; we just need the celebration layer on top.

---

## Problem Statement / Motivation

Right now, completing all 30 juz produces no moment of recognition. The only feedback is:
- A green grid cell in the Juz tracker
- A catch-up banner that says `"Alhamdulillah! Quran completed!"` in small text (`src/lib/catch-up.ts:21`)

Completing the entire Quran is a profound achievement. The app should honour it — and use it as a natural bridge to the next phase of the user's journey: understanding and reflecting on what they've read.

---

## Proposed Solution

### New component: `QuranCompletionModal`

A bottom-sheet modal (matching the `AyahDetailSheet` pattern) that fires once when the user marks their 30th juz.

**Content:**
- Arabic du'a for Quran completion (خَتَمْنَا الْقُرْآنَ) with transliteration + translation
- Warm congratulatory message in English
- Divider + section: *"What's next: Tadabbur"*
- Short explanation of tadabbur — reading slowly with reflection on meaning
- Coming-soon pill/badge: *"Surah Reflection — coming soon"*
- Dismiss button

**Trigger:**
- Detected in `QuranPage.tsx` by watching `completedCount === 30` + the transition moment (previous value was < 30)
- Only shown once per Ramadan year — dismissal flag stored in `localStorage` keyed by year

**Persistent banner on Dashboard:**
- After dismissing the modal, show a small persistent "Khatm complete" card on `DashboardPage.tsx` with a teaser link for the Tadabbur feature

---

## Technical Approach

### Files to create

#### `src/components/QuranCompletionModal.tsx`

```tsx
// QuranCompletionModal.tsx
interface Props {
  open: boolean
  onClose: () => void
}

// Bottom-sheet layout (same pattern as AyahDetailSheet):
// - Backdrop: fixed inset-0 bg-black/40 z-40
// - Sheet: fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl

// Sections:
// 1. Drag handle
// 2. Celebration header — star/moon emoji, "Alhamdulillah"
// 3. Arabic du'a with ArabicText component
// 4. Transliteration + translation
// 5. Divider
// 6. Tadabbur intro section
// 7. Coming-soon badge
// 8. Close button
```

**Arabic content to display:**
- **Du'a:** اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ
- **Transliteration:** *Allahummar-hamnī bil-Qur'ān*
- **Translation:** "O Allah, have mercy on me through the Quran"

### Files to modify

#### `src/pages/QuranPage.tsx`

Add completion detection using `useRef` to track previous `completedCount`:

```tsx
// QuranPage.tsx — add near existing autoTrackMsg state
const [showCompletionModal, setShowCompletionModal] = useState(false)
const prevCompletedRef = useRef(completedCount)

useEffect(() => {
  if (
    ramadanYear &&
    completedCount === 30 &&
    prevCompletedRef.current < 30 &&
    !hasSeenCompletion(ramadanYear)   // localStorage check
  ) {
    setShowCompletionModal(true)
    markCompletionSeen(ramadanYear)
  }
  prevCompletedRef.current = completedCount
}, [completedCount, ramadanYear])
```

Two small helper functions in the same file (or a utility):
```ts
// completion-seen.ts (or inline in QuranPage)
const COMPLETION_KEY = 'sabeel-quran-completion-seen'
function hasSeenCompletion(year: number): boolean
function markCompletionSeen(year: number): void
```

#### `src/pages/DashboardPage.tsx`

After Quran completion, show a persistent "Khatm" card below the ProgressRing:

```tsx
// Below the ProgressRing, if completedCount === 30:
{completedCount === 30 && (
  <KhatmCard />  // or inline JSX
)}
```

The card: green border, "Masha'Allah — Khatm complete", tadabbur teaser with coming-soon badge.

---

## Content Design

### Celebration Modal — Section 1: Congratulations

```
          ✦  Masha'Allah  ✦

     You have completed the Quran

اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ

  Allahummar-hamnī bil-Qur'ān
 "O Allah, have mercy on me through the Quran"

  May Allah accept your recitation and make it
  a light for you on the Day of Judgement.
```

### Celebration Modal — Section 2: What's Next

```
──────────── Now begins the deeper journey ────────────

             Tadabbur — Pondering the Quran

  "A Book We have sent down to you, full of blessings,
   so that they may ponder its signs."  — Sūrah Ṣād, 38:29

  Recitation is the foundation. Reflection is the fruit.
  Soon, Sabeel will guide you through every surah —
  its themes, its lessons, its call to your heart.

        [ Surah Reflection — Coming Soon ]
```

---

## Acceptance Criteria

- [ ] Modal appears exactly once when the 30th juz is marked complete (not on subsequent visits)
- [ ] Modal does not appear if the user completes all 30 juz across sessions without triggering it fresh (localStorage guard)
- [ ] Arabic du'a renders correctly with `ArabicText`, right-to-left, Amiri Quran font
- [ ] Modal matches the bottom-sheet pattern (`AyahDetailSheet`) — rounded top, drag handle, backdrop
- [ ] Closing the modal (tap backdrop, tap ✕, or swipe) dismisses it cleanly
- [ ] Dashboard shows a persistent "Khatm complete" card when `completedCount === 30`
- [ ] Coming-soon badge is clearly non-interactive (no broken link/route)
- [ ] Dark mode renders correctly
- [ ] TypeScript compiles cleanly

---

## Dependencies & Risks

- **No new data model** — uses existing `completedCount` from `useQuranProgress`
- **No new routes** — Tadabbur teaser is static text, no link needed yet
- **localStorage key collision** — use namespaced key: `sabeel-quran-completion-seen-{year}`
- **Re-showing on new Ramadan year** — keyed by year so next year's khatm triggers the modal again

---

## References

### Internal
- `src/hooks/useQuranProgress.ts` — `completedCount`, `totalJuz` (30)
- `src/pages/QuranPage.tsx:109-123` — existing auto-track message pattern
- `src/components/AyahDetailSheet.tsx` — bottom-sheet modal to mirror
- `src/components/ArabicText.tsx` — Arabic text wrapper (`dir="rtl"`, `lang="ar"`)
- `src/lib/catch-up.ts:21` — existing "Alhamdulillah! Quran completed!" string (can be removed/replaced)
- `src/components/NightChecklist.tsx:92-96` — existing completion message pattern
- `src/pages/LaylatulQadrPage.tsx` — du'a card + hadith card content patterns
- `src/styles/globals.css` — `--color-status-completed`, `--color-accent`, `--font-arabic`
- `src/pages/DashboardPage.tsx:205-235` — DashboardProgress component location

### Quranic Reference
- Verse on tadabbur: Sūrah Ṣād 38:29 — *"Kitābun anzalnāhu ilayka mubārakun li-yaddabbarū āyātihī"*
