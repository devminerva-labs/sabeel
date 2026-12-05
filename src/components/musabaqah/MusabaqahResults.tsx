// src/components/musabaqah/MusabaqahResults.tsx
import type { PlayerScore, QuizCategory, QuizWinner } from '@/types/musabaqah'
import { useShareCard } from '@/hooks/useShareCard'

const CATEGORY_LABELS: Record<QuizCategory, string> = {
  general: 'General Knowledge',
  prophets: 'Prophet Stories',
  quran: "Qur'an",
  sunnah: 'Sunnah & Hadith',
  history: 'Aqeedah & Fiqh',
  names: 'Names of Allah',
}

interface Props {
  scores: PlayerScore[]
  category?: QuizCategory
  totalQuestions?: number
  onDismiss: () => void
}

function ShareIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  )
}

export function MusabaqahResults({ scores, category, totalQuestions = 30, onDismiss }: Props) {
  const { share: shareCard, portal: sharePortal } = useShareCard()
  const ranked = [...scores].sort((a, b) => b.score - a.score)
  const topScore = ranked[0]?.score ?? 0
  const topPlayers = ranked.filter(s => s.score === topScore)
  const isDraw = topPlayers.length > 1
  const iWon = topPlayers.some(s => s.isMe)
  const winnerNickname = isDraw ? null : (topPlayers[0]?.nickname ?? null)

  const winner: QuizWinner = iWon ? (isDraw ? 'draw' : 'me') : 'other'

  const winnerLine =
    winner === 'me'    ? 'You won!' :
    winner === 'other' ? `${winnerNickname} wins!` :
    scores.length === 1 ? 'Quiz complete!' :
    "It's a tie — Mashallah!"

  const myScore = ranked.find(s => s.isMe)
  const myRank = ranked.findIndex(s => s.isMe) + 1

  async function handleShareResult() {
    if (!myScore) return
    await shareCard(
      {
        kind: 'quiz-result',
        rank: myRank,
        totalPlayers: scores.length,
        score: myScore.score,
        total: totalQuestions,
        category: category ? CATEGORY_LABELS[category] : 'Musabaqah',
      },
      { filename: 'sabeel-musabaqah-result.png', title: 'My Musabaqah result', text: `I scored ${myScore.score}/${totalQuestions} in Musabaqah on Sabeel!` },
    )
  }

  // 1 player: centered card; 2-4 players: 2-column grid (3 wraps naturally)
  const gridClass = scores.length === 1 ? 'flex justify-center' : 'grid grid-cols-2 gap-3'

  const rankEmoji = (i: number) => i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'

  return (
    <div className="space-y-6 text-center py-4">
      {/* Title */}
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">مُسَابَقَة</p>
        <h1 className="text-2xl font-bold text-foreground">Quiz Complete</h1>
      </div>

      {/* Winner banner */}
      <div className={`rounded-xl px-6 py-4 ${
        winner === 'me'
          ? 'bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800'
          : winner === 'other'
          ? 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800'
          : 'bg-primary/5 border border-primary/20'
      }`}>
        <p className={`text-xl font-bold ${
          winner === 'me'
            ? 'text-green-700 dark:text-green-400'
            : winner === 'other'
            ? 'text-amber-700 dark:text-amber-400'
            : 'text-primary'
        }`}>
          {winner === 'me' && '🏆 '}
          {winnerLine}
        </p>
      </div>

      {/* Score cards — ranked loop */}
      <div className={gridClass}>
        {ranked.map((s, i) => (
          <div
            key={s.userId}
            className={`rounded-xl border p-4 space-y-1 ${
              !isDraw && s.userId === topPlayers[0]?.userId
                ? winner === 'me'
                  ? 'border-green-300 dark:border-green-700'
                  : 'border-amber-300 dark:border-amber-700'
                : s.isMe
                ? 'border-primary'
                : 'border-border'
            }`}
          >
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {rankEmoji(i)} {s.isMe ? 'You' : s.nickname}
            </p>
            <p className="text-3xl font-bold text-foreground">
              {s.score}
              <span className="text-base font-normal text-muted-foreground">/{totalQuestions}</span>
            </p>
            {!s.isMe && (
              <p className="text-xs text-muted-foreground truncate">{s.nickname}</p>
            )}
          </div>
        ))}
      </div>

      {/* Accuracy */}
      {myScore && (
        <p className="text-sm text-muted-foreground">
          Your accuracy: <span className="font-semibold text-foreground">{Math.round((myScore.score / totalQuestions) * 100)}%</span>
        </p>
      )}

      {/* Share + dismiss */}
      <div className="flex gap-2">
        {myScore && (
          <button
            onClick={handleShareResult}
            aria-label="Share your result"
            className="shrink-0 w-12 h-12 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ShareIcon className="h-5 w-5" />
          </button>
        )}
        <button
          onClick={onDismiss}
          className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-opacity"
        >
          Back to Home
        </button>
      </div>
      {sharePortal}
    </div>
  )
}
