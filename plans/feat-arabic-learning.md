# feat: Arabic Learning — Zero to Intermediate Arabic

## Overview

A complete Arabic learning journey built into Sabeel that takes a user from zero knowledge of Arabic to intermediate level — able to hold everyday Arabic conversations, understand their daily adhkar, and read the Quran with comprehension.

The approach is conversation-first. A language is learned to communicate. The user builds a living relationship with Arabic through everyday speech before approaching the Quran. When they do open the Quran, the language already feels familiar — they have an ear for it, a feel for sentence rhythm, and a working vocabulary to build on.

**The defining difference from every other Arabic app:** Every lesson is grounded in real Islamic daily life — greetings between Muslims, conversations at the masjid, talking about family and faith, and then the Quran and adhkar. You learn Arabic inside a Muslim life — not as a secular academic exercise.

---

## Problem Statement

Every Muslim who reads a Quran translation is one step removed from the word of Allah. The Arabic is the word; the translation is someone's interpretation of it. Muslims who understand even basic Arabic report a profoundly different relationship with the Quran.

Yet Arabic learning apps (Duolingo, Rosetta Stone, Pimsleur) either teach completely secular Arabic ("the cat drinks milk", "where is the airport") or jump straight to dense classical Quranic text. Neither approach builds a living relationship with the language.

Sabeel is already where Muslims go for Quran, prayer, and adhkar. It is the natural home for Arabic learning that moves through daily conversation → Islamic expressions → Quranic comprehension — the natural progression a student at an Islamic institute would follow.

---

## The Method — Synthesised from Polyglot Research

*(Full research in `plans/research-polyglot-methods-arabic-learning.md`)*

### 1. Conversation First (Madinah Arabic curriculum approach)
The user gets comfortable with Arabic as a living language before approaching the Quran. Daily greetings, family, time, numbers, basic needs — this builds confidence and an ear for the language. When they reach Quranic vocabulary, it lands on prepared ground.

### 2. Frequency First (Tim Ferriss + every polyglot)
Within each stage, vocabulary is taught in frequency order — the words you will hear and use most often come first. For conversational Arabic: "what", "where", "name", "from", "good". For Quranic Arabic: the top 300 words by occurrence in the Quran.

### 3. Root-First Vocabulary (Arabic-specific, Luca Lampariello)
Arabic words are built from 3-letter roots. The root ك-ت-ب produces: kitab (book), kataba (he wrote), kaatib (writer), maktaba (library), maktub (written). Learning one root unlocks 5–15 words. Every word is presented alongside its root family — turning the Arabic root system from a difficulty into the vocabulary multiplier it is.

### 4. Sentences from Day One
Words are never taught in isolation. Every new word is shown in 2–3 complete sentences — conversational ones first, then Quranic ones as the curriculum progresses. The learner sees how the word lives in real use, not just its dictionary definition.

### 5. Spaced Repetition — SM-2 (Universal)
Every vocabulary word goes through a spaced repetition system. The learner rates their recall (easy/hard/failed) and the algorithm schedules the next review at the optimal moment — just before forgetting. A word reviewed 5–7 times at correct intervals is retained for years.

### 6. Daily Habit — 10–15 Minutes (Lydia Machova + BJ Fogg)
30 minutes daily beats 3 hours on weekends. Sessions are capped at 10–15 minutes. Consistency compounds; no single session matters as much as the unbroken chain.

### What We Deliberately Did NOT Adopt

- **Grammar textbook first** — grammar is introduced when needed, illustrated from real sentences, never as a standalone academic exercise.
- **Full immersion (AJATT)** — too demanding for a 10-minute daily app. We offer structured daily learning instead.

---

## Data Sources

This is where the actual word and sentence content comes from. No data is invented — it is sourced, curated, and verified.

### Word Sources

