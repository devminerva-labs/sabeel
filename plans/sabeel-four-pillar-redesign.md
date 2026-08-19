# feat: Sabeel Four-Pillar Redesign — Quran, Salah, Zakat, Zikr

## Overview

Sabeel is being redesigned from a Ramadan-scoped Quran tracker into a year-round Islamic companion organized around four pillars: **Quran, Salah, Zakat, Zikr**. This is a full IA change (6-item nav → 4-tab pillar nav), a deep feature expansion of three existing pillars (Quran, Salah, Zikr), and one entirely new pillar (Zakat), plus a visual pass to make the PWA feel more like a native mobile app.

This plan is deliberately comprehensive because the four pillars share infrastructure (notifications, streak semantics, migration risk) that will go wrong if built independently. It also documents several **pre-existing bugs** discovered during research that this redesign is well-positioned to fix rather than inherit.

**Research sources**: repo-research-analyst (codebase audit), best-practices-researcher (Islamic-app and platform UX prior art), framework-docs-researcher (Web Push/Router/Tailwind v4/Vibration API), spec-flow-analyzer (user-flow and gap analysis), plus a 3-agent parallel plan review (architecture-strategist, code-simplicity-reviewer, kieran-typescript-reviewer) whose findings are incorporated throughout. Full findings summarized inline; see References for source detail.

---

## Problem Statement

Sabeel today is architecturally a **Ramadan tracker that happens to have other pages**, not a year-round companion:

- `getCurrentRamadanYear()` (`src/hooks/useRamadanContext.ts`) returns `null` outside Ramadan, and `quranProgress`/`surahProgress` are keyed `[juzId+ramadanYear]` / `[surahId+ramadanYear]` (`src/lib/db.ts`, v5–v7) — **the core Quran tracker is non-functional 11 months a year by construction**, not by oversight.
- The bottom nav (`src/components/Layout.tsx:10-17`) has 6 items (Home, Quran, Prayer, Adhkar, Stories, Halaqah) with no organizing principle beyond "pages that exist."
- Salah tracking records a `prayedAt` timestamp but never uses it — no streaks, no on-time detection, no reminders (confirmed via full-codebase grep: zero notification infrastructure exists anywhere).
- Zikr (`AdhkarPage`) is locked to exactly 9 fixed categories (`AdhkarCategory` union, `src/types/domain.ts:3-12`) with no way to browse by life-theme.
- Zakat does not exist at all — no page, route, table, or content.
- A live production bug exists today: the Supabase `adhkar_sessions` CHECK constraint (`supabase/migrations/001_initial_schema.sql`, patched in `010_prayer_logs_sync.sql`) is still missing the `laylatul_qadr` category value that the client has shipped for some time — any synced session tagged `laylatul_qadr` silently fails to sync or errors server-side today, independent of this redesign.
- `safe-area-pb` is referenced in `Layout.tsx:119` but never defined anywhere in the CSS — the bottom nav does not actually respect the iOS home-indicator safe area today.
- `vite.config.ts`'s PWA manifest `shortcuts` point at `/quran` and `/adhkar`, which don't match the actual routed paths (`/app/quran`, `/app/adhkar`) — a second pre-existing, unrelated navigation bug.

This redesign fixes the architectural root causes above while adding the new pillar content the product needs.

---

## Proposed Solution

Reorganize the app around 4 top-level pillar routes, each becoming its own mini-app with a landing screen, tracking, and content — replacing the single unified Dashboard. Ship in small, independently-shippable slices rather than one big-bang foundation phase (see Implementation Phases), and default every new feature to the **leanest version that delivers real user value**, deferring generalization until a second concrete use case actually exists.

### Recommended nav map

| New pillar tab | Links to (code stays where it is) | Route today |
|---|---|---|
| **Quran** 📖 | Quran reader/tracker (native), plus links out to Stories, Halaqah, Laylatul Qadr | `QuranPage.tsx`, `ProphetStoriesPage.tsx`, `HalaqahPage.tsx`, `LaylatulQadrPage.tsx` |
| **Salah** 🕌 | Prayer tracker (native) | `PrayerPage.tsx` |
| **Zakat** 💰 | *(new)* | *(new)* |
| **Zikr** 📿 | Adhkar/dhikr tracker, digital tasbih (native) | `AdhkarPage.tsx`, `TasbihCounter.tsx` |

**Important correction from architecture review**: "nesting under Quran" means the Quran landing screen *links to* Halaqah/Stories/Laylatul Qadr — it does **not** mean moving their files, hooks, or Supabase tables into a Quran module. Those three features have no shared data model, sync semantics, or auth requirement with each other or with Quran tracking (Halaqah is auth-required RLS social state, Stories is static no-login content, Laylatul Qadr is `localStorage`-based seasonal state) — merging their code would create a junk-drawer module. Keep their existing files/routes exactly as they are; only their *entry point* moves into the Quran tab's navigation.

**Outside the 4 tabs:**
- **Header account icon** (unchanged): Settings (`SettingsPage.tsx`)
- **Overflow "More" entry** (new, reached from Settings or a header icon): Musabaqah (quiz/competition — orthogonal to all 4 pillars), Admin
- **Retired**: unified Dashboard/Home — each pillar gets its own landing screen instead of one shared home. `TrackerPage.tsx` (confirmed dead/unrouted) is deleted, not migrated.

This nav map is a judgment call, not a certainty — confirm Halaqah's and Musabaqah's placement with the product owner before building (see Open Questions).

---

## Technical Approach

### Architecture principles carried forward (unchanged, per `plans/sabeel-features.md`)

