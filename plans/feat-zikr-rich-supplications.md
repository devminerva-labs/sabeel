# feat: Rich, structured supplications for the Zikr pillar

> Revised after `/plan_review` (kieran-typescript-reviewer, code-simplicity-reviewer, architecture-strategist). Changes from the first draft are called out inline where they matter; see "Review changes" at the bottom for the full list.

## Overview

Restructure Zikr's content model so every dua carries not just Arabic/translation but *why and when* to say it — sourced to a specific hadith, not just a loose "virtue" line. Add Sayyidul Istighfar ("the master of seeking forgiveness," Sahih al-Bukhari 6306) as the flagship example of this richer structure, with its own dedicated reminder copy ("Have you said Sayyidul Istighfar this morning?") layered onto the existing "Morning adhkar" window nudge — timed to the hadith's own AM/PM recitation guidance, not an arbitrary clock time.

This is a content-model and reminder-model deepening, not a new pillar. It builds directly on two things already shipped:

- The `AdhkarTheme` content-layer tagging from `plans/sabeel-four-pillar-redesign.md` Phase 4 (already implemented, all 43 current entries tagged) — this plan follows the exact same pattern (extend the content file, never touch `db.ts` or the Postgres `adhkar_sessions` schema) for the new fields.
- The Phase 0a/v2 reminder system (`src/lib/reminders.ts`, `supabase/functions/send-reminder-push/index.ts`) — this plan makes its zikr branch *dua-aware* within the existing one-nudge-per-window design, reusing a field that already exists and is already granular enough for this (see below).

## Problem Statement / Motivation

Today, `src/content/adhkar-data.ts:3-15` (the `Dhikr` interface) has: `id, category, themes?, order, arabic, transliteration, translation, source: {text, grading}, repetitions, virtue`. In practice:

- `virtue` is one free-text sentence that's asked to do too many jobs at once — it's currently the only place "why/when this matters" lives, mixing reward-for-reciting with occasion-for-reciting with nothing structured a UI or a reminder could key off of.
- There is **no Sayyidul Istighfar entry** in the 43 that exist today (`grep -in "istighfar" src/content/adhkar-data.ts` — zero hits), despite it being one of the most well-known daily duas in the tradition.
- Reminders are category-level only. `computeZikrReminder()` (`src/lib/reminders.ts:56-71`) and its server twin (`supabase/functions/send-reminder-push/index.ts:128-144`) both fire "Morning adhkar — a few minutes of remembrance," gated on the whole category session's `completed` boolean. There's no way today to say "this *one* dua specifically hasn't been done" — which is exactly what "have you said the Sayyidul Istighfar this morning" requires.

## Proposed Solution

### 1. Enrich the `Dhikr` content interface — no Dexie/Postgres migration

Extend `src/content/adhkar-data.ts:3-15` with **two** new fields (not four — see "Review changes"), content-layer only, same precedent as `themes`:

```typescript
// src/content/adhkar-data.ts
export interface Dhikr {
  id: string
  category: AdhkarCategory
  themes?: AdhkarTheme[]
  order: number
  arabic: string
  transliteration: string
  translation: string
  source: { text: string; grading: string }   // unchanged — collection + grading, e.g. "Bukhari 6306" / "Sahih"
  repetitions: number
  virtue: string                               // unchanged — the reward/why, e.g. "the greatest way of seeking forgiveness"

  // NEW — both optional, existing 43 entries need no backfill
  context?: string
  // When/where in one line — deliberately one field, not three: nothing in
  // this feature reads occasion/timing/place separately, they're display-only
  // prose for DhikrCard's expand panel (see Technical Considerations).
  // e.g. "Once after Fajr, in the morning — before speaking to anyone."

  keyDua?: { reminderTitle: string }
  // Opt-in: eligible for its own reminder copy (not just the category-level
  // nudge). An object, not a bare boolean, because the reminder needs a
  // short display name and nothing else on this interface can supply one
  // (`id` is a slug, `virtue` is a full sentence). Small, deliberately
  // curated set — see "Notification fatigue" below.
}
```

