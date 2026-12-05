import { useCallback, useState } from 'react'

interface TasbihCounterProps {
  count: number
  target: number
  onTap: () => void
  isAnxiety?: boolean
}

export function TasbihCounter({ count, target, onTap, isAnxiety = false }: TasbihCounterProps) {
  const isComplete = count >= target
  const progress = Math.min(count / target, 1)
  const circumference = 2 * Math.PI * 54 // radius = 54

  // Visual pulse is the universal feedback mechanism — haptics (Vibration
  // API) only work on Android/Chromium, never iOS Safari. Re-keying the
  // pulse element on every tap replays its CSS animation reliably.
  const [pulse, setPulse] = useState<{ key: number; milestone: boolean } | null>(null)

  const handleTap = useCallback(() => {
    const willComplete = count + 1 >= target && !isComplete
    setPulse((prev) => ({ key: (prev?.key ?? 0) + 1, milestone: willComplete }))

    if (navigator.vibrate) {
      navigator.vibrate(willComplete ? [30, 60, 30, 60, 100] : 20)
    }
    onTap()
  }, [onTap, count, target, isComplete])

  return (
    <button
      onClick={handleTap}
      className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-transform active:scale-95 touch-manipulation overflow-hidden ${
        isAnxiety
          ? isComplete
            ? 'bg-calm-accent/20'
            : 'bg-calm-bg'
          : isComplete
            ? 'bg-status-completed/20'
            : 'bg-muted'
      }`}
      aria-label={`Counter: ${count} of ${target}. Tap to increment.`}
    >
      {/* Tap/milestone pulse ring */}
      {pulse && (
        <span
          key={pulse.key}
          className={`absolute inset-2 rounded-full border-2 pointer-events-none ${
            pulse.milestone ? 'border-accent tasbih-milestone-pulse' : 'border-primary tasbih-tap-pulse'
          }`}
        />
      )}

      {/* Progress ring */}
      <svg width="128" height="128" className="absolute inset-0 -rotate-90">
        <circle
          cx="64"
          cy="64"
          r="54"
          fill="none"
          strokeWidth="5"
          stroke="currentColor"
          className="text-border"
        />
        <circle
          cx="64"
          cy="64"
          r="54"
          fill="none"
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          strokeLinecap="round"
          stroke="currentColor"
          className={`transition-[stroke-dashoffset] duration-200 ${
            isAnxiety ? 'text-calm-accent' : 'text-status-completed'
          }`}
        />
      </svg>

      {/* Count display */}
      <div className="text-center z-10">
        <span className="text-2xl font-bold text-foreground">{count}</span>
        {!isAnxiety && (
          <span className="text-sm text-muted-foreground">/{target}</span>
        )}
      </div>
    </button>
  )
}