Offline-first (Dexie is the source of truth, Supabase is sync-only), auth-optional, static content as typed TS in `src/content/`, mobile-first, no unnecessary dependencies. **One explicit exception is called out below** (Web Push) rather than asserted away.

### Architectural exception: Web Push requires an always-on backend

Confirmed via research: Workbox has no push module; `vite.config.ts` currently uses the default `generateSW` strategy with no `web-push` dependency, and `supabase/functions/` does not exist in this repo at all today — every current Supabase touchpoint is reactive REST CRUD (`src/lib/api/*.ts`), never a scheduled or event-driven compute surface. Real "notify while the app is closed" delivery is **not achievable with client-only `setTimeout` scheduling** — once iOS or Android suspends a backgrounded tab, timers never fire.

Unlike every other capability in this plan, full Web Push means **a signed-out user, or a deployment with no Supabase project, gets zero reminder capability, permanently — not degraded, absent.** This is a genuine, first-of-its-kind pivot for this app's architecture, and per the plan review, it should not ship as mandatory blocking infrastructure before any demand signal exists. See the v1/v2 split below.

### Zikr "themes" — resolved without a schema migration, and correctly typed

spec-flow-analyzer flagged the `AdhkarCategory` migration (a closed, singular union used as a Dexie compound-index component `[sessionDate+category]`, with a server-side CHECK-constraint twin that has *already* drifted from the client once — the `laylatul_qadr` bug above) as the highest schema-migration risk in the whole redesign.

**Resolution**: keep `category` exactly as-is (the 9 values remain the *tracked, synced* dimension — "when"). Add a new, purely content-layer field to each dhikr in `src/content/adhkar-data.ts`:

```ts
// src/types/domain.ts — new closed union, alongside AdhkarCategory
export type AdhkarTheme =
  | 'forgiveness'
  | 'gratitude'
  | 'protection'
  | 'provision'
  | 'health'
  | 'guidance'
  // extend as content is authored — keep closed, not string[]
```

```ts
// src/content/adhkar-data.ts — Dhikr interface gains:
themes?: AdhkarTheme[]
```

**Per the TypeScript review**: `themes` must be a closed union, not `string[]`. The plan's justification for avoiding a schema migration on `category` (Postgres CHECK-constraint drift risk) doesn't apply to `themes` — it's content-layer-only and never synced, so a TypeScript union has no server-side constraint to drift out of sync with. A closed union gives compile-time typo protection across dozens of hand-tagged entries and lets the theme-filter UI enumerate valid values from the type system instead of scanning content at runtime.

**Scope correction from simplicity review**: this phase is *only* hand-tagging the ~150-200 entries already in `adhkar-data.ts` with `themes`. It does **not** include replacing the content source with a third-party Hisnul Muslim JSON port — that was originally bundled into this same feature but is a separate, comparable migration-risk project (new IDs, citation verification, licensing) with no demand validated yet. It's moved to Future Considerations. This also resolves a plan-review-flagged cross-phase collision: since there's no longer a competing content-source swap in this plan, there's no ambiguity about whether `themes` tags need to carry forward through an ID remap.

Completing a dhikr still writes to the existing `[sessionDate+category]` session exactly as today — no `db.ts` version bump needed for this feature. Zikr theme browsing is a **read-only filter/discovery layer**, not a new tracked dimension.

Still required regardless: fix the live `laylatul_qadr` CHECK-constraint bug (`supabase/migrations/015_fix_adhkar_category_constraint.sql`, adding the missing value) — a pre-existing bug, not new scope, fixed in the same pass since this work touches the table anyway.

### Ramadan tracker — nested, not replaced, with an explicit write-trigger

**Resolution**: the existing juz/surah completion tracker (`quranProgress`/`surahProgress`, khatm celebration, catch-up calculation) becomes a **"Ramadan Mode" sub-view inside the Quran pillar**, visible and active only during the Ramadan window. A **new, separate, year-round table** `recitationSessions` (date-keyed, mirroring `prayerLogs`/`adhkarSessions`) tracks daily recitation habit/streak independent of Ramadan.

**Per the architecture review**, the plan must specify *what user action* writes a `recitationSessions` row, not just when each panel is shown — otherwise a user could mark juz "completed" via grid tile-taps alone (no reading) and get zero streak credit, or briefly open the reader and get credit without meaningful engagement, producing two disconnected "did I engage with Quran today" signals inside the same pillar.

**Resolution**: `recitationSessions` writes are driven by the **same reader-completion/engagement event that already exists** in `QuranReader.tsx` (the existing auto-tracking heuristic: scrolling past the first ayah marks "in progress," reaching the end marks "completed" — see `plans/sabeel-features.md` item 4). Grid tile-tap-to-cycle (a manual, reading-independent interaction on `quranProgress`) does **not** independently write a `recitationSessions` row. This keeps one definition of "you read today" across both the seasonal Ramadan panel and the year-round streak, reusing an event that already fires rather than inventing a second one. Add this specific reconciliation case to Phase 5's acceptance criteria by name (not just the general cross-pillar streak-language pass).

### Rebrand

"Sabeel - Ramadan Companion" → reframed around "companion that brings you closer to Allah" (exact copy TBD with product owner). Update `index.html` (`<title>`, `og:title`, `twitter:title`) and `vite.config.ts` `manifest.name`/`short_name` together — 3 separate strings, confirmed via research. Fix the PWA `shortcuts` bug in the same pass (`/quran`/`/adhkar` → `/app/quran`/`/app/adhkar`, or the new pillar routes if nav restructure has landed by then). **Known risk, accepted**: changing `manifest.name` post-install behaves inconsistently across platforms — communicate as a one-time rough edge, don't block on it.

