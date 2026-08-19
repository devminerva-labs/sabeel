# Remaining work — ascending order (smallest/quickest first)

Status audit of everything still open across this session's work (notification system, tafsir fix, Zikr rich supplications) plus a direct check against `plans/sabeel-four-pillar-redesign.md`'s remaining acceptance criteria. Verified against the live codebase just now, not from memory — see file references per item.

## 1. ~~Decide the two open Zikr questions~~ — Done
Ship with just Sayyidul Istighfar as the only `keyDua` (no more added yet). Push notification body now includes the hadith hook ("The Prophet ﷺ called this the master of seeking forgiveness.") instead of staying terse — threaded through `Dhikr.keyDua.reminderBody`, `computeZikrReminder`, and the edge function's `KEY_DUA_REMINDERS`/`findPendingKeyDuaReminder`. Redeployed.

## 2. ~~Run the `send-reminder-push` Deno test for real~~ — Done
Installed Deno via Homebrew, ran `deno test` (7/7 pass) and `deno check` on the whole function (clean) — first real confirmation this typechecks and behaves correctly under Deno, not just hand-reviewed.

## 3. ~~Commit the session's work~~ — Done
Split into 8 logical commits (four-pillar redesign, notifications, Zikr rich supplications, planning docs, plus unrelated pre-existing work: Arabic learning, quiz generation, screenshots/todos). Also untracked `tsconfig.tsbuildinfo` (a build cache artifact that was accidentally committed before). Working tree is clean; all 43 tests still pass.

## 4. Zakat backup opt-in toggle
`useZakatObligation.ts:13` — "Zakat is local-only for now (never auto-synced)... financial [sensitivity]." The original plan (`plans/sabeel-four-pillar-redesign.md`) specified this as **opt-in**, not permanently local-only: "`zakatObligations` is registered `'opt-in'`... with an explicit opt-in toggle in Settings ('Back up Zakat records to my account')." `SettingsPage.tsx` has no such toggle today — the opt-in mechanism was never built, only the "stay local by default" half.

## 5. `voluntaryPrayers` sync gap
`src/hooks/useVoluntaryPrayers.ts` has no matching file in `src/lib/api/` (confirmed — `ls src/lib/api/` has no `voluntary-prayers.api.ts`). The original plan flagged this as a decision needed: "`voluntaryPrayers` currently has a `syncedAt` field but no `.api.ts` sync implementation — either wire it up matching model #1, or remove the unused field." Still undecided.

## 6. Old-route redirects
`router.tsx` has no redirect/fallback handling for pre-redesign routes — anyone with an old bookmark (e.g. to the deleted `DashboardPage`/`TrackerPage`) now hits the generic "Page not found" `RouteErrorFallback` instead of landing somewhere useful. Needs: identify what the actual old routes were, add redirects to their new nested-nav equivalents.

## 7. End-to-end push notification verification
Everything's been verified piece-by-piece this session (service worker registers and activates, Edge Function auth returns 401 correctly, migrations applied, cron scheduled every 5 min) but never as one real loop — no signed-in user has actually tapped "Enable notifications" and received a live push on a device. This is the one gap between "should work" and "confirmed works."

## 8. Confirm Salah on-time window + streak grace-day number
`src/lib/salah-streak.ts:3-8` — `ON_TIME_WINDOW_MS = 2 hours` is explicitly commented as "still an open product question... a reasonable v1 proxy, not the final definition." The grace-based streak logic itself is implemented and tested; only the specific numbers (on-time boundary, grace days per week) were never product-confirmed.

## 9. Al-Shuraim reciter swap
`AyahDetailSheet.tsx:7-11`, `QuranReader.tsx:11` — both still play Alafasy, honestly labeled ("Mishary Al-Afasy"), not Al-Shuraim as the original plan specified. Blocked on the same unresolved research item noted back then: "confirm the exact reciter ID via mp3quran.net's `/api/v3/reciters?language=en` before implementation." Needs that lookup, then a small swap (the plan already decided against building a reciter abstraction — just hardcode the new ID inline, matching the existing precedent).

## 10. Next Zikr content batch
Explicitly deferred by `plans/feat-zikr-rich-supplications.md`'s plan review: waking up, entering/leaving the home, travel departure, seeing something pleasing/displeasing, anger. Each needs the same hadith-verification rigor as Sayyidul Istighfar (collection + reference number, cross-checked) before it can ship — this is the reason it was split into its own follow-up rather than bundled with the first `keyDua`/`context` field rollout.

## 11. Phase 5 polish pass
The broadest, least-scoped item — from `plans/sabeel-four-pillar-redesign.md` Phase 5, not started:
- Verify the "streak" visual language reads as genuinely distinct across Quran (habit), Salah (fard + on-time), and Zikr (time-windowed) — not just three copies of the same widget
- Specifically verify the Ramadan-mode panel and the year-round Quran recitation streak don't confuse each other when both are visible during Ramadan
- Full accessibility pass on gesture-based interactions (swipe-to-dismiss, pull-to-refresh) — every gesture needs a visible, focusable, keyboard-operable equivalent

This one needs its own scoping pass before it's actionable — "polish" isn't a task, it's a category.

## References
- `plans/sabeel-four-pillar-redesign.md` — parent plan, source of items 4, 5, 8, 9, 11
- `plans/feat-zikr-rich-supplications.md` — source of items 1, 10
- Verified directly against the codebase this session: `src/lib/salah-streak.ts`, `src/hooks/useVoluntaryPrayers.ts`, `src/lib/api/` (directory listing), `src/hooks/useZakatObligation.ts`, `src/pages/SettingsPage.tsx`, `src/router.tsx`, `src/components/AyahDetailSheet.tsx`, `src/components/QuranReader.tsx`, `src/styles/globals.css` (safe-area-pb — confirmed already correctly implemented, not an open item), `supabase/migrations/*.sql` (no `laylatul_qadr` references found — the feature was removed rather than needing a constraint fix, so that item from the original plan is moot, not open)
