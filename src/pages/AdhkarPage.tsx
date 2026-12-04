import { useState, useEffect, useMemo } from 'react'
import { ArabicText } from '@/components/ArabicText'
import { DhikrCard } from '@/components/DhikrCard'
import { TasbihCounter } from '@/components/TasbihCounter'
import { ADHKAR_CATEGORY_ICONS } from '@/components/AdhkarCategoryIcons'
import { useAdhkarSession } from '@/hooks/useAdhkarSession'
import { useAuth } from '@/hooks/useAuth'
import { CATEGORIES, THEMES, getAdhkarByCategory, getAdhkarByTheme } from '@/content/adhkar-data'
import { currentTimeCategory } from '@/lib/adhkar-time'
import type { AdhkarCategory, AdhkarTheme } from '@/types'

export function AdhkarPage() {
  const { user } = useAuth()
  const [activeCategory, setActiveCategory] = useState<AdhkarCategory | null>(null)
  const [activeTheme, setActiveTheme] = useState<AdhkarTheme | null>(null)

  if (activeCategory) {
    return (
      <CategoryView
        category={activeCategory}
        userId={user?.id}
        onBack={() => setActiveCategory(null)}
      />
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-[1.625rem] font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Zikr</h1>
      <p className="text-muted-foreground text-sm">Daily remembrance from Hisn al-Muslim</p>

      {/* Theme browse — read-only filter across categories, tracking stays by occasion below */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTheme(activeTheme === t.id ? null : t.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
              activeTheme === t.id ? 'text-white border-transparent' : 'text-muted-foreground border-border'
            }`}
            style={activeTheme === t.id ? { backgroundColor: 'var(--color-pillar-zikr)' } : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTheme ? (
        <ThemeBrowseView theme={activeTheme} />
      ) : (
        <>
          <FeaturedTasbih userId={user?.id} onOpenCategory={setActiveCategory} />

          <div className="space-y-2">
            {CATEGORIES.map((cat) => {
              const Icon = ADHKAR_CATEGORY_ICONS[cat.id]
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full rounded-2xl p-3.5 flex items-center gap-3 text-start shadow-sm hover:shadow-md transition-shadow ${
                    cat.id === 'anxiety' ? 'bg-calm-bg' : 'bg-background-raised'
                  }`}
                >
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-primary">
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">{cat.label}</p>
                    <ArabicText className="text-sm text-muted-foreground">{cat.labelAr}</ArabicText>
                  </div>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4 text-muted-foreground shrink-0">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function FeaturedTasbih({ userId, onOpenCategory }: { userId?: string; onOpenCategory: (c: AdhkarCategory) => void }) {
  const category = useMemo(currentTimeCategory, [])
  const cat = CATEGORIES.find((c) => c.id === category)!
  const adhkar = getAdhkarByCategory(category)
  const { counts, increment } = useAdhkarSession(category, userId)

  const featured = adhkar.find((d) => (counts[d.id] ?? 0) < d.repetitions) ?? adhkar[0]
  if (!featured) return null

  return (
    <div className="w-full rounded-[1.5rem] bg-background-raised p-5 text-center space-y-1 shadow-md">
      <button
        onClick={() => onOpenCategory(category)}
        className="w-full text-center space-y-1"
      >
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          {cat.label} · tap to open
        </p>
        <ArabicText className="text-2xl block py-1">{featured.arabic}</ArabicText>
        <p className="text-xs text-muted-foreground mb-3">{featured.translation}</p>
      </button>
      <div className="flex justify-center">
        <TasbihCounter
          count={counts[featured.id] ?? 0}
          target={featured.repetitions}
          onTap={() => increment(featured.id)}
        />
      </div>
    </div>
  )
}

function ThemeBrowseView({ theme }: { theme: AdhkarTheme }) {
  const items = getAdhkarByTheme(theme)
  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">Nothing tagged for this theme yet.</p>
      )}
      {items.map((dhikr) => {
        const cat = CATEGORIES.find((c) => c.id === dhikr.category)
        return (
          <div key={dhikr.id} className="rounded-2xl bg-background-raised p-4 space-y-2 shadow-sm">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
              {cat?.label}
            </p>
            <ArabicText className="text-xl">{dhikr.arabic}</ArabicText>
            <p className="text-sm text-foreground">{dhikr.translation}</p>
            <p className="text-xs text-muted-foreground italic">{dhikr.virtue}</p>
          </div>
        )
      })}
    </div>
  )
}

function CategoryView({ category, userId, onBack }: { category: AdhkarCategory; userId?: string; onBack: () => void }) {
  const cat = CATEGORIES.find((c) => c.id === category)!
  const adhkar = getAdhkarByCategory(category)
  const { counts, completed, increment, markComplete } = useAdhkarSession(category, userId)
  const isAnxiety = category === 'anxiety'

  const totalDone = adhkar.filter((d) => (counts[d.id] ?? 0) >= d.repetitions).length

  // Auto-complete when all dhikr repetitions are reached
  useEffect(() => {
    if (totalDone === adhkar.length && adhkar.length > 0 && !completed) {
      markComplete()
    }
  }, [totalDone, adhkar.length, completed, markComplete])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 -ms-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Back to categories"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>{cat.label}</h1>
          <ArabicText className="text-sm text-muted-foreground">{cat.labelAr}</ArabicText>
        </div>
        <div className="text-sm text-muted-foreground">
          {totalDone}/{adhkar.length}
        </div>
      </div>

      {/* Anxiety note */}
      {isAnxiety && (
        <p className="text-sm text-calm-text italic px-1">
          Take your time. Allah is with the patient.
        </p>
      )}

      {/* Dhikr cards */}
      <div className="space-y-4">
        {adhkar.map((dhikr) => (
          <DhikrCard
            key={dhikr.id}
            dhikr={dhikr}
            count={counts[dhikr.id] ?? 0}
            onIncrement={() => increment(dhikr.id)}
            isAnxiety={isAnxiety}
          />
        ))}
      </div>
    </div>
  )
}