### Native-feel CSS pass

- Fix `safe-area-pb`: `pb-[env(safe-area-inset-bottom)]` (Tailwind v4 arbitrary-value syntax; v4 has no built-in safe-area utility).
- Add swipe-to-dismiss + visible drag-handle to existing bottom sheets (`AyahDetailSheet.tsx`, `QuranCompletionModal.tsx`).
- Hand-roll pull-to-refresh for standalone PWA mode.
- `touch-action`/`overscroll-behavior` are core Tailwind v4 utilities — apply to scrollable containers.
- **Cut per plan review**: a generalized "per-pillar accent theming system" reusing `.laylah-mode` was originally proposed here. Nothing in the nav map, Acceptance Criteria, or any phase's feature list actually calls for pillar-specific accent colors — this was premature generalization for a requirement that doesn't exist. Removed; revisit only if a specific pillar visual-identity need is stated later.

### Data model — Dexie schemas (made concrete per TypeScript review)

Every table below states its actual `.stores()` shape, its sync-conflict model (see the three existing models below), and — per the plan review's correction on table count — there are **4 new tables, not 5** (`zakatPayments` is cut; see Phase 3).

**The three existing sync models this codebase actually has** (the plan previously claimed one unified "standard pattern" — the TypeScript review confirmed this is inaccurate):
1. **Last-write-wins by `updatedAt`** (`prayer-log.api.ts`): record has an `updatedAt` field, pull compares timestamps, errors caught and logged inside the API function.
2. **One-directional completion ratchet, no `updatedAt`** (`adhkar-sessions.api.ts`): pull only advances `completed: false → true`, never reverses; errors returned to the caller as `{data, error}` instead of caught internally.
3. **RPC + batch catch-up sync** (`quran-progress.api.ts`): writes go through a Postgres RPC, not a plain upsert; a separate `syncLocalProgress` batch path runs on login for any `!syncedAt` records.

Each new table below names which model it follows — no table is left to an implementer's guess.

```ts
// db.ts version 8 — new tables (full .stores() must repeat ALL prior tables per Dexie convention)

quranNotes: '++id, [surahId+ayahNumber], surahId, syncedAt'
// fields: id, surahId, ayahNumber (renamed from ayahOrPage — anchoring is
// ayah-only per the design decision below, the name now matches), text,
// createdAt, updatedAt, syncedAt
// NOTE: no `tags` field — cut per simplicity review (no consuming feature
// exists in this plan; add back trivially later if a tag UI is ever scoped)
// sync model: #1 (last-write-wins via updatedAt) — matches its own field list

recitationSessions: '++id, date, syncedAt'
// fields: id, date (YYYY-MM-DD local string, matching prayerLogs/adhkarSessions
// convention), engaged: boolean, syncedAt
// sync model: #1 (last-write-wins) — simple boolean state, not a ratchet,
// since a user can legitimately "un-engage" a mistaken same-day entry

zakatObligations: '++id, haulStartDate, status, syncedAt'
// fields: id, haulStartDate, nisabStandard: 'gold' | 'silver', currency,
// assets: { cash, goldGrams, silverGrams, businessInventory }, obligationTotal,
// payments: { amount: number, date: string, note?: string }[]  (embedded,
// see Phase 3 — replaces the separate zakatPayments table),
// status: 'open' | 'finalized', createdAt, updatedAt, syncedAt
// sync model: NEW 4th model — see "Immutability enforcement" in Phase 3;
// this table is opt-in-synced only (see syncPolicy below), never automatic

pushSubscriptions (Supabase only — no Dexie table)
// Per simplicity review: the browser's own registration.pushManager.getSubscription()
// is already the synchronous source of truth for "is this device subscribed."
// Caching that into IndexedDB would be a second copy that can drift for no
// stated benefit. Supabase-side only: user_id, endpoint, keys, created_at —
// the server needs to know who/where to push; the client doesn't need a local mirror.
```

**Reusable sync-policy primitive** (per architecture review, replacing an ad-hoc Zakat-only carve-out): register sync behavior per table in one place —

```ts
// src/lib/api/sync-policy.ts (new, small)
export const SYNC_POLICY: Record<TableName, 'auto' | 'opt-in'> = {
  prayerLogs: 'auto',
  adhkarSessions: 'auto',
  quranProgress: 'auto',
  quranNotes: 'auto',
  recitationSessions: 'auto',
  zakatObligations: 'opt-in', // financial sensitivity — see Phase 3
}
```

This makes Zakat's exception a documented, reusable pattern rather than a one-off special case scattered across Settings UI and call sites — and gives any future sensitive-data table (a stated concern in Future Considerations) a place to plug in rather than inventing a second carve-out.

**Immutability enforcement for `zakatObligations`** (per TypeScript review — the plan previously named this "the core design decision of the whole pillar" with zero mechanism): enforce at the API boundary, not via a Dexie constraint (Dexie has none for this). `updateZakatObligation()` in `zakat.api.ts` checks `status === 'finalized'` and throws before calling `.update()`; the UI disables edit controls once `status` flips to `'finalized'` (set when the haul date passes). This is the first record type in the codebase with this constraint — call it out explicitly in code comments since there's no existing precedent to follow by example.

**Dexie versioning reminder for implementers** (per TypeScript review): every `version(N).stores({...})` call must repeat **all** prior tables' definitions, not just the new ones — confirmed convention from `db.ts` v2–v7. State this explicitly in the PR that adds v8 so it isn't rediscovered the hard way.

---

## Implementation Phases

