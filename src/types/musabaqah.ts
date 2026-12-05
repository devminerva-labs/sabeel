// src/types/musabaqah.ts

export type SessionId = string & { readonly _brand: 'SessionId' }
export const SessionId = (id: string): SessionId => id as SessionId

export type QuizCategory = 'general' | 'prophets' | 'quran' | 'history' | 'sunnah' | 'names'

export type MaxPlayers = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export interface QuizQuestion {
  id: string
  category: QuizCategory
  question: string
  options: { A: string; B: string; C: string; D: string }
  correct: 'A' | 'B' | 'C' | 'D'
  explanation?: string
}

export interface QuizSession {
  id: SessionId
  invite_code: string
  category: QuizCategory
  status: 'lobby' | 'active' | 'finished'
  host_id: string
  question_ids: string[]
  max_players: MaxPlayers
}

export interface QuizMember {
  userId: string
  nickname: string
}

export interface PlayerScore {
  userId: string
  nickname: string
  score: number   // out of the session's question count — not always 30; depends on category bank size
  isMe: boolean
}

export type QuizWinner = 'me' | 'other' | 'draw'

// All broadcast events on channel `musabaqah:{sessionId}`
export type QuizEvent =
  | { event: 'quiz_start'; payload: { startedAt: number; endsAt: number } }
  | { event: 'quiz_end';   payload: { endedAt: number } }
