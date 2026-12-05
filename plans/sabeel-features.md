# Sabeel — Feature Reference Document

A comprehensive description of every feature in Sabeel, its purpose, how it works, and where it lives in the codebase.

---

## What is Sabeel?

Sabeel (سبيل — Arabic for "path" or "way") is a mobile-first, offline-capable Islamic companion app. It was built to help Muslims strengthen their ibadah throughout the Islamic year — beginning with Ramadan and expanding to a year-round guide.

**Tech stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Dexie (IndexedDB), Supabase (optional), TanStack Query, PWA.

---

## Current Features

---

### 1. Ramadan Dashboard

**Route:** `/app` (index)
**File:** `src/pages/DashboardPage.tsx`

The central hub of the app during Ramadan. Gives the user a high-level view of their spiritual progress for the day and the month.

**What it shows:**
- **Bismillah header** — Arabic calligraphy at the top
- **Day counter** — "Day X of Ramadan" when in Ramadan
- **Progress ring** — how many of the 30 juz have been completed this Ramadan; displays the Khatm complete card once all 30 are done
- **Catch-up message** — whether the user is on track, ahead, or behind to complete the Quran by Eid; turns green when on track, amber when behind
- **Prayers today** — count of the 5 daily prayers logged today (X/5)
- **Adhkar today** — count of the 9 adhkar categories completed today (X/9)
- **Continue Reading card** — the last juz the user was reading, with page number and surah name; taps straight into the Quran reader at that juz
- **Quick action grid** — tiles linking to Quran, Prayer, Adhkar
- **Stories + Halaqah links** — secondary navigation to content pages

**Outside Ramadan (current behaviour):** Shows "Ramadan has not started yet" and an empty progress ring. The prayers/adhkar stats and continue reading card still show.

**Outside Ramadan (planned behaviour):** Shows the Islamic Month Banner (see Year-Round Companion feature).

**Laylatul Qadr integration:** During the last 10 nights, the `LaylatulQadrBanner` component appears above the progress ring and the `laylah-mode` CSS theme is applied to the entire app.

**PWA install prompt:** If the app can be installed (browser exposes the install API), a banner appears at the top offering the user to install Sabeel for quick access.

---

### 2. Quran Tracker — Juz Mode

**Route:** `/app/quran` (default view)
**File:** `src/pages/QuranPage.tsx`, `src/hooks/useQuranProgress.ts`

Tracks progress through the 30 juz of the Quran during Ramadan.

**How it works:**
- A 5-column grid of 30 tiles, one per juz
- Each tile has three states: not started (grey), in progress (amber), completed (green)
- **Tap** to cycle the status: not started → in progress → completed → not started
- **Long press (500ms)** to open the Quran reader for that juz
- Progress is stored in Dexie (IndexedDB) keyed to the Ramadan year and user ID
- If Supabase is configured, progress syncs to the cloud on sign-in

**Catch-up calculation:** Given today's Ramadan day number and the number of juz completed, the app calculates how many juz per day the user needs to complete the Quran by day 30. This appears as a status message above the grid.

**Completion celebration:** When the 30th juz is marked complete, a `QuranCompletionModal` appears exactly once (guarded by localStorage keyed to the Ramadan year). It shows:
- The Quran completion du'a in Arabic with transliteration and translation
- A "What's next" section introducing Tadabbur (pondering) as the next phase of the journey
- A "Surah Reflection — coming soon" badge

---

### 3. Quran Tracker — Surah Mode

**Route:** `/app/quran` (toggle to "By Surah")
**File:** `src/pages/QuranPage.tsx`, `src/hooks/useSurahProgress.ts`

Tracks progress through all 114 surahs of the Quran.

**How it works:**
- A list of all 114 surahs with their Arabic name, English name, verse count, and revelation type (Meccan/Medinan)
- Each surah can be tapped to cycle status (not started → completed)
- Long press opens the surah in the Quran reader
- Progress stored in Dexie keyed to the Ramadan year
- Separate from Juz mode — a user can track both simultaneously

**View toggle:** A segmented control at the top of the Quran page switches between "By Juz" and "By Surah". Both views share the same page.

---

### 4. Quran Reader