Per architecture review, the original single "Phase 0" bundled one genuine hard-blocker (Web Push) with four unrelated, independently-shippable items. Split accordingly — **only 0a gates Phase 2/4's reminder features; everything else ships on its own timeline.**

#### Phase 0a — Web Push foundation, v1 scope (blocks Phase 2/4's push-based reminders only)

Per simplicity review, ship the **leanest version that proves demand** before committing to the full backend subsystem:

- **v1 (this phase)**: foreground/in-app reminders only. No VAPID, no Edge Function, no service-worker rewrite, no `pushSubscriptions` table. A simple check-on-app-open comparison against the existing `adhan`-computed prayer times / Fajr-Asr windows (already available via `src/lib/prayer-times.ts`), surfaced as an in-app banner/toast when the user opens the app near a prayer or zikr window. This delivers real value (a nudge when the user opens Sabeel) without any new backend surface, and directly serves the Salah/Zikr streak features in Phase 2/4, which don't structurally require push (both already read existing `prayedAt`/prayer-time data).
- **v2 (deferred, own future phase — not blocking this redesign)**: full background Web Push — `injectManifest` service-worker rewrite, VAPID keypair, `web-push` Supabase Edge Function, `pushSubscriptions` Supabase table, iOS install-nudge banner. Build this only once v1's engagement data (Success Metrics already tracks push-adjacent opt-in) shows real demand for background reminders specifically. When it does ship, iOS's Home-Screen-install requirement (confirmed: iOS 16.4+, unstable under the EU DMA) still applies and needs the same explicit, honest "no push until installed" UX called for in the original plan — that guidance carries forward unchanged, just deferred.

**Success criteria (v1 only)**: in-app reminder banner fires correctly against live `adhan` data for both Salah and Zikr windows; no backend dependency introduced.

#### Phase 0b — Nav restructure + independent housekeeping (no dependency on 0a; can ship in parallel or first)

- Nav restructure: `Layout.tsx` → 4-tab pillar nav, route table restructure (`router.tsx`), retire unified Dashboard in favor of per-pillar landing screens (with the Halaqah/Stories/Laylatul Qadr *linking*, not code-moving, correction above), delete dead `TrackerPage.tsx`.
- Deep-link redirect handling for old routes (`/app` → new Quran landing, `/app/prophets` → still `ProphetStoriesPage.tsx` at its existing route, just linked differently, etc.).
- Fix live `laylatul_qadr` Supabase CHECK-constraint bug.
- Fix `safe-area-pb` and the PWA manifest `shortcuts` bug together (both are small, unrelated-to-push nav/config fixes).
- Rebrand strings (manifest, meta tags).
- **Migration handling for in-progress Ramadan trackers**: since Ramadan mode is nested (not removed) and `quranProgress`/`surahProgress` keys are untouched, this needs zero data migration — same table, same keys, just a new place in the nav to reach them. Verify with a manual QA pass simulating an in-Ramadan state before shipping.

**Success criteria**: 4-tab nav live, all old routes redirect correctly (no 404s), `laylatul_qadr` sync bug fixed and verified, safe-area visually correct on a notched device simulator, PWA shortcuts point at real routes.