| Source | Stage | What it provides |
|---|---|---|
| **Madinah Arabic Books 1–3** | Conversational | The classic Islamic Arabic curriculum. Structured vocabulary for everyday Islamic conversation — greetings, family, masjid, daily life. Widely reproduced freely online. |
| **Tatoeba.org** | Conversational | 500k+ Arabic–English sentence pairs, community-verified, CC BY 2.0 license — downloadable. Used for everyday sentence examples. |
| **"A Frequency Dictionary of Arabic"** (Buckwalter & Parkinson) | Conversational | Top 5,000 most frequent MSA words from real Arabic — newspapers, books, speech. We use the top 100–200 conversational words from this list. |
| **corpus.quran.com** | Quranic | Every Quranic word morphologically analyzed — root, frequency rank, part of speech, occurrence count. Downloadable dataset. Free and open. |
| **Adhkar already in Sabeel** | Both | Rich sentence source already translated and curated. Bismillah, Alhamdulillah, the daily adhkar — all become sentence examples. |
| **Hadith narrations (Bukhari/Muslim short hadith)** | Quranic bridge | Short, simple Arabic prose. Less dense than the Quran. A natural bridge between conversational and Quranic Arabic. |

### Sentence Sources

| Source | What it provides |
|---|---|
| **Tatoeba.org** | Volume of everyday conversational sentences — filtered for MSA register |
| **Madinah Arabic textbook sentences** | Islamic conversational sentences — structured and progressive |
| **Adhkar + du'a from Sabeel** | Islamic sentence data already in the app, ready to use as examples |
| **Short hadith narrations** | Simple Arabic prose sentences with available English translation |
| **Quranic ayahs** (for Level 3+) | Authoritative sentence examples once the learner has conversational grounding |

---

## The 6-Level Curriculum

### Level 1: Al-Huruf — The Letters
**Arabic:** الحروف | **Goal:** Read any Arabic text phonetically | **Duration:** 2–4 weeks

The Arabic alphabet is the entry point to everything. We teach it in 2–4 weeks of daily 10-minute practice using everyday words as examples — not only Quranic words, so the learner connects letters to language they will speak.

**Content:**
- 28 letters in isolation, at the start, middle, and end of a word
- The 3 short vowels (harakat): fatha (َ), kasra (ِ), damma (ُ)
- The 3 long vowels: alif (ا), waw (و), ya (ي)
- Sukun (ْ) and shadda (ّ)
- Tanwin (nunation endings: ً ٍ ٌ)
- Sun letters and moon letters (lam assimilation)
- Practice words drawn from daily Islamic life AND the Quran

**Why we teach the script from day one (not transliteration):**
Arabic in transliteration is a dead end. With harakat (vowel marks), Arabic script is highly readable — more so than many scripts. The learner who reads Arabic script can read the Quran directly. The learner who relies on transliteration is permanently dependent on a crutch.

**Completion milestone:** The user reads the Bismillah entirely in Arabic script without transliteration help.
`بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ`

---

### Level 2: Al-Kalam al-Yawmi — Daily Conversation
**Arabic:** الكلام اليومي | **Goal:** Hold basic everyday Islamic conversations | **Duration:** 2–3 months

**This level comes before Quranic vocabulary deliberately.** The learner builds a living relationship with Arabic as a spoken language first. They greet people, introduce themselves, talk about family and faith, and navigate Islamic daily life — all in Arabic. When they later encounter these same words in the Quran, they already feel familiar.

**Curriculum: ~200 conversational MSA words, sourced from Madinah Arabic Books + Buckwalter frequency data**

Taught in thematic groups with full sentences from day one:

**Theme 1: Greetings and Islamic expressions**
- السلام عليكم / وعليكم السلام
- كيف حالك؟ / بخير، الحمد لله
- إن شاء الله، ما شاء الله، جزاك الله خيراً، بارك الله فيك
- أستغفر الله، سبحان الله
*Why first: These are the words Muslims say dozens of times a day.*

**Theme 2: Names, places, origin**
- اسمي / من أين أنت؟ / أنا من
- المسجد، البيت، المدرسة، السوق
- هذا، هذه، هناك، هنا

