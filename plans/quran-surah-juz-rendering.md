# Quran Rendering: Surah Mode vs Juz Mode

## Current Problem

The app currently only supports **Juz-based rendering**. When a user clicks on a Surah from the Surah list, it opens the Juz that contains that Surah's starting verse - not the complete Surah itself.

## Required Changes

### 1. New Data File: `src/content/quran-structure.ts`

Contains complete Quran structure data:
- Verse counts for all 114 surahs
- Which surahs belong to each juz
- Verse ranges for surahs within juz boundaries

### 2. API Layer Changes: `src/lib/api/quran.api.ts`

Add new function to fetch a complete Surah:
```typescript
export async function fetchSurahFromAPI(surahNumber: number): Promise<QuranCacheRecord['ayahs']>
```

The API endpoint: `GET /verses/by_chapter/{surahNumber}`

### 3. Database Layer Changes: `src/lib/db.ts`

Add new table for Surah cache:
```typescript
surahCache!: Table<SurahCacheRecord>

interface SurahCacheRecord {
  surahNumber: number  // 1-114, PK
  ayahs: Array<...>
  fetchedAt: string
  schemaVersion: number
}
```

### 4. Hook Changes: `src/hooks/useQuranReader.ts`

Modify to support both modes:
```typescript
interface UseQuranReaderJuzMode {
  mode: 'juz'
  juzNumber: number
}

interface UseQuranReaderSurahMode {
  mode: 'surah'
  surahNumber: number
}

type UseQuranReaderProps = UseQuranReaderJuzMode | UseQuranReaderSurahMode

export function useQuranReader(props: UseQuranReaderProps)
```

### 5. Component Changes: `src/components/QuranReader.tsx`

Modify props to accept either juz or surah mode:
```typescript
interface QuranReaderJuzProps {
  mode: 'juz'
  juzNumber: number
  targetSurah?: number  // Optional: jump to specific surah within juz
}

interface QuranReaderSurahProps {
  mode: 'surah'
  surahNumber: number
}

type QuranReaderProps = QuranReaderJuzProps | QuranReaderSurahProps
```

### 6. Page Changes: `src/pages/QuranPage.tsx`

Update navigation state to track which mode we're in:
```typescript
type ReaderMode = 
  | { type: 'juz'; juzNumber: number; targetSurah?: number }
  | { type: 'surah'; surahNumber: number }

const [readerMode, setReaderMode] = useState<ReaderMode | null>(null)
```

Update `SurahList` click handler to open in Surah mode instead of Juz mode.

## Data Reference

### Surah Verse Counts (114 Surahs)
```
1:7, 2:286, 3:200, 4:176, 5:120, 6:165, 7:206, 8:75, 9:129, 10:109,
11:123, 12:111, 13:43, 14:52, 15:99, 16:128, 17:111, 18:110, 19:98, 20:135,
21:112, 22:78, 23:118, 24:64, 25:77, 26:227, 27:93, 28:88, 29:69, 30:60,
31:34, 32:30, 33:73, 34:54, 35:45, 36:83, 37:182, 38:88, 39:75, 40:85,
41:54, 42:53, 43:89, 44:59, 45:37, 46:35, 47:38, 48:29, 49:18, 50:45,
51:60, 52:49, 53:62, 54:55, 55:78, 56:96, 57:29, 58:22, 59:24, 60:13,
61:14, 62:11, 63:11, 64:18, 65:12, 66:12, 67:30, 68:52, 69:52, 70:44,
71:28, 72:28, 73:20, 74:56, 75:40, 76:31, 77:50, 78:40, 79:46, 80:42,
81:29, 82:19, 83:36, 84:25, 85:22, 86:17, 87:19, 88:26, 89:30, 90:20,
91:15, 92:21, 93:11, 94:8, 95:8, 96:19, 97:5, 98:8, 99:8, 100:11,
101:11, 102:8, 103:3, 104:9, 105:5, 106:4, 107:7, 108:3, 109:6, 110:3,
111:5, 112:4, 113:5, 114:6
```

### Juz Structure (30 Juz)
See research data for complete mapping.

## User Experience Flow

### Juz Mode Flow:
1. User clicks "By Juz" tab
2. User taps/holds on a Juz number
3. `QuranReader` opens with `mode: 'juz', juzNumber: N`
4. Shows all verses in that Juz, paginated

### Surah Mode Flow:
1. User clicks "By Surah" tab
2. User searches/taps on a Surah name
3. `QuranReader` opens with `mode: 'surah', surahNumber: N`
4. Shows all verses in that Surah, paginated
5. Header shows Surah name, not "Juz N"

## Acceptance Criteria

- [ ] Clicking a Surah from Surah list shows complete Surah with its own pagination
- [ ] Clicking a Juz from Juz list shows complete Juz with its own pagination
- [ ] Surah mode displays correct total page count for that surah
- [ ] Juz mode displays correct total page count for that juz
- [ ] Bismillah handling is correct in both modes
- [ ] Audio playback works in both modes (plays current surah)
- [ ] Bookmarks work in both modes
- [ ] Offline caching works for both Juz and Surah data
