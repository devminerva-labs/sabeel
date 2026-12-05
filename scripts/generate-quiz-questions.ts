/**
 * generate-quiz-questions.ts
 *
 * Reads every transcript in stories-of-the-prophets-menk/ and uses
 * the Claude API to generate 10 quiz questions per transcript.
 *
 * Run: npx tsx scripts/generate-quiz-questions.ts
 * Requires: ANTHROPIC_API_KEY env variable
 */

import Anthropic from '@anthropic-ai/sdk'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const TRANSCRIPTS_DIR = path.join(ROOT, 'stories-of-the-prophets-menk')
const OUTPUT_FILE = path.join(ROOT, 'src/content/quiz/prophet-stories-data.ts')

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an Islamic education expert generating quiz questions from Mufti Ismail Menk lectures on the Stories of the Prophets.

Generate exactly 10 multiple-choice questions from the transcript provided.

Rules:
- Questions MUST be answerable from the transcript content — no outside knowledge required
- Focus on: specific events, key lessons, names, places, Quranic references, outcomes, and moral lessons mentioned
- All 4 options (A/B/C/D) must be plausible — avoid obviously wrong distractors
- Vary which letter is the correct answer across questions
- Keep questions clear and appropriate for a Muslim audience of all ages
- Include a concise explanation (1–2 sentences) connecting the answer to the lesson in the lecture
- Do NOT generate questions about the speaker himself or the format of the lecture

Return ONLY a valid JSON array with no markdown fences, no extra text:
[
  {
    "id": "PLACEHOLDER",
    "category": "prophets",
    "question": "...",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "correct": "B",
    "explanation": "..."
  }
]`

interface RawQuestion {
  id: string
  category: string
  question: string
  options: { A: string; B: string; C: string; D: string }
  correct: 'A' | 'B' | 'C' | 'D'
  explanation: string
}

async function generateForTranscript(
  filePath: string,
  episodeKey: string,
): Promise<RawQuestion[]> {
  const content = fs.readFileSync(filePath, 'utf-8')

  // Truncate very long transcripts to stay within token limits
  const truncated = content.length > 12000 ? content.slice(0, 12000) + '\n\n[transcript truncated]' : content

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: `Transcript:\n\n${truncated}` },
    ],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text.trim() : '[]'

  let questions: RawQuestion[]
  try {
    questions = JSON.parse(text)
  } catch {
    // Try to extract JSON array if model added surrounding text
    const match = text.match(/\[[\s\S]*\]/)
    if (!match) throw new Error('Could not parse JSON from response')
    questions = JSON.parse(match[0])
  }

  // Assign proper IDs
  return questions.map((q, i) => ({
    ...q,
    id: `ps-${episodeKey}-${String(i + 1).padStart(2, '0')}`,
    category: 'prophets' as const,
  }))
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Error: ANTHROPIC_API_KEY environment variable not set')
    process.exit(1)
  }

  const files = fs
    .readdirSync(TRANSCRIPTS_DIR)
    .filter(f => f.endsWith('.md'))
    .sort()

  console.log(`Found ${files.length} transcripts. Generating questions...\n`)

  const allQuestions: RawQuestion[] = []
  const failed: string[] = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const filePath = path.join(TRANSCRIPTS_DIR, file)
    // Extract episode key from filename, e.g. "02-creation-of-aadam" → "ep02"
    const episodeKey = `ep${file.slice(0, 2)}`

    process.stdout.write(`[${i + 1}/${files.length}] ${file} ... `)

    try {
      const questions = await generateForTranscript(filePath, episodeKey)
      allQuestions.push(...questions)
      console.log(`✓ ${questions.length} questions`)
    } catch (err) {
      console.log(`✗ FAILED: ${err}`)
      failed.push(file)
    }

    // Respect rate limits
    if (i < files.length - 1) {
      await new Promise(r => setTimeout(r, 800))
    }
  }

  console.log(`\n${allQuestions.length} questions generated total`)
  if (failed.length) {
    console.warn(`Failed files (${failed.length}): ${failed.join(', ')}`)
  }

  const output = `import type { QuizQuestion } from '@/types/musabaqah'

// Auto-generated from stories-of-the-prophets-menk/ transcripts (Mufti Ismail Menk)
// Regenerate: npx tsx scripts/generate-quiz-questions.ts

export const PROPHET_STORIES_QUESTIONS: QuizQuestion[] = ${JSON.stringify(allQuestions, null, 2)}
`

  fs.writeFileSync(OUTPUT_FILE, output)
  console.log(`\nWritten to ${OUTPUT_FILE}`)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