**Theme 3: Family**
- أب، أم، أخ، أخت، زوج، زوجة، ابن، بنت، أسرة
- عندي / ليس عندي

**Theme 4: Time and numbers**
- الأرقام ١–١٠٠
- اليوم، غداً، أمس، الآن، بعد، قبل، صباح، مساء، ليل

**Theme 5: Basic needs and questions**
- كيف؟ أين؟ متى؟ من؟ ماذا؟ كم؟ لماذا؟
- أريد، أحتاج، أفهم، لا أفهم، من فضلك، شكراً

**Theme 6: Faith and Islamic identity**
- مسلم، مؤمن، صلاة، صيام، زكاة، حج، دعاء، ذكر
- أحب الإسلام، أتعلم العربية لأفهم القرآن

**Each vocabulary entry:**
- Arabic word with harakat
- Root (where applicable)
- Part of speech
- Primary meaning
- 2–3 example sentences from Tatoeba / Madinah curriculum
- Islamic usage note (how this word appears in a Muslim's daily life)

**Completion milestone:** The user records or types a 5-sentence self-introduction in Arabic: name, origin, family, faith, why they're learning Arabic.

---

### Level 3: Al-Mufradat al-Quraniyya — Quranic Vocabulary
**Arabic:** المفردات القرآنية | **Goal:** Understand ~65% of Quranic words | **Duration:** 3–4 months

**Now that the learner knows Arabic as a living language, they approach the Quran.** Many of the words from Level 2 reappear here — صلاة, مسجد, مؤمن, الله — now seen in their Quranic context. The transition feels natural, not like a leap into an alien text.

**Curriculum: Top 300 Quranic words by frequency (corpus.quran.com)**

Word #1 is الله (Allah). Word #50 is حق (truth/right). Word #100 is رسول (messenger). By word #300, the learner recognises ~65% of all word occurrences in the entire Quran.

**Each vocabulary entry:**
- Arabic word with full harakat
- Root (letters highlighted in the word)
- Root family: 3–5 other common words from the same root
- Part of speech
- Primary meaning
- 2–3 example ayahs where the word appears (shown in context)
- Bridge note: if this word was already seen in Level 2, a note connecting both uses

**Root system teaching:** When introducing كِتَاب (book), the lesson also shows:
- Root: ك ت ب
- Also from this root: كَتَبَ (he wrote), كَاتِب (writer), مَكْتَبَة (library), كِتَابَة (writing)

**Completion milestone:** The user reads Surah Al-Fatiha and can identify the meaning of every word. They see their comprehension percentage update live on screen.

---

### Level 4: Al-Judhur — The Roots
**Arabic:** الجذور | **Goal:** Unlock vocabulary prediction | **Duration:** 2–3 months

**Curriculum:** The 100 most common Arabic roots in the Quran, taught as families.

Once the learner knows the root system deeply, they gain the ability to *guess* the meaning of unfamiliar words from their root. This is the inflection point where Arabic starts to open up rapidly.

**Each root lesson:**
- The root in isolation (3 letters): ع - ل - م
- Core meaning of the root: "knowledge"
- Full family: عَلِمَ (he knew), عِلْم (knowledge), عَالِم (scholar), عَلَّمَ (he taught), مُعَلِّم (teacher), مَعْلُوم (known), تَعْلِيم (education)
- Quranic examples for each family member
- Pattern recognition: identify "which root is this word from?"

**High-frequency roots covered:**
- ع-ل-م (knowledge) — عليم، علم، تعلم
- ق-و-ل (speech) — قال، يقول، قول
- ع-م-ل (action/deed) — عمل، أعمال، عاملون
- ن-ف-س (soul/self) — نفس، أنفس، نفوس
- ر-ح-م (mercy) — رحمة، رحيم، رحمن
- ح-م-د (praise) — حمد، محمود، أحمد، الحمد
- ... and 94 more

**Completion milestone:** The user encounters an unfamiliar word in the Quran reader and correctly identifies its root, then predicts its meaning.

---

### Level 5: Al-Qawa'id — The Patterns
**Arabic:** القواعد | **Goal:** Parse Quranic and everyday sentences | **Duration:** 2–3 months

**Curriculum:** 20 core Arabic grammar patterns taught through real sentences — both conversational and Quranic. Never through abstract rules alone.

Every rule is illustrated with a real sentence first (conversational), then a Quranic ayah.

**Grammar topics covered:**
1. Nominal sentence (مبتدأ + خبر): "My name is Ahmad" → "Allah is Knowing"
2. Verbal sentence structure (فعل + فاعل + مفعول)
3. The three case endings: ضمة، فتحة، كسرة
4. Definite vs indefinite: ال- and nunation
5. Past tense verbs (الفعل الماضي)
6. Present tense verbs (الفعل المضارع)
7. Command form (الأمر)
8. Pronouns (هو، هي، هم، أنت، أنتم، أنا، نحن)
9. Attached pronouns (ـه، ـها، ـهم، ـك، ـنا)
10. Prepositions (في، إلى، من، على، بـ، لـ)
11. Dual form (المثنى)
12. Broken plural patterns (top 5 patterns)
13. Verbal noun (المصدر)
14. Active participle (اسم الفاعل): فاعل pattern
15. Passive participle (اسم المفعول): مفعول pattern
16. إن وأخواتها (إن، أن، كأن، لكن، ليت، لعل)
17. Conditional sentences (إذا and إن)
18. Negation (لا، لم، لن، ما)
19. Interrogatives (من، ما، هل، كيف، أين، متى)
20. Construct state (الإضافة): كتاب الله = the Book of Allah

**Completion milestone:** The user can read Ayat al-Kursi (2:255) and explain the grammatical function of every word.

---

### Level 6: Al-Itqan — Fluency
**Arabic:** الإتقان | **Goal:** Intermediate fluency — conversation + Quran | **Duration:** Ongoing

**Curriculum:** Extended conversation practice, more complex Quranic passages, and Islamic content comprehension.

**Content:**
- Listening practice: short audio clips of everyday Islamic conversations
- Reading practice: full surahs with comprehension tracking
- Extended hadith narrations
- Islamic lecture comprehension (short clips, 1–2 minutes)
- Writing prompts: write about your day in Arabic, write a du'a in Arabic

**Completion milestone:** The user follows 70%+ of most surahs without translation and holds a 10-minute Arabic conversation about their faith and daily life.

---

## User Journey Map

```
DAY 1
  ↓ Open Sabeel Arabic
  ↓ "Arabic is the language of your prayer, your Quran, your faith — let's begin."
  ↓ Begin Level 1: The Letters — first 8 letters

WEEK 1-2: Letters
  ↓ 10 min/day: 2-4 new letters + SRS review
  ↓ Practice words from daily Islamic life

WEEK 3-4: Milestone
  ↓ Read the Bismillah in full Arabic script
  ↓ Celebration: "You can now read Arabic."
  ↓ Transition to Level 2: Daily Conversation

MONTHS 1-3: Conversational Arabic
  ↓ Greetings → family → time → questions → Islamic identity
  ↓ Every lesson: new words + example sentences + SRS review
  ↓ At 50 words: hold a basic self-introduction
  ↓ At 100 words: navigate an Islamic conversation
  ↓ At 200 words: Milestone — 5-sentence Arabic self-introduction

MONTHS 3-6: Quranic Vocabulary
  ↓ Now the Quran opens up — familiar words appear everywhere
  ↓ 300 Quranic words in frequency order
  ↓ At 100 Quranic words: understand Al-Fatiha
  ↓ At 300 Quranic words: 65% Quran comprehension
  ↓ Milestone: Read Surah Al-Fatiha with full comprehension

MONTHS 6-9: Roots
  ↓ Vocabulary multiplier unlocked
  ↓ Each root = 5-15 words understood
  ↓ Comprehension percentage climbs fast

MONTHS 9-12: Grammar
  ↓ 20 patterns from real sentences + Quranic ayahs
  ↓ Milestone: Parse Ayat al-Kursi grammatically

MONTHS 12+: Fluency
  ↓ Conversations, surahs, hadith, lectures
  ↓ Milestone: 70%+ Quran comprehension without translation
  ↓ "You have unlocked the Quran. This is just the beginning."
```

---

## Technical Approach

### Files to Create

#### `src/lib/sm2.ts`
Implementation of the SM-2 spaced repetition algorithm:
```ts
export interface SM2Card {
  interval: number      // days until next review (starts at 1)
  easeFactor: number    // difficulty multiplier (starts at 2.5)
  repetitions: number   // consecutive successful reviews
  nextReview: string    // ISO date string
}

export type SM2Rating = 0 | 1 | 2 | 3 | 4 | 5
// 0-1 = fail (reset), 2 = hard, 3 = ok, 4 = good, 5 = easy

export function reviewCard(card: SM2Card, rating: SM2Rating): SM2Card
export function isDue(card: SM2Card, today?: Date): boolean
export function getDueCards<T extends { sm2: SM2Card }>(cards: T[]): T[]
```

#### `src/content/arabic-alphabet-data.ts`
```ts
export interface ArabicLetter {
  id: string
  arabic: string
  transliteration: string
  position: {
    isolated: string
    initial: string
    medial: string
    final: string
  }
  audio?: string
  exampleWord: {
    arabic: string
    transliteration: string
    meaning: string
    isConversational: boolean  // true = daily word, false = Quranic word
  }
  group: 'sun' | 'moon'
}

export const ARABIC_ALPHABET: ArabicLetter[]
export const HARAKAT_DATA: HarakaData[]
```

#### `src/content/arabic-conversational-data.ts`
*New file — sourced from Madinah Arabic Books + Tatoeba + Buckwalter frequency data*
```ts
export interface ArabicWord {
  id: string
  stage: 'conversational' | 'quranic'  // which level this belongs to
  rank: number                          // frequency rank within its stage
  arabic: string                        // with harakat
  root?: string                         // 'ك-ت-ب' (some particles have no root)
  rootLetters?: [string, string, string]
  partOfSpeech: 'noun' | 'verb' | 'particle' | 'adjective' | 'pronoun' | 'expression'
  primaryMeaning: string
  theme?: string                        // 'greetings' | 'family' | 'time' | 'faith' | ...
  rootFamily?: RootFamilyMember[]
  exampleSentences: ExampleSentence[]   // 2-3 real sentences
  islamicUsageNote?: string             // how this word appears in Muslim daily life
}

export interface ExampleSentence {
  arabic: string
  transliteration: string
  translation: string
  source: 'conversation' | 'quran' | 'hadith' | 'adhkar'
  reference?: string    // surah:ayah or hadith reference
}

export const ARABIC_CONVERSATIONAL: ArabicWord[]  // ~200 words, Level 2
```

#### `src/content/arabic-vocabulary-data.ts`
*Quranic vocabulary — sourced from corpus.quran.com*
```ts
// Same ArabicWord interface, stage: 'quranic'
// 300+ words by Quranic frequency
// Each with 2-3 ayah examples
export const ARABIC_QURANIC_VOCABULARY: ArabicWord[]
```

#### `src/content/arabic-roots-data.ts`
```ts
export interface ArabicRoot {
  id: string
  root: string
  rootLetters: [string, string, string]
  coreMeaning: string
  quranicRank: number
  family: RootFamilyMember[]
  exampleSentences: ExampleSentence[]   // conversational + quranic
}

export const ARABIC_ROOTS: ArabicRoot[]  // top 100 Quranic roots
```

#### `src/content/arabic-grammar-data.ts`
```ts
export interface GrammarPattern {
  id: string
  level: number
  title: string
  arabicTitle: string
  explanation: string
  formula?: string
  conversationalExample: ExampleSentence   // everyday sentence first
  quranicExamples: ExampleSentence[]       // then Quranic
  exercises: GrammarExercise[]
}

export const GRAMMAR_PATTERNS: GrammarPattern[]
```

#### `src/hooks/useArabicProgress.ts`
```ts
export function useArabicProgress(): {
  currentLevel: 1 | 2 | 3 | 4 | 5 | 6
  lettersLearned: number
  conversationalWordsLearned: number
  quranicWordsLearned: number
  dueToday: number
  streak: number
  quranicCoverage: number     // estimated % of Quran understood
  getWordProgress: (wordId: string) => SM2Card | null
  recordReview: (wordId: string, rating: SM2Rating) => Promise<void>
  getDueWords: () => ArabicWord[]
  markLetterLearned: (letterId: string) => Promise<void>
}
```

#### `src/pages/ArabicPage.tsx`
Main page at `/app/arabic`:
- Level overview (6 levels, with current progress highlighted)
- "Today's session" CTA — reviews due + new words available
- Two progress stats: "Conversational words" + "Quranic words" (separate counts)
- Daily streak counter
- Quranic comprehension percentage

#### `src/pages/ArabicLessonPage.tsx`
Active lesson view at `/app/arabic/lesson`:
- Handles letter practice (Level 1), conversation flashcards (Level 2), Quranic flashcards (Level 3), root lessons (Level 4), grammar exercises (Level 5)
- Progress bar for today's session
- Sentence display with toggle: show/hide translation

#### Components:
- `src/components/arabic/AlphabetCard.tsx`
- `src/components/arabic/VocabularyCard.tsx` — flashcard with SM-2 rating + example sentences
- `src/components/arabic/SentenceCard.tsx` — shows a full sentence, hides translation until tap
- `src/components/arabic/RootFamilyCard.tsx`
- `src/components/arabic/GrammarLesson.tsx`
- `src/components/arabic/ArabicProgressBanner.tsx` — Dashboard banner

### Files to Modify

#### `src/lib/db.ts` — Dexie version 9
```ts
arabicWordProgress: '++id, wordId, [userId+wordId], nextReview, level, stage'
arabicLetterProgress: '++id, letterId, userId, learnedAt'
arabicSessionLogs: '++id, date, userId, cardsReviewed, newWordsLearned'
```

#### `src/router.tsx`
```ts
{ path: '/app/arabic', element: <ArabicPage /> }
{ path: '/app/arabic/lesson', element: <ArabicLessonPage /> }
{ path: '/app/arabic/alphabet', element: <ArabicAlphabetPage /> }
```

#### `src/components/Layout.tsx`
Add Arabic to nav with overflow ("More") button — nav currently has 6 items.

#### `src/pages/DashboardPage.tsx`
Add `ArabicProgressBanner` showing current level + words learned + due cards.

#### `src/components/QuranReader.tsx`
Vocabulary highlight layer: words the user has learned (conversational or Quranic) shown with subtle highlight. Tap any unhighlighted word → "Learn this word" mini card.

---

## UX Design

### Daily Session Flow (10–15 minutes)

```
Open App → Dashboard
  ↓
"5 Arabic reviews due" badge
  ↓
Tap Arabic → ArabicPage
  ↓
"Today: 5 reviews + 3 new words"
  ↓
Begin Lesson:

[Review card 1/5]
  Arabic word displayed large, with harakat
  User thinks of meaning
  Tap to reveal
  Example sentence shown after reveal
  → Rate: Again | Hard | Good | Easy

[New word 1/3]
  Animated word introduction
  Arabic + transliteration + meaning
  Root family shown (if applicable)
  2 example sentences shown in context
  "Got it" → enters SRS deck

[Session complete]
  5 reviewed, 3 new words added
  127 words learned (84 conversational · 43 Quranic)
  Quran coverage: 22%
  Streak: day 12
  [Open Quran reader]  ← natural handoff
```

### Flashcard with Sentences

```
┌─────────────────────────────────────┐
│                                     │
│          كَيْفَ حَالُكَ؟            │
│         kayfa haaluka?              │
│                                     │
│  [ Tap to reveal ]                  │
│                                     │
└─────────────────────────────────────┘

After tap:
┌─────────────────────────────────────┐
│       كَيْفَ حَالُكَ؟              │
│       "How are you?"                │
│                                     │
│  ───────────────────                │
│  In use:                            │
│  — كيف حالك؟ — بخير، الحمد لله    │
│  "How are you?" — "Fine, praise     │
│   be to Allah"                      │
│  ───────────────────                │
│                                     │
│  [Again]  [Hard]  [Good]  [Easy]   │
└─────────────────────────────────────┘
```

---

## Gamification — Islamic Milestones (Not Points)

| Milestone | Trigger | Celebration |
|---|---|---|
| "بسم الله" | All 28 letters learned | "You can now read the Bismillah — the opening of every surah" |
| First conversation | 50 conversational words mastered | "You can now greet, introduce yourself, and ask for help in Arabic" |
| 100 words | 100 total words mastered | "You now know 100 Arabic words — you're on your way" |
| Al-Fatiha | Understand all 29 words of Al-Fatiha | "You now understand every word of the prayer you say 17 times a day" |
| 300 Quranic words | 300 Quranic cards mastered | "You understand 65% of the Quran. Most of it speaks to you now." |
| Ayat al-Kursi | Full grammatical understanding of 2:255 | "You have parsed the greatest ayah in the Quran" |
| Intermediate | Complete Level 5 grammar | "You have unlocked the Quran. This is just the beginning." |

---

## Implementation Phases

### Phase 1: Foundation (no visible feature yet)
- [ ] Create `src/lib/sm2.ts` — SM-2 algorithm with unit tests
- [ ] Create `src/content/arabic-alphabet-data.ts` — all 28 letters
- [ ] Create `src/content/arabic-conversational-data.ts` — first 100 conversational words (Level 2) with example sentences, sourced from Madinah Arabic Books 1 + Tatoeba
- [ ] Add `arabicWordProgress`, `arabicLetterProgress`, `arabicSessionLogs` to `db.ts` (Dexie v9)
- [ ] Create `src/hooks/useArabicProgress.ts`

**Success criteria:** SM-2 schedules reviews correctly; 100 conversational words in content file with example sentences; Dexie tables store and retrieve progress.

### Phase 2: Level 1 — The Alphabet
- [ ] Create `src/components/arabic/AlphabetCard.tsx`
- [ ] Create `src/pages/ArabicPage.tsx` — level overview
- [ ] Create `src/pages/ArabicAlphabetPage.tsx` — letter-by-letter learning flow
- [ ] Add routes `/app/arabic` and `/app/arabic/alphabet`
- [ ] Add Arabic to nav (with overflow design)
- [ ] Bismillah milestone modal

### Phase 3: Level 2 — Daily Conversation
- [ ] Create `src/components/arabic/VocabularyCard.tsx` — flashcard with example sentences
- [ ] Create `src/components/arabic/SentenceCard.tsx`
- [ ] Create `src/pages/ArabicLessonPage.tsx` — unified session runner
- [ ] Complete `arabic-conversational-data.ts` with all 200 words + sentences (6 themes)
- [ ] Add `ArabicProgressBanner` to Dashboard
- [ ] Streak tracking and session logging
- [ ] Conversation milestone modal (50 words)

**Success criteria:** Full conversational Level 2 playable; SRS works; sentences shown after each card reveal; streak tracked.

### Phase 4: Level 3 — Quranic Vocabulary
- [ ] Create `src/content/arabic-vocabulary-data.ts` — 300 Quranic words from corpus.quran.com with ayah examples
- [ ] Bridge notes connecting conversational words to their Quranic forms
- [ ] Quran comprehension percentage tracking
- [ ] Al-Fatiha milestone

### Phase 5: Quran Reader Integration
- [ ] Vocabulary highlight layer in `QuranReader.tsx`
- [ ] "Learn this word" tap integration
- [ ] Comprehension overlay toggle

### Phase 6: Level 4 — Roots
- [ ] Create `src/content/arabic-roots-data.ts` — 100 roots
- [ ] Root lesson UI
- [ ] Root family view showing user's existing knowledge

### Phase 7: Level 5 — Grammar + Polish
- [ ] Create `src/content/arabic-grammar-data.ts` — 20 patterns
- [ ] Grammar exercises: identify, complete, translate
- [ ] Audio pronunciation (if files available)
- [ ] Supabase sync for multi-device

---

## Acceptance Criteria

### Must Have (MVP — Phases 1–3)
- [ ] User can learn all 28 letters
- [ ] 200 conversational words with example sentences (6 thematic groups)
- [ ] SM-2 spaced repetition correctly schedules reviews
- [ ] Sentences shown for every word after card reveal
- [ ] Streak and session logs tracked
- [ ] Milestones: Bismillah (letters), 50-word conversation, 100-word total
- [ ] ArabicProgressBanner on Dashboard showing level + due cards
- [ ] All Arabic text uses correct RTL rendering with harakat
- [ ] All content works fully offline

### Should Have (Phase 4–5)
- [ ] 300 Quranic vocabulary words with ayah examples
- [ ] Quranic comprehension percentage
- [ ] Quran reader vocabulary highlights

### Nice to Have (Phase 6–7)
- [ ] 100 root families
- [ ] 20 grammar patterns
- [ ] Audio pronunciation
- [ ] Supabase sync

---

## Dexie Schema (Version 9)

```ts
// arabicWordProgress: SM-2 state per word per user
{
  id?: number
  userId?: string
  wordId: string
  stage: 'conversational' | 'quranic'
  level: 1 | 2 | 3 | 4 | 5 | 6
  interval: number
  easeFactor: number
  repetitions: number
  nextReview: string    // ISO date
  firstSeen: string
  syncedAt?: string
}

// arabicLetterProgress
{
  id?: number
  userId?: string
  letterId: string
  learnedAt: string
}

// arabicSessionLogs
{
  id?: number
  userId?: string
  date: string          // YYYY-MM-DD
  cardsReviewed: number
  newWordsLearned: number
  minutesSpent: number
}
```

---

## Dependencies & Risks

| Risk | Mitigation |
|---|---|
| Curating 200 conversational sentences | Tatoeba has 500k+ Arabic sentences — filter by length and MSA register. Madinah Arabic Books supplement for Islamic context. |
| Quranic word data accuracy | Use corpus.quran.com directly — morphologically verified by academics. |
| Audio files for pronunciation | Phase 7 only. Phases 1–6 work without audio. |
| Nav bar 7th item | "More" overflow button before Phase 2 ships. |
| SM-2 implementation bugs | Unit tests with known input/output pairs before any UI is built. |
| Content accuracy | Quranic examples verified against corpus.quran.com. Conversational sentences verified against Madinah Arabic curriculum. |

---

## References

### Research Foundation
- `plans/research-polyglot-methods-arabic-learning.md` — full polyglot + language science research

### Data Sources
- Quranic corpus: corpus.quran.com
- Conversational sentences: tatoeba.org (CC BY 2.0)
- Madinah Arabic curriculum: widely available open educational resource
- MSA frequency: "A Frequency Dictionary of Arabic" — Buckwalter & Parkinson (Routledge)

### Internal Codebase
- `src/content/adhkar-data.ts` — content file pattern to mirror
- `src/components/QuranCompletionModal.tsx` — milestone celebration modal pattern
- `src/lib/db.ts` — Dexie schema (currently v8; Arabic = v9)
- `src/components/ArabicText.tsx` — existing Arabic text component
- `src/components/Layout.tsx` — nav items array