#### Phase 1 — Quran pillar
- **Reciter**: per simplicity review, **cut the `reciters.ts` abstraction layer** originally proposed here — it was built for a second reciter with no committed scope (the plan's own Future Considerations confirmed this). Hardcode Al-Shuraim's per-surah playback inline, matching the existing precedent (`AyahDetailSheet.tsx:18-22` already hardcodes Alafasy directly). Confirm the exact reciter ID via mp3quran.net's `/api/v3/reciters?language=en` before implementation (unresolved in research). Extract an abstraction only when a second reciter is actually committed.
- **Surah-level tafsir/lessons**: new content surface (new bottom-sheet mode or new page reached from a surah header) distinct from the existing per-ayah `AyahDetailSheet`. Source: evaluate QUL (Tarteel)'s offline-bundleable Ibn Kathir / Al-Mukhtasar / Ma'arif-ul-Quran JSON — **verify each source's specific license before bundling** (QUL states licensing is per-resource). This is the natural evolution of the "Tadabbur — coming soon" teaser already in `QuranCompletionModal.tsx` and `plans/feat-quran-completion-celebration-tadabbur-teaser.md`.
- **Notes feature**: `quranNotes` table per the schema above — local-write-first, synced via model #1 (last-write-wins). Anchored to **ayah number** (not raw page number — pagination sources can drift; ayah numbers don't, matching the existing `QuranCacheRecord.schemaVersion` drift-guard precedent). "Compiled at end of surah" view: group by `ayahNumber`, paginate/collapse for long surahs (Al-Baqarah has 286 ayat) rather than a flat list. No `tags` field for v1 (cut per simplicity review — add back later if a tag-driven UI is actually scoped).
- **Recitation habit streak**: `recitationSessions` table per the schema above, write-triggered by the existing reader-completion event (see Technical Approach). Grace-based streak (1 auto-forgiveness day per week — see Open Questions for confirming this number), milestone badges at Islamically meaningful counts (7 days, 30 days/one lunar month).

**Testing**: Dexie unit tests for `quranNotes` and `recitationSessions` following the `usePrayerLog.test.ts` shape (add/update/delete/compound-key query against the now-concrete schemas above), manual DevTools IndexedDB checklist per `TESTING.md` convention.

#### Phase 2 — Salah pillar
- **Reminders**: consumes Phase 0a's v1 in-app banner (not full push) at launch.
- **Streak + on-time tracking**: extend `PrayerLogRecord` usage — compare existing `prayedAt` against the prayer window from `src/lib/prayer-times.ts` (no schema change, the timestamp is already recorded, just never read for this purpose). **Proposed streak rule** (flagged as needing confirmation — see Open Questions, and per TypeScript review two acceptance criteria below stay unconfirmed/pending until this number is set): a day "counts" if all 5 fard are marked prayed (on-time or late); one automatic grace day per week before a streak breaks; a separate, non-comparative "on-time rate" stat shown alongside but not merged into the streak number.
- **Khushu/quality self-rating**: optional 1–5 rating immediately after check-in, skippable with no forced default, paired with a rotating khushu tip. Explicitly no trend graph, no average score, no comparison.
- **Content**: static content section on planning the day around salah — pure `src/content/` addition, no data model.
- **Sync gap fix**: `voluntaryPrayers` currently has a `syncedAt` field but no `.api.ts` sync implementation (confirmed dead code path) — either wire it up matching model #1 (`prayerLogs`' pattern), or remove the unused field. Decide during implementation.

**Testing**: Dexie unit tests for streak/on-time derivation logic as pure functions against fixed `prayedAt`/window inputs — **note**: per TypeScript review, the streak and on-time acceptance criteria below are not yet writable as concrete tests until the grace-day number and the precise "on-time" boundary are confirmed (Open Questions #4). Treat those two items as pending, not checkable, until then.

#### Phase 3 — Zakat pillar (entirely new, scope trimmed per plan review)

- **Data model**: single `zakatObligations` table (schema above) — **cut the separate `zakatPayments` table** per simplicity review; payments are an embedded array on the obligation record, matching the codebase's existing embedding precedent (`QuranCacheRecord.ayahs`). This is sufficient for the plan's own stated v1 UI need (a progress bar toward the fixed total) with no join logic, no second `.api.ts`, no second sync surface. Split into a true second table only if independent cross-obligation payment querying/reporting becomes a real need later.
- **Core design decision — cadence vs. haul date**: the obligation total is always anchored to a single haul date and does not change when a user opts into a payment cadence. A "payment plan" (weekly/monthly/yearly) is a tracking convenience layered over that fixed total, embedded in `payments[]` — the UI must visually separate "what you owe, as of [haul date]" from "your plan to pay it off." If wealth increases significantly before the haul completes, that's a new, second obligation (new haul-anchor, new `zakatObligations` row) — never silently merged into the first.
- **Nisab**: default to **silver nisab (612.36g)** as a user-toggleable setting with inline scholarly context (silver vs. gold at 87.48g). Because a boundary-case user could get a different obligated/not-obligated answer depending on this toggle, frame it as a real setting with a one-time explainer, not a cosmetic preference.
- **Currency**: add a currency selector (default from `Intl.NumberFormat().resolvedOptions().currency`). **v1 scope, trimmed per simplicity review**: rely on the manual-entry path below as the primary mechanism — the user enters their own known nisab-equivalent cash figure in their local currency, no live price fetch, no FX conversion, no second Edge Function. This is not a degraded fallback; per the simplicity review, the plan's own "offline, no cached price" manual-override path is *already a complete, correct v1* — building a parallel live-price/FX subsystem duplicates that effort for a convenience upgrade, not a correctness requirement. **v2 (deferred)**: live gold/silver price fetch (candidates: GoldAPI.io, Gold-API.com, MetalpriceAPI, goldprice.dev — evaluate rate limits, proxy via Edge Function) + FX conversion + staleness banner, once the manual-entry calculator has validated real usage.
- **Asset scope for v1**: cash/savings, gold/silver holdings, business inventory — the three categories with unambiguous mainstream treatment. Defer investment/stock proration and cross-madhhab debt-deduction rules; state this scope limit in-app.
- **Immutability**: enforced at the API boundary per the mechanism specified above (Technical Approach) — `status: 'finalized'` checked before any `.update()` call.
- **Content**: importance of zakat, zakat-vs-sadaqah distinction (mainstream, uncontroversial) — standard `src/content/` addition.
- **Privacy / sync**: `zakatObligations` is registered `'opt-in'` in the sync-policy primitive above — local-only by default, with an explicit opt-in toggle in Settings ("Back up Zakat records to my account").

**Testing**: unit tests for the calculator's pure math (nisab comparison, obligation total) independent of UI and independent of any live price API (since v1 has none), Dexie tests for `zakatObligations`.

#### Phase 4 — Zikr pillar

- Implement the `AdhkarTheme` closed-union tag (Technical Approach) across the **existing** dhikr library in `adhkar-data.ts` — hand-tagging, no content-source swap (moved to Future Considerations per simplicity review).
- **Time-triggered zikr**: morning window = Fajr→sunrise, evening window = Asr→Maghrib, computed from the app's existing `adhan`-based prayer-time calculation. **v1 trigger scope, narrowed per simplicity review**: morning + evening only. Post-prayer (5×/day) and Friday-specific triggers are deferred to a later pass once the base in-app-reminder mechanism (Phase 0a v1) is proven, rather than shipping 8 distinct trigger types on day one of an unvalidated feature. **Fallback when geolocation is denied**: time-triggered zikr is unavailable, manual browsing remains fully functional.
- **Reminders**: consumes Phase 0a's v1 in-app banner, same as Salah.
- **Tasbih upgrade**: Vibration API is confirmed Android/Chromium-only (Firefox dropped it Aug 2024, iOS Safari has never supported it) — current haptics become explicitly progressive-enhancement-only. Add a **visual pulse** as the universal primary feedback mechanism; consider an optional, user-toggleable audio click as secondary. Add per-session numeric goals with a visual progress ring, and a distinct feedback pattern for milestone completions (33, 100, custom goal) vs. every-tap feedback.

**Testing**: no Dexie schema change for this phase's category work (per the Technical Approach resolution), so no new migration tests needed here.

#### Phase 5 — Polish pass
Cross-pillar consistency pass: verify the "streak" visual language is genuinely distinguishable across Quran (habit), Salah (fard + on-time), and Zikr (time-windowed). **Add explicitly** (per architecture review): verify the intra-Quran reconciliation between the Ramadan-mode panel and the year-round recitation streak is not confusing when both are visible simultaneously during Ramadan — this is a narrower, easy-to-miss case distinct from the general cross-pillar pass. Full a11y pass on new gesture-based interactions (swipe-to-dismiss, pull-to-refresh) — every gesture needs a visible, focusable, keyboard-operable equivalent.

---

## Alternative Approaches Considered

- **Migrate `AdhkarCategory` to a true multi-tag Dexie schema instead of the content-layer-themes resolution.** Rejected: first non-additive migration in the codebase's history, with a server-side CHECK-constraint twin that has already drifted once in production. Content-layer tags deliver the same "browse by theme" outcome without touching tracked state.
- **Bundle a Hisnul Muslim content-source swap into the theming feature.** Rejected per simplicity review: a second, comparable migration-risk project (new IDs, citation/licensing verification) bolted onto a feature that doesn't need it. Moved to Future Considerations, decoupled from Phase 4.
- **Build the full Web Push backend (VAPID + Edge Function + service-worker rewrite) before shipping any reminder feature.** Rejected per all three plan reviewers: no demand signal exists yet, iOS users largely don't benefit regardless of build quality, and it was the single largest item blocking two other pillars' launch. Replaced with a v1/v2 split — lean in-app reminders now, full push once demand is shown.
- **Two-table Zakat model (`zakatObligations` + `zakatPayments`).** Rejected per simplicity review: the stated v1 UI need (progress bar toward a fixed total) is fully served by an embedded array, consistent with existing codebase precedent (`QuranCacheRecord.ayahs`).
- **Live gold/silver price + FX conversion as Zakat's primary v1 mechanism.** Rejected per simplicity review: duplicates effort already covered by the plan's own manual-entry fallback, which is a complete, correct v1 on its own. Deferred as a v2 convenience upgrade.
- **Build a general reciter abstraction (`reciters.ts`) for a single launch reciter.** Rejected per simplicity review: premature generalization for an unscheduled second use case; the codebase's own existing precedent (hardcoded Alafasy) is the simpler, consistent starting point.
- **Payroll-style recurring zakat obligation (recompute owed amount every month/week).** Rejected: conflicts with the scholarly haul-anchor model — the obligation is fixed at the haul date; installments are a payment-hardship concession, not the primary calculation method.
- **Unified single "streak" system shared across all 4 pillars.** Rejected: Quran habit, Salah on-time-ness, and Zikr time-windows have genuinely different success definitions; a shared model would oversimplify or mislead users into false cross-pillar comparison.
- **Nesting Halaqah/Stories/Laylatul Qadr's actual code into a Quran module.** Rejected per architecture review: these three features share no data model or sync semantics with each other or with Quran tracking; only their nav entry point moves, not their implementation.

---

## Acceptance Criteria

### Functional Requirements
- [ ] 4-tab bottom nav live; old routes (`/app`, `/app/prophets`, `/app/halaqah`) redirect to their new nested-nav entry points with no 404s (code for those pages is untouched, only their nav placement changes)
- [ ] `TrackerPage.tsx` removed from the codebase
- [ ] Phase 0a in-app reminder banner fires correctly for Salah and Zikr windows using existing `adhan` data, with no backend dependency
- [ ] `laylatul_qadr` Supabase CHECK-constraint bug fixed and verified with a synced session
- [ ] `safe-area-pb` renders correctly on a notched-device simulator
- [ ] PWA manifest `shortcuts` point at real, current routes
- [ ] Al-Shuraim reciter confirmed and plays back a full surah, cached for offline replay (inline implementation, no reciter abstraction)
- [ ] Surah-level tafsir/lessons view reachable from a surah header, distinct from per-ayah `AyahDetailSheet`
- [ ] Notes: create, edit, delete a per-ayah note (anchored to `ayahNumber`); compiled surah-notes view groups correctly for a long surah (test against Al-Baqarah)
- [ ] Recitation habit streak (`recitationSessions`) increments only on the existing reader-completion event, independent of Ramadan-season `quranProgress` tile-tap state
- [ ] **Pending, not yet checkable** — Salah streak + on-time rate computed correctly against a fixture week: blocked on Open Question #4 (grace-day number, precise on-time boundary) being resolved first
- [ ] Khushu rating is skippable with no forced default, never shown as a trend/average
- [ ] Zakat calculator (manual-entry v1) produces a correct obligation figure in a non-USD currency from user-entered values
- [ ] Zakat payment-plan progress bar tracks against the fixed haul-anchored total (embedded `payments[]`), never recomputes the obligation itself
- [ ] `zakatObligations.status === 'finalized'` blocks further edits at the API boundary
- [ ] Zikr theme filter (`AdhkarTheme` union) surfaces dhikr across categories without any Dexie schema change
- [ ] Time-triggered zikr windows (morning + evening only for v1) compute off the app's live Fajr/Asr times, not fixed clock times
- [ ] Tasbih visual-pulse feedback works on iOS Safari (no haptics) and Android (haptics + pulse)

### Non-Functional Requirements
- [ ] Every new table's sync behavior matches one of the three documented models explicitly (see Technical Approach), or is registered in `SYNC_POLICY` as `'opt-in'`
- [ ] Zakat data never syncs without explicit separate opt-in, enforced via the shared `syncPolicy` primitive (not a one-off code path)
- [ ] `db.ts` version 8's `.stores()` call repeats all prior tables' definitions, not just the new ones

### Quality Gates
- [ ] Dexie unit tests for every new table (`quranNotes`, `recitationSessions`, `zakatObligations`) following the `usePrayerLog.test.ts` shape, against the concrete schemas specified above
- [ ] Manual DevTools IndexedDB checklist per new table, per `TESTING.md` convention
- [ ] A11y pass: every new gesture interaction has a visible keyboard/focus equivalent

---

## Success Metrics

- **Phase 0a in-app reminder engagement** (opens near a prayer/zikr window that result in an action) — this is the explicit demand signal that gates whether Phase 0a v2 (full background push) gets built at all
- Recitation streak retention (7-day, 30-day) as a leading indicator of year-round (non-Ramadan) engagement
- Zakat calculator completions (validates whether the manual-entry v1 is sufficient, or whether the live-price v2 needs to be prioritized sooner)
- Zikr theme-filter usage vs. category-browse usage (validates whether the content-layer-themes resolution satisfies the "categories like forgiveness/wealth/health" ask, or whether tracked per-theme streaks are actually wanted later)

---

## Dependencies & Prerequisites

- Confirmed Al-Shuraim reciter ID from mp3quran.net before Phase 1 audio work starts
- Licensing sign-off per tafsir source (QUL components) before Phase 1 tafsir-upgrade work ships
- Product-owner sign-off on the Open Questions below, especially: the nav map's Halaqah/Musabaqah placement, the grace-day streak number, and the "Web Push is v1-lean, v2-full-push-deferred" trade-off itself

Removed from this list per scope trim: VAPID/Edge Function setup and a gold/silver price API are no longer Phase 0/Phase 3 prerequisites — both are v2, deferred until their respective v1s validate demand.

---

## Risk Analysis & Mitigation

| Risk | Phase | Mitigation |
|---|---|---|
| Web Push v2 (full background push) still needed but not yet validated as worth building | 0a v2 | Explicit demand-gated Success Metric before committing to VAPID/Edge Function work |
| Content-ID orphaning if a future Hisnul Muslim content swap happens | Future | Automated ID-diff check required at that time — not a Phase 4 concern now that the swap is decoupled |
| Manifest rebrand breaks already-installed icons/names inconsistently across platforms | 0b | Accepted known risk, communicated as a one-time rough edge |
| Users conflate 3 different "streak" definitions across pillars | 1, 2, 4, 5 | Explicit Phase 5 consistency pass; distinct visual language per pillar from the start |
| Zakat boundary-case nisab toggle changes a religious obligation determination | 3 | Framed as a real setting with inline scholarly explainer, never a casual preference switch |
| Zakat sync exception becomes a one-off pattern that's hard to extend to future sensitive data | 3 | Reusable `SYNC_POLICY` primitive registered per table, not Zakat-specific code |
| Intra-Quran confusion between Ramadan-mode panel and year-round streak during Ramadan | 5 | Named explicitly in Phase 5 acceptance criteria, not folded into the general cross-pillar pass |

---

## Resource Requirements

With Phase 0a trimmed to a lean v1 and Phase 0b decoupled from it, the two "foundation" halves can proceed in parallel rather than one blocking sequential gate — reducing the critical path compared to the original bundled Phase 0. Phases 1–4 remain independently schedulable once their respective Phase 0 pieces (0a v1 for reminders, 0b for nav) land.

---

## Future Considerations

- **Web Push v2**: full background push (VAPID, Edge Function, service-worker rewrite, `pushSubscriptions` Supabase table, iOS install-nudge) — build once Phase 0a v1's engagement data shows real demand
- **Zakat currency v2**: live gold/silver price API + FX conversion + staleness banner — build once the manual-entry calculator validates usage
- **Zikr content-source swap**: replacing/expanding the dhikr library from a Hisnul Muslim JSON port (`rn0x/hisn_almuslim_json` or `iotmani/hisnul-muslim`), with its own ID-stability migration plan — decoupled from the Phase 4 theming work in this plan; a separate, later, independently-justified project
- Investment/stock zakat proration and cross-madhhab debt-deduction rules (deferred from Zakat v1 scope)
- Tracked (not just browsed) Zikr themes, if user research shows the content-layer resolution isn't sufficient
- Cross-device Zakat sync (currently local-only-by-default; if built, needs explicit consent-state migration handling per the architecture review — a user who opts in on device A needs a defined discovery path for records on device B)
- Multi-reciter expansion beyond Al-Shuraim, extracting an abstraction only once a second reciter is actually committed
- Zikr push triggers beyond morning/evening (post-prayer ×5, Friday surge) — once the base mechanism is proven
- Arabic Learning and Hadith Mode (already vision-documented in `plans/sabeel-features.md`), nesting naturally under Quran/Zikr once pillar structure exists

---

## Documentation Plan

- Update `plans/sabeel-features.md` to reflect the new 4-pillar structure once phases ship
- Document the `SYNC_POLICY` primitive and the `zakatObligations` immutability-enforcement mechanism in code comments, since neither has an existing precedent in the repo to point to
- Document the Zakat calculator's v1 scope limitations (manual entry, 3 asset categories, nisab standard) in-app, not just in this plan

---

## References & Research

### Internal references
- Dexie schema & versioning: `src/lib/db.ts` (v7, all prior bumps additive)
- Adhkar category union: `src/types/domain.ts:3-12`
- Nav/routes: `src/components/Layout.tsx:10-17`, `src/router.tsx`
- Ramadan scoping root cause: `src/hooks/useRamadanContext.ts`, `src/lib/ramadan-dates.ts` (`getCurrentRamadanYear()` returns `null` outside Ramadan)
- Existing tafsir: `src/lib/api/tafsir.api.ts` (alquran.cloud `en.muyassar`, 7-day TTL cache)
- Existing audio (Alafasy, per-ayah, hardcoded): `src/components/AyahDetailSheet.tsx:18-22`
- Prayer time engine: `src/lib/prayer-times.ts` (wraps `adhan` npm package)
- Three distinct sync models: `src/lib/api/prayer-log.api.ts` (LWW), `src/lib/api/adhkar-sessions.api.ts` (ratchet, no `updatedAt`), `src/lib/api/quran-progress.api.ts` (RPC + batch catch-up, lines 33-61)
- Live production bug: `supabase/migrations/001_initial_schema.sql`, `supabase/migrations/010_prayer_logs_sync.sql` (CHECK constraint missing `laylatul_qadr`)
- Dead code: `src/pages/TrackerPage.tsx` (unrouted)
- PWA shortcuts bug: `vite.config.ts` (shortcuts point at `/quran`/`/adhkar`, actual routes are `/app/quran`/`/app/adhkar`)
- Vibration usage: `src/components/TasbihCounter.tsx`
- Design token precedent: `src/styles/globals.css:4-38` (theme tokens), `:65-159` (`.laylah-mode` pattern, referenced but not extended into a new theming system)
- Embedding precedent for the Zakat payments decision: `QuranCacheRecord.ayahs` array field in `src/lib/db.ts`
- Prior Quran planning context: `plans/feat-quran-completion-celebration-tadabbur-teaser.md`, `plans/quran-surah-juz-rendering.md`, `plans/quran-ux-darkmode-surah-leaderboard.md`
- Product vision baseline: `plans/sabeel-features.md`

### External references
- Web Push iOS support: iOS 16.4+ Home Screen-only requirement, EU DMA instability — [MagicBell PWA iOS guide](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide), [brainhub.eu](https://brainhub.eu/library/pwa-on-ios)
- Periodic Background Sync / Notification Triggers ruled out as cross-platform options — [caniuse](https://caniuse.com/wf-periodic-background-sync), [Chrome for Developers](https://developer.chrome.com/docs/web-platform/notification-triggers)
- Tafsir sources: [QUL — Quranic Universal Library](https://qul.tarteel.ai/resources/tafsir) (per-resource licensing), [UmmahAPI](https://ummahapi.com/tafsir-api)
- Reciter audio: [mp3quran.net API](https://www.mp3quran.net/eng/api), [EveryAyah.com](https://everyayah.com/recitations_ayat.html)
- Nisab methodology & zakatable assets: [Fiqh Council of North America — Zakah on Stocks](https://fiqhcouncil.org/zakah-on-stocks/)
- Gold/silver price APIs (v2 only): [GoldAPI.io](https://www.goldapi.io/), [Gold-API.com](https://gold-api.com/), [goldprice.dev](https://goldprice.dev/)
- Streak/habit UX (forgiveness-based, avoiding punitive design): [medium.com/design-bootcamp — forgiveness not streaks](https://medium.com/design-bootcamp/i-dont-use-streaks-i-use-forgiveness-c013c75db150)
- Adhkar timing basis: [IslamQA — timing of morning/evening adhkar](https://islamqa.info/en/answers/105396/the-time-for-the-adhkaar-of-morning-and-evening)
- Hisnul Muslim open data ports (Future Considerations only): [rn0x/hisn_almuslim_json](https://github.com/rn0x/hisn_almuslim_json), [iotmani/hisnul-muslim](https://github.com/iotmani/hisnul-muslim)
- Vibration API support (Android/Chromium-only, iOS never supported, Firefox dropped Aug 2024): confirmed via framework-docs research fork
- React Router v6 nested layout routes, loaders not recommended for this architecture: [reactrouter.com](https://reactrouter.com/6.30.4/routers/create-browser-router)
- Tailwind v4 safe-area/container-query/theme conventions: [tailwindcss.com/docs](https://tailwindcss.com/docs/padding)

---

## Open Questions Requiring Product-Owner Confirmation

1. **Nav map for Halaqah and Musabaqah** — proposed: link Halaqah from the Quran tab, Musabaqah in an overflow "More" area, both keeping their existing code/routes untouched. Confirm, since both have real active state (RLS-backed group membership, atomic join-by-code) and deserve an explicit decision.
2. **Exact grace-streak numeric rules for Salah and Quran** — proposed "1 auto-grace day per week." Two acceptance criteria are marked pending until this is confirmed.
3. **Precise "on-time" boundary for Salah** — proposed: within the prayer's window (adhan time until the next prayer's adhan time). Confirm or refine (e.g. "within the first third of the window").
4. **Rebrand copy** — "Sabeel - Your Path to Allah" is a placeholder; confirm final tagline before touching `manifest.name`/meta tags.
5. **Web Push v1/v2 split itself** — confirm that a lean in-app-reminder v1 (no backend) is an acceptable first release for Salah/Zikr reminders, with full background push explicitly deferred to a demand-validated v2, rather than building the full stack immediately.
6. **Zakat currency v1/v2 split** — confirm manual-entry-only (no live price fetch) is acceptable for the first Zakat release.