`source`/`virtue` already partly cover "hadith citation" and "why" — this isn't a rewrite, it's filling the two gaps the user specifically called out: **when** (`context`) and **individual-dua reminder eligibility** (`keyDua`).

### 2. Sayyidul Istighfar — verified content, two entries sharing one content object

Sourced and verified this session (Sahih al-Bukhari 6306, narrated by Shaddad ibn Aws): the hadith itself gives *two* distinct recitation windows with *two* distinct conditions ("whoever recites it during the **day** with certainty and dies **before evening**... whoever recites it during the **night** with certainty and dies **before morning**..."). That maps naturally onto this app's existing `morning`/`evening` categories as **two entries sharing content, not one entry needing a new multi-category mechanism** — the lowest-risk option, and it reuses 100% of existing per-category session tracking as-is.

The two entries must share a single source-of-truth object for the parts that are identical, so a future correction (typo, translation fix) can't land in one copy and miss the other:

```typescript
const sayyidulIstighfar = {
  themes: ['forgiveness'] as const,
  arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
  transliteration: "Allāhumma anta rabbī, lā ilāha illā anta, khalaqtanī wa ana ʿabduka, wa ana ʿalā ʿahdika wa waʿdika mastaṭaʿtu, aʿūdhu bika min sharri mā ṣanaʿtu, abūʾu laka bi-niʿmatika ʿalayya, wa abūʾu bi-dhanbī, faghfir lī fa-innahu lā yaghfiru-dh-dhunūba illā anta.",
  translation: 'O Allah, You are my Lord, none has the right to be worshipped but You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me, and I acknowledge my sin, so forgive me, for none forgives sins except You.',
  source: { text: 'Bukhari 6306', grading: 'Sahih' },
  repetitions: 1,
  virtue: 'Called "Sayyid al-Istighfar" (the master of seeking forgiveness) by the Prophet ﷺ himself: whoever recites it during the day with certainty of faith and dies that day before evening is among the people of Paradise; whoever recites it at night with certainty and dies before morning is among the people of Paradise.',
}

// then, inside ADHKAR_DATA:
{ id: 'morning-sayyidul-istighfar', category: 'morning', order: 0, ...sayyidulIstighfar,
  context: 'Once after Fajr, in the morning.',
  keyDua: { reminderTitle: 'Have you said Sayyidul Istighfar this morning?' } },
{ id: 'evening-sayyidul-istighfar', category: 'evening', order: 0, ...sayyidulIstighfar,
  context: 'Once after Asr, in the evening.',
  keyDua: { reminderTitle: 'Have you said Sayyidul Istighfar this evening?' } },
```

`order: 0` leads the list in both categories — `getAdhkarByCategory()` (`adhkar-data.ts:567-568`) sorts by `order`, so this is functionally correct, not cosmetic.

### 3. Per-dua reminder — dua-aware, still one nudge per window

`AdhkarSessionRecord.counts` (`src/lib/db.ts`) is `Record<string, number>`, **keyed by dhikr id, not just category** — it already has the exact granularity a per-dua check needs, with no schema change:

```typescript
// today, a session row already looks like:
{ sessionDate: '2025-06-01', category: 'morning', completed: false,
  counts: { 'morning-sayyidul-istighfar': 1, 'morning-02': 0, ... } }
```

**The dedup key does not change** (this differs from the first draft — see "Review changes"). It stays exactly `zikr:{date}:{category}`, matching every other reminder in this system. What changes is only the *content* of that one reminder:

- Client (`computeZikrReminder`) and server (`pickReminder`'s zikr branch) both look, within the active window, for any `keyDua` entry in that category whose `counts[id] < repetitions`.
- If one is pending, the window's single reminder uses that dua's `keyDua.reminderTitle` instead of the generic "Morning adhkar" copy.
- If none is pending (or none exist for that category), fall back to today's generic copy.
- Either way, exactly one reminder fires per window, using the existing `zikr:{date}:{category}` dedup key — so marking the key dua done and then finishing the rest of the category later can never produce a second notification in the same window. (The first draft's proposal to key key-dua reminders as `zikr:{date}:{duaId}` was reviewed and found to cause exactly that double-fire — see "Review changes.")

**Where the content lookup lives** (the first draft didn't specify this, and it isn't a free choice — see "Review changes"):

- `src/lib/reminders.ts` today has **zero dependency on adhkar content** — it only imports `prayer-times` and `@/types`, and is unit-tested as a pure function (`src/lib/__tests__/reminders.test.ts`). It should **stay that way**. `computeZikrReminder` gets a new parameter carrying the already-resolved pending key dua, not a new import of `ADHKAR_DATA`:
  ```typescript
  // src/lib/reminders.ts
  export function computeZikrReminder(now: Date, completed: boolean, pendingKeyDua: { reminderTitle: string } | null): Reminder | null
  ```
- The lookup itself (walk today's category's dhikr, find one with `keyDua` where `counts[id] < repetitions`) happens in `useActiveReminder.ts`, which already fetches the full Dexie `zikrSession` (including `.counts`) and already imports nothing content-related today — it's the natural place to also import `ADHKAR_DATA`/`getAdhkarByCategory`, since it's a hook, not a pure/tested logic module.
- `ReminderInputs` (`reminders.ts:88`) gains `pendingKeyDua: { reminderTitle: string } | null` alongside the existing `zikrCompleted: boolean`.
- The two existing test call sites (`src/lib/__tests__/reminders.test.ts:85,93`) that call `computeZikrReminder(mid, false)`/`(mid, true)` need updating to pass the third argument.

**Where the edge function gets key-dua metadata** (also unaddressed in the first draft): `supabase/functions/send-reminder-push/index.ts` cannot import `src/content/adhkar-data.ts` — it's a standalone Deno function with no module-resolution path into the Vite app (its own header comment already explains why client/server logic is intentionally duplicated). This feature adds a *third* thing that must be kept in sync by hand, not just logic: a small, explicit, hardcoded metadata literal in the edge function —

```typescript
// supabase/functions/send-reminder-push/index.ts
// Mirrors the `keyDua` entries in src/content/adhkar-data.ts by hand — the
// edge function has no import path into the Vite app's content. Keep this
// in sync whenever a keyDua entry is added/changed/removed client-side.
const KEY_DUA_REMINDERS: Record<string, { category: 'morning' | 'evening'; repetitions: number; reminderTitle: string }> = {
  'morning-sayyidul-istighfar': { category: 'morning', repetitions: 1, reminderTitle: 'Have you said Sayyidul Istighfar this morning?' },
  'evening-sayyidul-istighfar': { category: 'evening', repetitions: 1, reminderTitle: 'Have you said Sayyidul Istighfar this evening?' },
}
```

## Technical Considerations

- **No Dexie version bump, no `db.ts` change, no Postgres migration.** Every new field is content-layer (`adhkar-data.ts` + its `Dhikr` interface only). This mirrors the explicit precedent already set by `AdhkarTheme` (`plans/sabeel-four-pillar-redesign.md:70-93`) and keeps this a low-risk, additive change.
- **UI slot already exists.** `DhikrCard.tsx:57-68`'s expanded "Translation & source" section is the natural home for `context` — it's already an expand-on-demand detail panel, not the always-visible card face, so adding one short line there doesn't crowd the primary tap target (`TasbihCounter`).
- **Notification fatigue is a real risk — `keyDua` must stay a small, deliberate set.** General mobile-notification practice (and this codebase's own existing "one nudge per window" design, now made explicit above) argues against a per-dua reminder for all 43+ entries. `keyDua` is opt-in precisely so this stays exceptional (Sayyidul Istighfar today; maybe 1-2 more of the most-emphasized duas later, per Open Questions), not the default. Because the dedup key stays category-scoped, adding more `keyDua` entries to the *same* category needs an explicit priority rule (e.g. first by `order`) — out of scope while there's only one per category, called out in Open Questions for when a second is added.
- **Three things must now be kept in sync by hand, not two.** `src/lib/reminders.ts` and `supabase/functions/send-reminder-push/index.ts` were already intentionally duplicated (different runtimes, no shared module path). This plan adds a second axis of duplication on top of the existing logic duplication: **key-dua content metadata** (which ids, which category, which repetitions, which title) now also needs to match between `adhkar-data.ts` and the edge function's `KEY_DUA_REMINDERS` literal above. Mitigate with a cross-runtime fixture test (see Acceptance Criteria) rather than relying on manual-review discipline alone, since this is the second time this duplication has grown and it's now data-bearing, not just logic-bearing.
- **Sync-robustness gap, heightened by this feature (not newly introduced).** `useAdhkarSession.ts`'s `increment()` syncs `counts` to Supabase fire-and-forget with no retry (`.catch(console.error)`, `src/hooks/useAdhkarSession.ts:44-60`); `pullAdhkarSessions` only ever upgrades `completed` false→true, never reconciles `counts` from server back to a fresher local value. Today this is a minor gap because the edge function only ever reads the coarser `completed` boolean, which by design only flips once *every* dhikr in a category is done — by then a sync round-trip has usually happened. This feature reads `counts[keyDuaId]` directly, mid-session, which is exactly the window where a just-tapped, not-yet-synced count is most likely to still be stale server-side. **Accepted for v1**: an offline or just-recited user could see a stale "Have you said Sayyidul Istighfar this morning?" push for one 5-minute cron tick after they've actually said it locally. This self-corrects on the next tick once sync catches up, and is strictly bounded (max one extra tick's delay) — not worth a sync-queue rework for a single dua's reminder. Revisit if it becomes a real complaint once shipped.
- **Timing precision**: `currentZikrWindow()` already computes morning = Fajr→sunrise, evening = Asr→Maghrib from real `adhan`-calculated prayer times (not fixed clock hours) — Sayyidul Istighfar's reminder rides this existing, already-accurate window logic for free.
- **Content accuracy is the highest-stakes part of this feature.** This is religious content presented as authentic to real users. The Sayyidul Istighfar text/citation above was verified against Sunnah.com (Bukhari 6306) this session.

## Acceptance Criteria

- [ ] `Dhikr` interface gains `context?: string` and `keyDua?: { reminderTitle: string }` — both optional, zero changes required to the 43 existing entries for the app to keep building/passing tests
- [ ] Two new entries: `morning-sayyidul-istighfar` and `evening-sayyidul-istighfar`, sharing one `sayyidulIstighfar` content object, both `keyDua`-flagged, content verified against Bukhari 6306
- [ ] `DhikrCard`'s expanded detail panel renders `context` when present, renders nothing extra when absent (no layout regression for the 43 existing entries)
- [ ] `computeZikrReminder()` signature becomes `(now, completed, pendingKeyDua)`; `useActiveReminder.ts` resolves `pendingKeyDua` from `ADHKAR_DATA` + the current session's `counts`, keeping `reminders.ts` free of content imports
- [ ] `computeZikrReminder()` fires the key dua's `reminderTitle` when a `keyDua` entry in the active window is incomplete, falling back to the existing generic category reminder otherwise — using the **same** `zikr:{date}:{category}` dedup key in both cases (no new key format)
- [ ] `send-reminder-push` edge function's `KEY_DUA_REMINDERS` literal mirrors the client's `keyDua` entries and produces the same reminder decision for the same input state
- [ ] A shared-fixture test (a small table of `{duaId, category, repetitions}` states) is checked against both `computeZikrReminder` (via a Vitest test) and the edge function's `pickReminder` logic (via a Deno test), asserting matching output — new acceptance criterion, not in the first draft
- [ ] Existing `reminders.test.ts` call sites for `computeZikrReminder` are updated for the new third parameter
- [ ] Existing 43-entry category-level reminder behavior is unchanged for any window with no `keyDua` entries
- [ ] No `db.ts` schema version bump; no `adhkar_sessions` Postgres migration

## Success Metrics

- Sayyidul Istighfar's reminder copy appears within its correct window (post-Fajr / post-Asr) in both foreground in-app testing and a live background push test, and never produces a second notification in the same window once the rest of the category is completed afterward
- Zero regressions in existing adhkar tracking/streak/theme-filter behavior (existing 43 entries, existing category completion flow)

## Dependencies & Risks

- **Religious content accuracy** — the single highest-stakes risk. Mitigate by citing a specific, checkable hadith reference (collection + number) for every new entry, same bar as what's already in the codebase, and treating any entry that can't be verified as not-shippable rather than approximating it.
- **Notification fatigue creeping back in** — mitigate by keeping `keyDua` a small, explicitly curated set (a handful of entries, not a blanket flag), reviewed each time a new one is proposed.
- **Reminder logic *and now content-metadata* drift between client and edge function** — pre-existing risk for logic (see `send-reminder-push/index.ts`'s own comment about intentional duplication); this plan extends it to a second axis (which duas are `keyDua`, their titles/repetitions). Mitigated by the shared-fixture test above, not just manual review.
- **Sync-drop false positives** — see Technical Considerations; accepted as a bounded, self-correcting risk for v1.

## Open Questions

1. **`keyDua` set beyond Sayyidul Istighfar** — ship with just the one flagship dua for v1, or name 1-2 more now so the (still-hypothetical) same-category-priority rule gets exercised by more than a single case before it's needed for real? Note: adding a second `keyDua` to the *same* category requires deciding a priority order between them, which this plan doesn't need to solve while there's exactly one per category — flagging so it isn't forgotten when a second one is proposed.
2. **Push notification body depth** — should the push body surface the one-line hadith hook ("the Prophet ﷺ called this the master of seeking forgiveness") in addition to the title, or keep the push itself terse and put that context only inside the app (in `virtue`, already shown in `DhikrCard`'s expand panel)?

## Review changes

Applied after `/plan_review` (three parallel reviews — kieran-typescript-reviewer, code-simplicity-reviewer, architecture-strategist — all cross-checked against the live codebase, not just the first draft's prose):

- **Fixed a real correctness bug**: the first draft's per-key-dua dedup key (`zikr:{date}:{duaId}`) would cause a *second* notification to fire later in the same window once the rest of the category is completed — exactly the sequence the flagship Sayyidul Istighfar scenario invites (it's `order: 0`, done first). Reverted to a single, always-category-scoped dedup key; only the reminder's *content* is now dua-aware.
- **Collapsed `occasion?`/`bestTime?`/`place?` into one `context?: string`.** None of the three drove any behavior in the first draft, and the worked example blurred their intended boundaries (`bestTime` just restated `category` in prose; `occasion` duplicated `virtue`'s job). One field, same information, less interface surface.
- **Retyped `keyDua` from `boolean` to `{ reminderTitle: string }`.** A bare boolean had nowhere to source the actual reminder copy from — both the simplicity and TypeScript reviews independently hit this gap.
- **De-duplicated the two Sayyidul Istighfar entries** via one shared content object spread into both, instead of two independent, driftable literals.
- **Named, explicitly, where the content lookup lives** (client: in `useActiveReminder.ts`, not `reminders.ts`, to keep the latter content-agnostic and easily unit-testable as it is today) and **how the edge function gets key-dua metadata** (an explicit small hardcoded literal, not left as an implementation-time surprise) — both were real gaps in the first draft's Proposed Solution, not just missing detail.
- **Added a sync-robustness risk note** — reading `counts` mid-session server-side is more exposed to the existing fire-and-forget sync gap than the current `completed`-only check is. Accepted as bounded/self-correcting rather than solved, with the reasoning stated explicitly.
- **Cut section 3 ("first curated batch" of 5 new occasions) and its Open Question entirely.** It wasn't in the Acceptance Criteria, the plan's own text called it "a proposal, not a commitment" in the same breath as recommending it, and committing to 5 more hadith-verified entries in the same pass as a brand-new, unproven field shape means re-verifying content twice if the shape changes after real usage. Scope it as its own follow-up plan once `context`/`keyDua` have shipped and proven out.
- **Added a shared cross-runtime fixture test** as an acceptance criterion, given this is now the second extension of the client/edge-function duplication and the first one to carry content data, not just logic.
- **Fixed the entry count** (43, not 44 — miscounted in the first draft) and a stray curly apostrophe in the worked example that didn't match the existing 43 entries' straight-quote convention.

## References & Research

### Internal references
- `src/content/adhkar-data.ts:3-15` — current `Dhikr` interface; `:17-565` — 43 existing entries (0 Sayyidul Istighfar matches)
- `src/types/domain.ts:3-25` — `AdhkarCategory` (8-value tracked union), `AdhkarTheme` (6-value browse-only union)
- `src/lib/db.ts` — `AdhkarSessionRecord` (`counts: AdhkarCounts` already per-dhikr-id-granular); schema version 9, unchanged by this plan
- `src/components/DhikrCard.tsx:57-68` — existing expand-on-demand detail panel, the natural slot for `context`
- `src/lib/adhkar-time.ts:4-9` — `currentTimeCategory()`, naive clock heuristic (UI default only)
- `src/lib/reminders.ts:34-71,88` — `currentZikrWindow()` (real, adhan-based), `computeZikrReminder()` (category-level today), `ReminderInputs`
- `src/hooks/useActiveReminder.ts:31-60` — already fetches the full Dexie `zikrSession`; where the new key-dua lookup lands
- `src/hooks/useAdhkarSession.ts:44-60` — fire-and-forget `counts` sync, source of the accepted sync-robustness risk
- `src/lib/api/adhkar-sessions.api.ts:29-56` — `pullAdhkarSessions`, one-directional `completed` ratchet, never reconciles `counts`
- `src/pages/AdhkarPage.tsx:145-152` — where `completed` is derived/set once every dhikr in a category is done
- `supabase/functions/send-reminder-push/index.ts:1-11,80-144` — server-side mirror; header comment explains the intentional client/server duplication this plan extends
- `supabase/migrations/001_initial_schema.sql:55` — `adhkar_sessions.counts JSONB`, confirms per-dua counts already sync
- `supabase/migrations/010_prayer_logs_sync.sql:26-31` — `adhkar_sessions` category CHECK constraint (unaffected by this plan)
- `supabase/migrations/016_push_subscriptions.sql` — `push_subscriptions.last_notified` dedup mechanism this plan's reminder keys feed into
- `plans/sabeel-four-pillar-redesign.md:66-93` — the `AdhkarTheme` precedent this plan follows; `:255,343,390` — prior explicit rejection of a Hisnul Muslim content-source swap

### External references (verified this session)
- [Sahih al-Bukhari 6306 — Sunnah.com](https://sunnah.com/bukhari:6306) — Sayyidul Istighfar's hadith source, narrator (Shaddad ibn Aws), and the day/night recitation-and-certainty condition
- [abuaminaelias.com — Sayyid al-Istighfar](https://www.abuaminaelias.com/dailyhadithonline/2012/09/08/sayyid-al-istighfar/) and [hadithanswers.com — wording](https://hadithanswers.com/the-wording-of-sayyidul-istighfar/) — cross-checked Arabic/translation wording

### Related work
- `plans/sabeel-four-pillar-redesign.md` Phase 4 (Zikr pillar) — parent plan this extends
- A future, separate plan for expanding `adhkar-data.ts` beyond the 43 existing + 2 new entries (dropped from this plan's scope — see "Review changes")
