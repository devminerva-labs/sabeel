# feat: Source quiz questions from authoritative Islamic databases

## Problem

The quiz has dangerously thin question banks — several categories **cannot even fill a 30-question game**:

| Category | Questions | Status |
|---|---|---|
| General Knowledge | 150 | ✅ OK for now |
| Prophet Stories | **0** | 🔴 Empty — crashes silently |
| Qur'an | **25** | 🔴 Under 30 — can't fill a quiz |
| Sunnah & Hadith | **25** | 🔴 Under 30 — can't fill a quiz |
| Aqeedah & Fiqh | 50 | 🟡 Thin, repetitive quickly |

**Constraint:** Questions must come from authoritative, validated sources — not AI-generated content.

---

## Sources (Researched & Validated)

### Source A — IslamicQuizAPI (rn0x/IslamicQuizAPI)
**GitHub:** https://github.com/rn0x/IslamicQuizAPI
**5,820 questions** across Tafseer, Aqeedah, Hadith, Fiqh, History, Arabic Language
**Sourced from:** Dorar.net (Al-Durrar Al-Sunniyyah) — the most authoritative Sunni reference in Arabic, comparable to Sunnah.com for English
**Each question includes a citation URL** back to the Dorar.net source
**Format:** JSON / SQLite / CSV — downloadable directly, no API key needed
**Language:** Arabic → needs English adaptation

```json
{
  "id": 1,
  "q": "من أسْماءِ سورةِ الفاتحةِ:",
  "link": "https://dorar.net/tafseer/1#tt1",
  "answers": [
    { "answer": "فاتحةُ الكِتابِ", "t": 1 },
    { "answer": "أمُّ السوَرِ", "t": 0 }
  ],
  "category": "التفسير",
  "topic": "الفاتحة"
}
```

### Source B — quran-quiz (npm package)
**npm:** `npm install quran-quiz`
**GitHub:** https://github.com/zakiego/quran-quiz
**What it does:** Programmatically generates Quran questions from the actual Quran corpus (not AI)
**Question types:** Identify surah by verse, identify juz by verse — guaranteed correct because derived from the text itself
**Language:** Arabic (question content is the Quran itself)

### Source C — fawazahmed0/hadith-api
**GitHub:** https://github.com/fawazahmed0/hadith-api
**CDN:** `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/`
**License:** The Unlicense — public domain, no restrictions
**Collections:** Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasai, Ibn Majah, Malik, and more
**No auth, no rate limits** — static JSON served via jsDelivr
**Use:** Source material to write hadith-based questions (not auto-generate)

### Source D — Al Quran Cloud API
**URL:** https://alquran.cloud/api
**What it provides:** 6,236 verses, 114 surahs, 30 juz with full metadata, English translations
**No auth, no rate limits**
**Use:** Generate factual Quran questions (surah lengths, revelation type, names, etc.)

---

## Implementation Plan

### Phase 1 — Download & inspect IslamicQuizAPI data

```bash
# Download the full question set as JSON
curl -L https://raw.githubusercontent.com/rn0x/IslamicQuizAPI/main/data/questions.json \
  -o scripts/sources/islamic-quiz-api.json

# OR clone the repo to get SQLite + JSON + CSV
git clone https://github.com/rn0x/IslamicQuizAPI scripts/sources/islamic-quiz-api-repo
```

**File:** `scripts/sources/islamic-quiz-api.json`

Inspect the data:
- Category breakdown (how many per Aqeedah, Fiqh, Hadith, Tafseer)
- Question quality and difficulty
- Whether English translation/adaptation is feasible

### Phase 2 — Build an import script

**File:** `scripts/import-islamic-quiz-api.ts`

This script:
1. Reads `scripts/sources/islamic-quiz-api.json`
2. Filters to the categories we need (Aqeedah, Fiqh, Hadith, Tafseer)
3. For each question: passes it through Claude API with a strict **translation-only** prompt (not generation — translate the existing Arabic question faithfully, do not invent new content)
4. Maps the output to `QuizQuestion` format
5. Writes to the appropriate category file

**Translation prompt (strict):**
```
Translate this Islamic quiz question from Arabic to English exactly.
Do not change the meaning, do not add information, do not modify the answers.
Translate faithfully. If a proper noun has a standard English transliteration, use it.

Question: {q}
Answers: {answers}

Return JSON in exactly this format:
{
  "question": "...",
  "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
  "correct": "A"
}
```

**Why this is different from generation:** We are translating existing, human-authored, scholar-sourced questions — not generating new ones. The source content is authoritative; translation is just language conversion.

### Phase 3 — Add `quran-quiz` npm package for Quran category

```bash
npm install quran-quiz
```

**File:** `scripts/build-quran-questions.ts`

Use the `quran-quiz` library to generate questions of type:
- "Which surah contains this verse?"
- "Which juz does this verse belong to?"