**Route:** Opens inline within `/app/quran` (replaces the grid view)
**File:** `src/components/QuranReader.tsx`

A full Quran reader that fetches and displays Arabic text with translations.

**Two modes:**
- **Juz mode:** Shows all ayahs for a specific juz (1–30), split by surah
- **Surah mode:** Shows all ayahs for a specific surah (1–114)

**Features:**
- Arabic text rendered with the Amiri Quran font at large size
- English translation below each ayah
- Surah headers with name, verse count, and revelation type
- **Auto-tracking:** When the user begins reading (scrolls past first ayah), the juz is automatically marked "in progress." When they reach the end, it is automatically marked "completed." A toast notification confirms the status change.
- **Offline caching:** Quran data is fetched from api.quran.com and cached in Dexie (IndexedDB). Once cached, juz are available with no network connection.
- **Download for offline:** A button in the reader downloads and caches all 30 juz at once with a progress bar.
- Navigation: "← Back" returns to the grid/surah list without losing scroll position.

**Audio considerations:** The reader does not currently have audio playback (planned).

---

### 5. Prayer Tracker

**Route:** `/app/prayer`
**File:** `src/pages/PrayerPage.tsx`, `src/hooks/usePrayerLog.ts`

Tracks the five daily fard prayers and voluntary (nafl) prayers.

**Fard prayer tracking:**
- Five buttons for Fajr, Dhuhr, Asr, Maghrib, Isha
- Each toggles between prayed (green) and not prayed (grey) for today
- Automatically resets at midnight (new day detected)
- Count shown on the Dashboard ("X/5 today")
- Prayer log stored in Dexie keyed to date and prayer name

**Voluntary prayer tracking:**
- Tracks Sunnah rawatib prayers (before/after fard), Duha, Tahajjud, Witr, and Taraweeh
- Each voluntary prayer has a button to mark it complete for today

**Prayer times:** Displays the five daily prayer times calculated using the `adhan` library based on the user's location and calculation method. Location is requested from the browser; calculation method can be changed in Settings.

---

### 6. Adhkar (Daily Remembrance)

**Route:** `/app/adhkar`
**File:** `src/pages/AdhkarPage.tsx`, `src/components/AdhkarSession.tsx`

