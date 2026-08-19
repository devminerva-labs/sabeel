# feat: Generate Quiz Questions from Prophet Story Transcripts

## Overview

We have 28 rich Mufti Menk lecture transcripts in `stories-of-the-prophets-menk/` covering every major prophet. Instead of hand-writing questions, we can use the Claude API to read each transcript and generate factually grounded `QuizQuestion` entries in the exact format our quiz already uses.

Current state: 150 hand-written questions in `src/content/quiz/prophet-stories-data.ts`
After this: 300–400 questions, all sourced from the actual transcripts

---

## What We Build

A single Node.js script: `scripts/generate-quiz-questions.ts`

Run once (or any time new transcripts are added):

```bash
npx tsx scripts/generate-quiz-questions.ts
```

It will:
1. Read every `.md` file in `stories-of-the-prophets-menk/`
2. Send each transcript to Claude API with a prompt to generate 10 questions
3. Collect all output in the `QuizQuestion[]` format
4. Write the result to `src/content/quiz/prophet-stories-data.ts`

---

## Implementation

### `scripts/generate-quiz-questions.ts`

```typescript
import Anthropic from '@anthropic-ai/sdk'
import fs from 'fs'
import path from 'path'

const client = new Anthropic() // reads ANTHROPIC_API_KEY from env

const TRANSCRIPTS_DIR = path.resolve('stories-of-the-prophets-menk')
const OUTPUT_FILE = path.resolve('src/content/quiz/prophet-stories-data.ts')

const SYSTEM_PROMPT = `You are an Islamic education expert generating quiz questions from Mufti Ismail Menk lectures.

Generate exactly 10 multiple-choice questions from the transcript provided.

Rules:
- Questions must be answerable from the transcript content only — no outside knowledge required
- Avoid trivial questions (not "what is the name of this episode")
- Focus on: events, lessons, Quranic references, names, places, outcomes
- Options A/B/C/D must all be plausible — no obviously wrong answers
- Correct answer should not always be the same letter
- Include a short explanation (1-2 sentences) citing the lesson from the transcript

Return ONLY a JSON array, no markdown, no explanation:
[
  {
    "id": "ps-gen-{episode}-{n}",
    "category": "prophets",
    "question": "...",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "correct": "A",
    "explanation": "..."
  }
]`

async function generateForTranscript(filePath: string, episode: number): Promise<object[]> {
  const content = fs.readFileSync(filePath, 'utf-8')

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    messages: [
      { role: 'user', content: `Episode ${episode} transcript:\n\n${content}` }
    ],
    system: SYSTEM_PROMPT,
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  return JSON.parse(text)
}

async function main() {
  const files = fs.readdirSync(TRANSCRIPTS_DIR)
    .filter(f => f.endsWith('.md'))
    .sort()

  const allQuestions: object[] = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const filePath = path.join(TRANSCRIPTS_DIR, file)
    console.log(`Processing ${i + 1}/${files.length}: ${file}`)

    try {
      const questions = await generateForTranscript(filePath, i + 1)
      allQuestions.push(...questions)
      console.log(`  → ${questions.length} questions generated`)
    } catch (err) {
      console.error(`  ✗ Failed: ${err}`)
    }

    // Small delay to avoid rate limits
    if (i < files.length - 1) await new Promise(r => setTimeout(r, 500))
  }

  const output = `import type { QuizQuestion } from '@/types/musabaqah'

// Auto-generated from stories-of-the-prophets-menk transcripts
// Run: npx tsx scripts/generate-quiz-questions.ts to regenerate

export const PROPHET_STORIES_QUESTIONS: QuizQuestion[] = ${JSON.stringify(allQuestions, null, 2)}
`

  fs.writeFileSync(OUTPUT_FILE, output)
  console.log(`\nDone. ${allQuestions.length} questions written to ${OUTPUT_FILE}`)
}

main()
```

---

## Acceptance Criteria

- [ ] Script runs with `npx tsx scripts/generate-quiz-questions.ts`
- [ ] Reads all 28 transcript files from `stories-of-the-prophets-menk/`
- [ ] Generates 10 questions per transcript (~280 total)
- [ ] Output matches `QuizQuestion` interface exactly (TypeScript compiles clean)
- [ ] Questions are factually grounded in the transcripts, not generic
- [ ] IDs follow pattern `ps-gen-{episode}-{n}` to avoid collision with existing hand-written `ps-001` etc.
- [ ] Existing hand-written questions can be merged or replaced

---

## Dependencies

- `@anthropic-ai/sdk` — already in project (or add it)
- `tsx` — for running TypeScript scripts directly
- `ANTHROPIC_API_KEY` env variable set locally

```bash
npm install @anthropic-ai/sdk tsx
```

---

## Notes

- Script is a **one-time generator** — output is committed to the repo as static TypeScript
- Re-run any time transcripts are updated or new ones are added
- The `claude-opus-4-6` model is used for best question quality; costs ~$0.10–0.20 total for all 28 files
- Question IDs use `ps-gen-` prefix so they don't conflict with existing hand-written `ps-001` through `ps-150`

---

## References

- Transcripts: `stories-of-the-prophets-menk/` (28 files, ~4,800 lines)
- Existing questions: `src/content/quiz/prophet-stories-data.ts`
- Quiz types: `src/types/musabaqah.ts`
- Anthropic SDK: `@anthropic-ai/sdk`
