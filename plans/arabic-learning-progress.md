# Arabic Learning Feature — Progress & Resume Guide

Last updated: 2026-03-07

---

## What We Are Building

A full Arabic learning journey built into Sabeel that takes a user from zero Arabic knowledge to intermediate level — able to hold everyday conversations, understand their adhkar, and read the Quran with comprehension.

**Core philosophy:**
- Conversational Arabic FIRST, Quranic Arabic second — a language is learned to communicate
- Frequency-first: most common words taught before rare ones
- Root-first: learning one Arabic root (3 letters) unlocks 5–15 related words
- Every word taught with 2–3 real sentences, never in isolation
- SM-2 spaced repetition: optimal review scheduling so nothing is forgotten
- 10–15 minute daily sessions — consistency beats long study marathons
- Every lesson grounded in Islamic daily life — not secular "the cat drinks milk"

**Full plan file:** `plans/feat-arabic-learning.md`

---

## The 6-Level Curriculum

| Level | Arabic Name | English | Goal | Duration |
|---|---|---|---|---|
| 1 | الحروف (Al-Huruf) | The Letters | Read any Arabic text phonetically | 2–4 weeks |
| 2 | الكلام اليومي (Al-Kalam al-Yawmi) | Daily Conversation | ~200 conversational words | 4–6 weeks |
| 3 | المفردات القرآنية (Al-Mufradat al-Quraniyya) | Quranic Vocabulary | Top ~300 Quranic words | 6–8 weeks |
| 4 | الجذور (Al-Judhur) | The Roots | 50 roots × 5–10 words each | 4–6 weeks |
| 5 | القواعد (Al-Qawa'id) | Grammar | 20 core patterns from real sentences | 4–6 weeks |
| 6 | الإتقان (Al-Itqan) | Fluency | Full ayahs, passages, comprehension | Ongoing |

---

## Data Sources

| Source | Stage | What it provides |
|---|---|---|
| Madinah Arabic Books 1–3 | Conversational | Classic Islamic Arabic curriculum — greetings, family, masjid, daily life |
| Tatoeba.org (CC BY 2.0) | Conversational | 500k+ Arabic–English sentence pairs — used for everyday sentence examples |
| Buckwalter & Parkinson Frequency Dictionary | Conversational | Top 5,000 MSA words — we use top 100–200 conversational words |
| corpus.quran.com | Quranic | Every Quranic word morphologically analyzed — root, frequency, part of speech |
| Adhkar already in Sabeel | Both | Rich Islamic sentences already translated and curated in the app |
| Short hadith (Bukhari/Muslim) | Bridge | Simple Arabic prose — bridge between conversational and Quranic Arabic |

---

## Data Files — Status

These 5 static TypeScript files hold all the content. They are fully offline — no API calls.

| File | Status | Contents |
|---|---|---|
| `src/content/arabic-alphabet-data.ts` | DONE | All 28 letters with harakat, sun/moon classification, connection type, example words. Exports: `ARABIC_ALPHABET`, `HARAKAT_DATA` |
| `src/content/arabic-conversational-data.ts` | DONE | 100 words across 9 themes (see below). Each word has 2–3 example sentences with source attribution. Exports: `ARABIC_CONVERSATIONAL` |
| `src/content/arabic-vocabulary-data.ts` | DONE | 75 top Quranic words (particles, divine names, high-freq nouns/verbs, spiritual concepts). Each has real ayah references + `bridgeNote` linking to conversational words already learned. Exports: `ARABIC_QURANIC_VOCABULARY` |
| `src/content/arabic-roots-data.ts` | **PENDING** | 50 roots with full word families (5–10 words each), conversational + Quranic examples per root |
| `src/content/arabic-grammar-data.ts` | **PENDING** | 20 grammar patterns, each with a conversational sentence first, then a Quranic ayah |

### Conversational Data Themes (arabic-conversational-data.ts)

- `greetings` — conv-001 to conv-015 (السلام، أهلاً، شكراً, etc.)
- `islamic-expressions` — conv-016 to conv-028 (بسم الله، الحمد لله، إن شاء الله, etc.)
- `personal-identity` — conv-029 to conv-040 (اسم، من، أين، عمر, etc.)
- `family` — conv-041 to conv-050 (أب، أم، أخ، أخت، زوج, etc.)
- `numbers` — conv-051 to conv-056 (واحد، اثنان، ثلاثة, etc.)
- `time` — conv-057 to conv-064 (يوم، أسبوع، سنة، الآن, etc.)
- `questions` — conv-065 to conv-075 (ما، من، أين، كيف، متى، لماذا, etc.)
- `basic-verbs` — conv-076 to conv-085 (ذهب، جاء، أكل، شرب، قال, etc.)
- `places` — conv-086 to conv-090 (مسجد، بيت، مدرسة، سوق, etc.)
- `faith` — conv-091 to conv-100 (إسلام، إيمان، صلاة، قرآن، دعاء, etc.)

### Quranic Vocabulary Groups (arabic-vocabulary-data.ts)

- Particles (qur-001 to qur-009): وَ، مِن، فِي، عَلَى، إِنَّ، مَا، إِلَى، لَا، أَن
- Divine names (qur-010 to qur-020): اللَّه، رَبّ، رَحْمَن، رَحِيم، عَلِيم، حَكِيم، قَدِير، غَفُور، سَمِيع، بَصِير، كَرِيم
- High-freq nouns (qur-021 to qur-040): يَوْم، أَرْض، نَاس، قَوْم، حَقّ، كِتَاب، آيَة، نَفْس، قَلْب، سَمَاء، نُور، رَحْمَة، عَذَاب، دِين، إِيمَان، جَنَّة، نَار، رَسُول، عَمَل، خَيْر
- High-freq verbs (qur-041 to qur-045): قَالَ، كَانَ، آمَنَ، خَلَقَ، هَدَى
- Pronouns (qur-046 to qur-047): الَّذِي، الَّذِينَ
- Spiritual concepts (qur-048 to qur-075): صِرَاط، تَقْوَى، صَبْر، شُكْر، ذِكْر، تَوْبَة، رِزْق، أُمَّة، وَلِيّ، عِلْم، صَالِح، كُلّ، حَيّ، قَيُّوم، غَيْب، حَيَاة، آخِرَة، دُنْيَا، سَبِيل، فَلَاح، صَلَاة، مَلَك، عَهْد، إِحْسَان، تَوَكُّل، يَقِين، ظُلْم، عَدْل

---

## Key TypeScript Interfaces

### ArabicWord (Conversational)
```ts
export interface ArabicWord {
  id: string                          // e.g. 'conv-001'
  stage: 'conversational'
  rank: number
  arabic: string                      // with full harakat
  transliteration: string
  root?: string                       // e.g. 'س-ل-م'
  rootLetters?: [string, string, string]
  partOfSpeech: 'noun' | 'verb' | 'particle' | 'adjective' | 'pronoun' | 'expression'
  primaryMeaning: string
  theme: string
  rootFamily?: RootFamilyMember[]
  exampleSentences: ExampleSentence[] // 2–3 per word
  islamicUsageNote?: string
}
```

### ArabicWord (Quranic)
```ts
export interface ArabicWord {
  id: string                          // e.g. 'qur-001'
  stage: 'quranic'
  rank: number
  arabic: string
  transliteration: string
  root?: string
  rootLetters?: [string, string, string]
  partOfSpeech: 'noun' | 'verb' | 'particle' | 'adjective' | 'pronoun' | 'conjunction'
  primaryMeaning: string
  rootFamily?: RootFamilyMember[]
  quranicExamples: QuranicExample[]   // 2–3 real ayahs with surah/ayah number
  occurrencesInQuran?: number
  bridgeNote?: string                 // "You already know X from conversation — here it is in the Quran"
}
```

### Dexie Tables (to be added to src/lib/db.ts)
```ts
arabicWordProgress: {
  wordId: string        // e.g. 'conv-001'
  stage: string
  interval: number      // SM-2 interval in days
  easeFactor: number    // SM-2 ease factor (starts at 2.5)
  repetitions: number
  nextReview: Date
  lastRating: number    // 0–5
}

arabicLetterProgress: {
  letterId: string
  mastered: boolean
  lastPracticed: Date
}

arabicSessionLogs: {
  date: Date
  wordsReviewed: number
  newWordsLearned: number
  sessionDurationMs: number
  level: number
}
```

---

## What Still Needs to Be Built

### Step 1 — Remaining Data Files (do this first)

- [ ] `src/content/arabic-roots-data.ts`
  - 50 roots with full word families
  - 5–10 derived words per root
  - Conversational + Quranic example sentences per root
  - Format: `{ root, letters, meaning, family: [{ arabic, transliteration, meaning, partOfSpeech }], examples: [...] }`

- [ ] `src/content/arabic-grammar-data.ts`
  - 20 grammar patterns
  - Each pattern: name, explanation, conversational sentence first, then Quranic ayah
  - Format: `{ id, nameArabic, nameEnglish, pattern, explanation, conversationalExample, quranicExample }`

### Step 2 — Logic Layer

- [ ] `src/lib/sm2.ts` — SM-2 spaced repetition algorithm
  - Input: current card state + rating (0–5)
  - Output: updated interval, easeFactor, repetitions, nextReview
  - With unit tests

- [ ] `src/hooks/useArabicProgress.ts` — React hook for reading/writing progress from Dexie

- [ ] Update `src/lib/db.ts` — add the 3 new Dexie v9 tables listed above

### Step 3 — UI Screens

- [ ] Arabic Learning home screen — level map / progress overview
- [ ] Letter learning screen (Level 1) — 28 letters, harakat, writing practice
- [ ] Flashcard / vocabulary screen (Levels 2 & 3) — SM-2 card flip with rating
- [ ] Root explorer screen (Level 4) — root family tree
- [ ] Grammar pattern screen (Level 5) — pattern + examples
- [ ] Daily session screen — 10–15 min capped, SM-2 queue
- [ ] Progress / streak UI — daily habit tracking

---

## Where to Resume

**Immediate next task:** Write `src/content/arabic-roots-data.ts` then `src/content/arabic-grammar-data.ts` using the Write tool directly (same method used for the vocabulary and conversational files — no agents needed).

After both data files are done, move to Step 2 (SM-2 algorithm + Dexie schema).

**Pattern to follow:** Look at `src/content/arabic-conversational-data.ts` and `src/content/arabic-vocabulary-data.ts` for the exact structure and code style to match.