Guides users through the daily adhkar (prescribed dhikr and du'a from the Quran and Sunnah).

**9 categories:**
1. Morning (Sabah)
2. Evening (Masa')
3. After Prayer
4. Before Sleep
5. Before Eating
6. Home (entering/leaving)
7. Quran Du'a (supplications from the Quran)
8. Anxiety (dhikr and du'a for times of stress or worry)
9. Laylatul Qadr (special adhkar for the last 10 nights — only shown during that period)

**How it works:**
- The category list shows which have been completed today (green checkmark + timestamp)
- Tapping a category opens a session: the adhkar for that category one by one
- Each dhikr card shows: Arabic text, transliteration, English translation, source, and the number of repetitions
- The user taps a counter button to count each repetition; the card advances when the count is complete
- Once all adhkar in a category are completed, the session is marked done for today
- Sessions stored in Dexie keyed to date and category
- Dashboard counter updates live as sessions are completed

**Content:** Each dhikr has Arabic text, transliteration, translation, source citation (with hadith grading), repetition count, and a virtue statement. All content is in `src/content/adhkar-data.ts`.

---

### 7. Stories of the Prophets

**Route:** `/app/prophets`
**File:** `src/pages/ProphetStoriesPage.tsx`

A content library of the stories of the prophets mentioned in the Quran, with video series from scholarly sources.

**Two content types:**

**Written stories:**
- Stories for: Adam, Nuh, Ibrahim, Isma'il, Ishaq, Yusuf, Musa, Dawud, Sulayman, Isa, and Muhammad ﷺ
- Each story has: the prophet's name (Arabic + English), a summary, relevant surahs, detailed narrative sections, and a Ramadan lesson
- Content in `src/content/prophets-data.ts`

**Video series (Mufti Ismail Menk):**
- Full "Stories of the Prophets" video series by Mufti Ismail Menk
- Videos organised by prophet; each has: title, YouTube URL, episode number, topic, channel
- Displayed as cards that open the video in the browser/YouTube app
- Content in `src/content/prophets-videos.ts`

**No login required.** This is a purely read-only content page.

---

### 8. Halaqah (Study Circle)

**Route:** `/app/halaqah`
**File:** `src/pages/HalaqahPage.tsx`

A social feature for study groups. Allows users to join a named study circle and see a leaderboard of Quran progress among members.

**How it works:**
- Users can create or join a Halaqah using a join code
- Each member has a nickname within the Halaqah
- The leaderboard shows all members and their completed juz count (from `quranProgress`)
- Progress is synced via Supabase — this feature requires a signed-in account

**Current state:** Functional but minimal. The leaderboard updates in real time as members mark juz complete.

**Requires:** Supabase environment variables and an authenticated session.

---

### 9. Laylatul Qadr Page

**Route:** `/app/laylah`
**File:** `src/pages/LaylatulQadrPage.tsx`

A dedicated guide for the last 10 nights of Ramadan, focused on helping users maximise Laylatul Qadr.

**Content sections:**
- **Du'as for Laylatul Qadr:** The primary du'a ("Allahumma innaka 'afuwwun...") in Arabic with transliteration and translation, plus additional du'as
- **Hadiths:** The key hadiths about Laylatul Qadr's value and how to seek it
- **Surahs to recite:** Al-Qadr, Al-Baqarah, and other recommended surahs with the reason for each
- **Checklist:** A personal tracker for acts of worship across the last 10 nights (i'tikaf, tarawih, Quran, charity, du'a, etc.)

**Night checklist:** The user can tick off acts of worship for each night. State is stored in localStorage (not Dexie) as it is lightweight and session-based.

**Content:** All du'as, hadiths, and surah data are in `src/lib/laylatul-qadr-data.ts`.

---

### 10. Laylatul Qadr Mode

**Trigger:** Automatic — activates at Maghrib time during the last 10 nights of Ramadan (day 21+)
**File:** `src/pages/DashboardPage.tsx` (activation logic), `src/styles/globals.css` (theme)

A special visual theme that transforms the entire app during the last 10 nights.

**What changes:**
- The `laylah-mode` CSS class is added to `<html>`
- All background colours shift to deep navy/indigo tones
- A CSS-animated star-field appears on the page background
- The `LaylatulQadrBanner` appears on the Dashboard

**Timing:** The theme activates at Maghrib time (calculated using the `adhan` library with the user's location). It deactivates when leaving the Dashboard or at the end of the 10 nights. A `setTimeout` ensures the theme turns on at Maghrib without requiring a page reload.

**Adhkar integration:** The "Laylatul Qadr" adhkar category (special du'as and dhikr for these nights) becomes visible in the Adhkar page.

---

### 11. Laylatul Qadr Banner

**Component:** `src/components/LaylatulQadrBanner.tsx`
**Shown:** On the Dashboard during Ramadan days 21–30

A contextual banner on the Dashboard that provides a countdown and summary for the blessed nights.

**Content:**
- Night number within the last 10 (e.g., "Night 5 of the Last 10")
- A brief reminder of Laylatul Qadr's value
- A call to action (seek it tonight)
- Link to the full Laylatul Qadr page

---

### 12. Quran Completion Modal

**Component:** `src/components/QuranCompletionModal.tsx`
**Trigger:** Fires exactly once when `completedCount` reaches 30, guarded by `localStorage` key `sabeel-khatm-seen-{year}`

A celebration bottom-sheet modal shown when the user completes all 30 juz.

**Content:**
- Celebration du'a in Arabic: اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً
- Transliteration and translation
- A du'a for the recitation to be accepted
- "What's next" section — introduction to Tadabbur (pondering the Quran)
- Verse on tadabbur: Sūrah Ṣād 38:29
- "Surah Reflection — Coming Soon" badge (teases future feature)
- "Alhamdulillah" dismiss button

**Dashboard Khatm banner:** After dismissal, the Dashboard shows a persistent "Masha'Allah — Khatm complete" card in place of the catch-up banner.

---

### 13. Authentication (Optional)

**Routes:** `/login`, `/auth/callback`
**Files:** `src/pages/LoginPage.tsx`, `src/pages/AuthCallbackPage.tsx`, `src/hooks/useAuth.ts`

Supabase-based authentication. Entirely optional — the app is fully functional without signing in (all data stays local in Dexie).

**Sign-in methods:**
- **Magic link** — user enters email, receives a one-time login link
- **Google OAuth** — one-tap sign-in with a Google account

**What auth unlocks:**
- Cloud sync of Quran progress, prayer logs, and adhkar sessions across devices
- Halaqah membership (leaderboard requires server-side data)
- Profile creation (display name stored in Supabase)

**Architecture:** `useAuth` is a module-level singleton using `useSyncExternalStore`. A single `onAuthStateChange` subscription is created once when the module loads — not per component — preventing the parallel refresh token bug that caused random sign-outs on iOS PWA.

**Offline behaviour:** If Supabase is unavailable or the user is not signed in, all progress is still saved locally in Dexie. Sync happens in the background when connectivity and auth are both available.

---

### 14. Settings

**Route:** `/app/settings`
**File:** `src/pages/SettingsPage.tsx`

User preferences and account management.

**Settings available:**
- **Account:** Sign in / Sign out; shows current user email when signed in
- **Theme:** Light mode / Dark mode / System preference toggle
- **Prayer calculation method:** Choose from standard methods (MWL, ISNA, Egypt, Makkah, Karachi, Tehran, Shia) — affects prayer times displayed throughout the app

---

### 15. Dark Mode

**File:** `src/hooks/useTheme.ts`, `src/styles/globals.css`

Full dark mode support throughout the app.

**Three states:** Light, Dark, System (follows OS preference).

**Implementation:** A module-level singleton (same pattern as `useAuth`) that applies a `.dark` class to `<html>`. The theme is stored in `localStorage` and applied immediately on mount to prevent flash of wrong theme. System preference is tracked with `window.matchMedia('prefers-color-scheme: dark')`.

**CSS:** All colours are defined as Tailwind CSS v4 CSS custom properties in `src/styles/globals.css`. The `.dark` class overrides all colour tokens.

---

### 16. PWA (Installable App)

**File:** `vite.config.ts` (Workbox config), `public/manifest.webmanifest`

Sabeel is a Progressive Web App — installable on the home screen of any mobile device.

**Capabilities:**
- **Installable:** The browser shows an install prompt which is exposed via `usePWAInstall` hook and surfaced as a banner on the Dashboard
- **Offline-first:** All app shell (HTML, CSS, JS) is precached by Workbox on first load. The Quran text is cached in Dexie on demand. The app works fully offline after first load.
- **Service worker:** Managed by `vite-plugin-pwa`. Handles all static asset caching with the `CacheFirst` strategy.

---

### 17. Offline Indicator

**Component:** `src/components/OfflineIndicator.tsx`

A subtle banner that appears when the device has no network connectivity. Used in the Quran reader to inform users that Quran data from the network is unavailable (cached data still works).

---

### 18. Continue Reading Bookmark

**Hook:** `src/hooks/useLastReadingBookmark.ts`
**Storage:** Dexie `readingBookmarks` table

Automatically saves the user's last reading position in the Quran reader.

**How it works:**
- When the user opens a juz in the reader, the juz number and current page are saved as a bookmark
- On the Dashboard and Quran page, a "Continue Reading" card shows the last juz and page
- Tapping it resumes reading at that juz (not page-level within the reader yet)

---

## Future Features

> **Lifecycle:** Features live here until they are fully shipped. Once built and merged to main, they are moved up to the **Current Features** section above with their route, file paths, and implementation details filled in.

---

### 19. Islamic Year-Round Companion — 12 Months Mode

**Plan:** `plans/feat-islamic-year-round-companion.md`
**Status:** Planned — ready to implement

Transforms Sabeel from a Ramadan-only guide into a year-round Islamic companion. Every month, the app detects the current Hijri month and gives the user tailored ibadah guidance, key dates, historical highlights, and motivating hadith — keeping them spiritually engaged and growing all 12 months of the year.

**The problem it solves:** Right now, for 11 months of the year, the Dashboard shows "Ramadan has not started yet" — nothing useful. This feature fills that gap completely.

**Core additions:**
- `@tabby_ai/hijri-converter` — Umm al-Qura Hijri date library (11.4 kB, offline-safe)
- `src/lib/hijri-date.ts` — thin wrapper: Gregorian → Hijri month (1–12)
- `src/hooks/useHijriDate.ts` — hook that recomputes at midnight (mirrors `useRamadanContext`)
- `src/content/islamic-months-data.ts` — full content for all 12 months (static TypeScript)
- `IslamicMonthBanner` — compact Dashboard card showing the current month and its primary ibadah
- `DhulHijjahBanner` — special top card during Dhul Hijjah days 1–9 (mirrors `LaylatulQadrBanner`)
- `IslamicCalendarPage` at `/app/calendar` — full month detail: hadith, key dates, ibadah accordion
- `ibadahLogs` Dexie table (v8) — tracks month-specific ibadah completion year-round
- Rebranding: "Sabeel - Ramadan Companion" → "Sabeel - Your Islamic Guide"

**Month-specific guidance (authoritative content):**

| Month | Sacred? | Specific Ibadah |
|-------|---------|-----------------|
| Muharram | YES | Fast 9th+10th (Ashura) |
| Safar | No | General worship; reject superstition |
| Rabi' al-Awwal | No | Salawat; study Seerah; fast Mondays |
| Rabi' al-Thani | No | Istiqamah; general worship |
| Jumada al-Awwal | No | General worship; charity |
| Jumada al-Thani | No | General worship; prepare heart |
| Rajab | YES | Istighfar; du'a of Rajab; Ramadan prep |
| Sha'ban | No | Abundant fasting; Laylat al-Bara'ah (15th) |
| Ramadan | — | Handled by existing Ramadan feature |
| Shawwal | No | Six voluntary fasts; maintain Ramadan habits |
| Dhul Qa'dah | YES | Umrah; Hajj preparation; tawbah |
| Dhul Hijjah | YES | Best 10 days; fast 1–9; Arafah fast; Qurbani |

**General ibadah tracked every month** (for months with no specific prescribed acts):
Five daily prayers, voluntary prayers (Duha, Tahajjud, rawatib), daily Quran wird, morning/evening adhkar, fasting the White Days (13th/14th/15th), fasting Mondays and Thursdays, sadaqah.

---

### 20. Hadith Mode

**Status:** Vision defined — needs research and detailed planning

A dedicated section of Sabeel for exploring, studying, and bookmarking hadith. The goal is to build a companion to the Quran reader that gives users direct access to the prophetic tradition — not just hadith cited within other features (adhkar sources, month guidance) but a full browseable and searchable hadith library.

**The vision:**

Muslims regularly need to look up hadith by topic, by collection, or by keyword. Existing tools (sunnah.com, hadithDB) are excellent references but they are reference sites — not companions. Sabeel's Hadith Mode would be personal: the user builds a relationship with the hadith through their daily ibadah journey, not just searches when they need to look something up.

**Core features envisioned:**

- **Browse by collection:** Sahih Bukhari, Sahih Muslim, Sunan Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah, Muwatta Malik
- **Browse by topic/chapter (Kitab):** Each collection organised by its original chapter structure (Book of Fasting, Book of Prayer, Book of Purification, etc.)
- **Hadith of the Day:** A single curated hadith shown on the Dashboard each day — rotating through the great hadith of the Sunnah systematically
- **Bookmarks:** Save any hadith to a personal collection; bookmarks stored in Dexie
- **Search:** Full-text search across hadith content (offline, pre-indexed)
- **Arabic + Translation:** Each hadith displayed with original Arabic, transliteration (optional), and English translation
- **Chain and grading:** Isnad summary and grading (Sahih, Hasan, Da'if) shown for each hadith
- **Thematic collections:** Curated sets of hadith around spiritual themes — patience (sabr), gratitude (shukr), sincerity (ikhlas), death and akhirah, love for the Prophet ﷺ
- **Link to month guidance:** When browsing Month Mode, hadith cited there are tappable and open the full hadith in Hadith Mode

**Data source options (to be researched):**
- sunnah.com API (HadithAPI) — REST API with English translations, grading, and full chain data
- hadith.json — open-source offline hadith dataset in JSON (could be bundled or fetched once and cached in Dexie)
- CDN-hosted pre-built hadith database — fetched on first use, stored in Dexie, fully offline thereafter

**Scale consideration:** The Six Books contain approximately 20,000+ hadith in total. This cannot be bundled as TypeScript (too large). The right approach is: fetch the dataset once over the network, store it in Dexie (IndexedDB), and serve fully offline thereafter — the same pattern used for the Quran text cache.

**Research needed before planning:** How to structure 20,000+ hadith in Dexie for efficient topic browsing and full-text search; which API or dataset to use; whether to index all six books or start with a curated subset.

---

### 21. Arabic Learning — From Zero to Intermediate

**Status:** Vision defined — needs research and detailed planning

A structured Arabic learning journey built into Sabeel that takes a user from no knowledge of Arabic all the way to the intermediate level — able to read the Quran without full reliance on translation, understand the language of the adhkar they are reciting, and follow basic Arabic speech and lectures.

**The problem it solves:**

The Quran, the Sunnah, and the adhkar are all in Arabic. Every Muslim who reads a translation is one step removed from the word of Allah. The single most transformative Islamic education investment a Muslim can make is learning Arabic. Yet Arabic learning apps (Duolingo, Rosetta Stone, Pimsleur) treat Arabic as any other language — without connection to the Quran, the hadith, or the spiritual dimension. No app combines serious language learning with the Islamic context in which the Arabic will actually be used.

Sabeel is uniquely positioned to do this because the user is already engaging with Arabic every day through the Quran reader, the adhkar, and the du'as. The learning should be woven into what they already do.

**Learning pathway — from zero to intermediate:**

**Level 1 — The Arabic Alphabet (Foundation)**
- 28 letters: name, shape, pronunciation
- Letters in isolation, at start, middle, and end of words
- Short vowels (harakat): fatha, kasra, damma
- Long vowels: alif, waw, ya
- Sukun, shadda, tanwin
- Goal: read any Arabic word slowly (even without understanding it)
- Content: fully offline, static TypeScript — letter tables, audio pronunciation, writing exercises

**Level 2 — Quranic Vocabulary (Quran Arabic)**
- The 100 most frequent words in the Quran cover ~50% of all occurrences
- The 500 most frequent cover ~75%
- Learning these core words first means the user begins to understand actual Quran passages immediately
- Vocabulary presented in their Quranic context — each word shown in the ayah it appears in
- Method: spaced repetition flashcards (learn → review → master)

**Level 3 — Morphology Basics (Patterns)**
- Arabic words are built from 3-letter roots — understanding the root system unlocks vocabulary rapidly
- Core verb forms: past tense (fi'l madi), present tense (fi'l mudari'), command (amr)
- Basic noun patterns: fa'il (doer), maf'ul (object), masdar (verbal noun)
- Dual and plural patterns
- Goal: look at an unknown word and recognise its root, guess its meaning family

**Level 4 — Grammar Essentials (Nahw)**
- The three case endings: rafa', nasb, jarr (ضمة، فتحة، كسرة)
- Definite vs indefinite (al- prefix)
- Sentence structure: verbal sentence (fi'liyya) vs nominal sentence (ismiyya)
- Particles: fi (in), ila (to), min (from), ala (on), bi (with)
- Attached pronouns: hu, ha, hum, na, ka, kum
- Goal: parse a simple Quranic ayah grammatically

**Level 5 — Conversational Arabic (Speaking and Listening)**
- Core phrases for everyday communication
- Numbers, greetings, family terms, everyday objects
- Short conversations: introductions, directions, shopping, time
- Islamic conversational expressions: Alhamdulillah in context, Ma sha Allah, Insha Allah, Jazak Allah khayr, etc.
- Listening exercises: short audio clips of native speakers at slow pace
- Goal: hold a basic conversation in Arabic; understand simple spoken Arabic

**Intermediate milestone — what the user can do:**
- Read the Quran and understand 60–70% of words without translation
- Follow the meaning of the adhkar they recite
- Understand short Islamic lectures in Arabic (with some gaps)
- Read Arabic text slowly with a dictionary for unknown words
- Hold a simple conversation in Arabic

**Learning design principles:**

- **Islamic context first:** Every example sentence, every vocabulary word, every grammar rule is illustrated with Quranic ayahs, hadith, or adhkar — never random secular examples
- **Spaced repetition:** Flashcard system where words/concepts reappear at increasing intervals as they are mastered (proven most effective for vocabulary retention)
- **Short daily sessions:** 5–10 minutes per day, every day — integrated naturally into the user's existing Sabeel habit
- **No internet required:** All lesson content bundled in TypeScript/JSON; audio files cached; progress in Dexie
- **Gamified milestones:** Letter mastered, first 50 words learned, first 100 words, first ayah understood — celebrated with the same celebration-modal pattern used for Quran khatm
- **Woven into existing features:** When the user reads an ayah in the Quran reader, a "Learn this word" button taps into the vocabulary system. When reciting adhkar, tapping a word shows its root and meaning.

**Technical considerations (to be researched):**
- Spaced repetition algorithm: SM-2 (Anki algorithm) is open source and implementable in TypeScript
- Audio storage: ~10–15 MB for all letter and word pronunciation audio — feasible for IndexedDB storage
- Lesson content: structured JSON/TypeScript lessons for each level, approximately 500–800 individual lesson items total
- Progress schema: a `learningProgress` Dexie table tracking each card's interval, ease factor, next review date, and mastery level
- Arabic keyboard support: for typing exercises, a soft Arabic keyboard component or integration with the device's Arabic keyboard

**Research needed before planning:** Best spaced repetition implementation for React/TypeScript; how to structure progressive curriculum so it feels like a journey rather than a course; audio source for Arabic letter and word pronunciation; existing open-source Quranic vocabulary datasets (frequency lists, root data).

---

### 22. Tadabbur — Surah Reflection

**Teased in:** `QuranCompletionModal`, Dashboard Khatm banner
**Status:** Vision defined — not yet planned in detail

A feature that guides users through a deep reflection (tadabbur) on every surah of the Quran — its themes, historical context, key lessons, and call to the heart. This is the post-Khatm journey: having recited the Quran, the user now begins to truly understand and ponder it.

**Planned content per surah:**
- Core theme (1–2 sentences)
- Key ayah for reflection with commentary
- A reflection question to sit with
- Occasion of revelation (asbab al-nuzul)
- Meccan or Medinan context and what that means for the surah's tone
- Practical lesson for daily life
- Connection to other surahs (thematic links)

---

### 23. Quran Audio Recitation

**Status:** Not yet planned in detail

Audio recitation in the Quran reader — tap any ayah to hear it recited by a qualified qari. Multiple reciters to choose from (e.g. Mishary Rashid Al-Afasy, Abdul Basit Abd us-Samad, Mahmoud Khalil Al-Husary).

**Source:** api.quran.com provides audio endpoints per ayah and per surah with multiple reciters.

**Offline strategy:** Download audio for a full juz or surah on demand, cached in IndexedDB alongside the text. A "Download for offline" button similar to the existing Quran text download.

---

## Architecture Principles

These principles govern all feature development in Sabeel:

1. **Offline-first:** Every feature must work without network connectivity. Static content is bundled in TypeScript; dynamic user data lives in Dexie (IndexedDB); Supabase is a sync layer, not a dependency.

2. **Auth-optional:** No feature should be gated behind a login for its core functionality. Auth is additive (enables sync and social features), never required.

3. **Content in TypeScript:** Static Islamic content (adhkar, juz data, surah data, month data) lives as typed TypeScript `const` exports in `src/content/`. This gives TypeScript validation, tree-shaking, and zero network cost.

4. **Mobile-first, minimal UI:** All UI is designed for a phone screen in portrait mode. No complex desktop layouts. Tailwind utility classes with a hand-crafted design token system in `globals.css`.

5. **Accuracy over completeness:** Islamic content must be traceable to Sahih sources. Where scholarly disagreement exists, it is acknowledged rather than adjudicated. No fabricated or very weak hadith presented as established practice.

6. **No unnecessary dependencies:** The codebase deliberately excludes i18n libraries, animation libraries, state management libraries, and most utility libraries. Every dependency must justify its bundle cost.