These questions are **mathematically correct** — derived from the actual Quran structure, not authored or generated.

Supplement with metadata questions sourced from Al Quran Cloud API:
- Which surah has the most verses?
- Which surah was the first to be revealed?
- Is Surah X Makki or Madani?

**Output:** `src/content/quiz/quran-data.ts`

### Phase 4 — Build sunnah questions from hadith-api

**File:** `scripts/build-sunnah-questions.ts`

1. Fetch well-known hadith (Hadith 1 of Bukhari, 40 Nawawi, etc.) from `fawazahmed0/hadith-api`
2. For each hadith, **manually craft** quiz questions about its topic/narrator/meaning
3. This is human-authored questions with authenticated sources — not generation

Start with the 40 Nawawi hadith as a well-known, bounded set.

**Output:** `src/content/quiz/sunnah-data.ts`

---

## File Structure

```
scripts/
  sources/
    islamic-quiz-api.json          ← Downloaded from rn0x/IslamicQuizAPI
  import-islamic-quiz-api.ts       ← Phase 2: translate Arabic → English
  build-quran-questions.ts         ← Phase 3: quran-quiz npm + API metadata
  build-sunnah-questions.ts        ← Phase 4: hadith-api sourced questions

src/content/quiz/
  prophet-stories-data.ts          ← Currently empty — fill from IslamicQuizAPI Tafseer/Prophets
  quran-data.ts                    ← Rebuild from quran-quiz + Al Quran Cloud API
  sunnah-data.ts                   ← Rebuild from fawazahmed0/hadith-api
  history-data.ts                  ← Supplement from IslamicQuizAPI Aqeedah + Fiqh
```

---

## Acceptance Criteria

- [ ] All categories have ≥ 100 questions (well above the 30-question quiz minimum)
- [ ] Every question traces back to a named authoritative source (Dorar.net, Quran corpus, or named hadith collection)
- [ ] `npx tsc --noEmit` passes after each category is rebuilt
- [ ] A spot check of 20 random questions per category shows no factual errors
- [ ] No AI-authored content — only translation of existing scholar-authored questions or programmatic derivation from primary texts (Quran, hadith)

---

## Dependencies

```bash
npm install quran-quiz          # Quran question generator from corpus
# fawazahmed0/hadith-api — no install needed, CDN fetch
# Al Quran Cloud API — no install needed, open REST API
# IslamicQuizAPI — download JSON, no install needed
```

---

## Additional sources (researched 2026-12-05, per Faisal: "there should be other sources")

No ready-made, clearly-licensed English MCQ trivia bank turned up beyond IslamicQuizAPI — most
other hits are raw-text corpora you'd still need to convert into questions, same as the
`quran-quiz`/hadith-api approach already planned above. Worth knowing about for Phase 2-4:

- **malekverse/quran-dataset** — https://github.com/malekverse/quran-dataset — Quran as JSON/CSV,
  all 6,236 ayahs across 114 surahs. An alternative/supplement to the `quran-quiz` npm package +
  Al Quran Cloud API already planned for Phase 3, if either turns out to be unmaintained.
- **CheeseWithSauce/HadithsJSONFormat** — free hadith data sourced from sunnah.com, organized
  bookwise. A second hadith source alongside `fawazahmed0/hadith-api` (Phase 4) — useful if that
  CDN mirror goes stale, or to cross-check narrations before writing a question.
- **Sunnah.com's own API** — the official source the above mirrors come from. More authoritative
  than a third-party mirror, but check current registration/rate-limit terms before depending on
  it.
- **Deenify API** — https://github.com/deenify/api — open-source backend aggregating Quran,
  Hadith, Duas, prayer times and guides behind one interface. Could simplify Phase 3-4 if it
  covers what's needed, instead of juggling three separate upstream sources.
- **HAQA & QUQA** (University of Leeds research corpora, repo linked from their paper) — the most
  rigorous option found: dedicated Hadith and Quran question-answer corpora built by researchers,
  not scraped. Arabic-only and aimed at NLP research rather than trivia, so using them means
  translating and reformatting into MCQ form (same "translate, don't invent" discipline as the
  IslamicQuizAPI approach above) — a heavier lift, but the strongest authority/rigor of anything
  found for the Sunnah & Hadith and Aqeedah & Fiqh categories specifically.

None of these licenses were verified — confirm before vendoring, same caveat as the sources above.

## References

- IslamicQuizAPI: https://github.com/rn0x/IslamicQuizAPI
- Dorar.net (question source): https://dorar.net
- quran-quiz npm: https://github.com/zakiego/quran-quiz
- Hadith API (public domain): https://github.com/fawazahmed0/hadith-api
- Al Quran Cloud API: https://alquran.cloud/api
- Quiz types: `src/types/musabaqah.ts`
- Question selector: `src/content/quiz/index.ts:18`
- Existing question counts: general=150, quran=25, sunnah=25, history=50, prophets=0
