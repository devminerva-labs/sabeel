// A shareable "poster" image — rendered offscreen, captured to a PNG via
// html-to-image, and sent through the Web Share API (see useShareCard.tsx).
// Deliberately hardcoded brand colors rather than var(--color-*) tokens:
// this card is exported as a static image and must always render the same
// deep-green/gold brand look, independent of the viewer's light/Laylah
// theme (unlike every in-app card, which does follow the theme).
const BRAND = {
  bg: '#1a472a',
  gold: '#d4a017',
  cream: '#f0fdf4',
}

export type ShareCardVariant =
  | { kind: 'quran-streak'; streakDays: number; juz: number; juzName?: string }
  | { kind: 'verse'; reference: string; arabic: string; translation: string }
  | { kind: 'quiz-result'; rank: number; totalPlayers: number; score: number; total: number; category: string }
  | { kind: 'salah-streak'; streakDays: number }
  | { kind: 'voluntary-streak'; weeklyCount: number }

function CardChrome({ topRight, children, footer }: { topRight?: React.ReactNode; children: React.ReactNode; footer: string }) {
  return (
    <div
      style={{
        position: 'relative',
        width: 400,
        height: 400,
        background: BRAND.bg,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 28,
        fontFamily: "'Inter', system-ui, sans-serif",
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          position: 'absolute', top: '-30%', right: '-20%', width: '75%', height: '75%',
          background: `radial-gradient(circle, ${BRAND.gold}, transparent 65%)`, opacity: 0.3, pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 6, border: `1.5px solid ${BRAND.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 24 24" width={11} height={11} fill="none" stroke={BRAND.gold} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z" />
            </svg>
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', color: BRAND.cream, opacity: 0.85 }}>SABEEL</span>
        </div>
        {topRight}
      </div>

      <div style={{ position: 'relative', textAlign: 'center' }}>{children}</div>

      <div style={{ position: 'relative' }}>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.15)', marginBottom: 10 }} />
        <p style={{ fontSize: 11, color: BRAND.cream, opacity: 0.6, textAlign: 'center', fontWeight: 600, letterSpacing: '0.03em', margin: 0 }}>{footer}</p>
      </div>
    </div>
  )
}

function Badge({ label }: { label: string }) {
  return (
    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.03em', color: BRAND.gold, border: `1px solid ${BRAND.gold}`, borderRadius: 999, padding: '4px 10px', opacity: 0.9 }}>
      {label}
    </span>
  )
}

function TrophyBadge() {
  return (
    <div style={{ width: 40, height: 40, margin: '0 auto 10px', borderRadius: '50%', border: `1.5px solid ${BRAND.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={BRAND.gold} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z" />
        <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
      </svg>
    </div>
  )
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0] || 'th')
}

export function ShareCard({ variant }: { variant: ShareCardVariant }) {
  if (variant.kind === 'quran-streak') {
    return (
      <CardChrome footer={`${variant.juz} OF 30 JUZ · SABEEL`}>
        <p style={{ fontFamily: "'Amiri Quran', serif", fontSize: 22, color: BRAND.gold, marginBottom: 10, opacity: 0.9 }}>الحمد لله</p>
        <p style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 64, fontWeight: 600, color: BRAND.cream, lineHeight: 1, letterSpacing: '-0.02em', margin: 0 }}>
          Juz <span style={{ color: BRAND.gold }}>{variant.juz}</span>
        </p>
        <p style={{ fontSize: 14, color: BRAND.cream, opacity: 0.75, marginTop: 10, fontWeight: 500 }}>
          {variant.streakDays > 0
            ? `${variant.streakDays}-day reading streak${variant.juzName ? ` · ${variant.juzName}` : ''}`
            : variant.juzName ?? 'Reading the Quran'}
        </p>
        <div style={{ height: 5, borderRadius: 999, background: 'rgba(255,255,255,0.15)', overflow: 'hidden', marginTop: 16, width: '100%' }}>
          <div style={{ height: '100%', width: `${Math.min(100, Math.round((variant.juz / 30) * 100))}%`, borderRadius: 999, background: BRAND.gold }} />
        </div>
      </CardChrome>
    )
  }

  if (variant.kind === 'verse') {
    return (
      <CardChrome topRight={<Badge label={variant.reference} />} footer="READ ON SABEEL">
        <p lang="ar" dir="rtl" style={{ fontFamily: "'Amiri Quran', serif", fontSize: 26, color: BRAND.cream, lineHeight: 1.9, marginBottom: 18 }}>
          {variant.arabic}
        </p>
        <p style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 17, fontStyle: 'italic', color: BRAND.cream, opacity: 0.85, lineHeight: 1.5, margin: 0 }}>
          "{variant.translation}"
        </p>
      </CardChrome>
    )
  }

  if (variant.kind === 'quiz-result') {
    return (
      <CardChrome topRight={<Badge label={`MUSABAQAH · ${variant.category.toUpperCase()}`} />} footer="PLAY MUSABAQAH ON SABEEL">
        <TrophyBadge />
        <p style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 64, fontWeight: 600, color: BRAND.cream, lineHeight: 1, letterSpacing: '-0.02em', margin: 0 }}>
          <span style={{ color: BRAND.gold }}>{ordinal(variant.rank)}</span> Place
        </p>
        <p style={{ fontSize: 14, color: BRAND.cream, opacity: 0.75, marginTop: 12, fontWeight: 500 }}>
          {variant.score}/{variant.total} correct · of {variant.totalPlayers} player{variant.totalPlayers === 1 ? '' : 's'}
        </p>
      </CardChrome>
    )
  }

  if (variant.kind === 'salah-streak') {
    const PRAYERS = ['FAJR', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA']
    return (
      <CardChrome footer="TRACK YOUR SALAH ON SABEEL">
        <p style={{ fontFamily: "'Amiri Quran', serif", fontSize: 20, color: BRAND.gold, marginBottom: 10, opacity: 0.9 }}>الحمد لله</p>
        <p style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 64, fontWeight: 600, color: BRAND.cream, lineHeight: 1, letterSpacing: '-0.02em', margin: 0 }}>
          <span style={{ color: BRAND.gold }}>{variant.streakDays}</span>-day
        </p>
        <p style={{ fontSize: 14, color: BRAND.cream, opacity: 0.75, marginTop: 10, fontWeight: 500 }}>
          Salah streak · all 5 daily prayers
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 22 }}>
          {PRAYERS.map((p) => (
            <span key={p} style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.02em', color: BRAND.cream, opacity: 0.5 }}>{p}</span>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 6 }}>
          {PRAYERS.map((p) => (
            <span key={p} style={{ width: 7, height: 7, borderRadius: '50%', background: BRAND.gold, display: 'inline-block' }} />
          ))}
        </div>
      </CardChrome>
    )
  }

  // voluntary-streak
  return (
    <CardChrome footer="TRACK YOUR SUNNAH ON SABEEL">
      <p style={{ fontFamily: "'Amiri Quran', serif", fontSize: 20, color: BRAND.gold, marginBottom: 10, opacity: 0.9 }}>سُنَّة</p>
      <p style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 64, fontWeight: 600, color: BRAND.cream, lineHeight: 1, letterSpacing: '-0.02em', margin: 0 }}>
        <span style={{ color: BRAND.gold }}>{variant.weeklyCount}</span> Sunnah
      </p>
      <p style={{ fontSize: 14, color: BRAND.cream, opacity: 0.75, marginTop: 10, fontWeight: 500 }}>
        voluntary prayers this week
      </p>
    </CardChrome>
  )
}
