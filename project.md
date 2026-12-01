so my agent is all out of token, i'm gonna have to resort to you

if you need something, like maybe details on what this file looks like, you can ask me to give them to you

and if the solution needs me to replace something, point out in what file (e.g. src/app.css), and which codeblock i need to replace (preferably with a unique keyword i can easily ctrl+f that won't appear twice)

on my agent's dying breath, it shoots out this:

# WiraXP (`wiraxp`) — Project Overview for LLMs

> **WiraXP** is a client-side **Windows XP-inspired interactive desktop simulation** built with SvelteKit 3, Svelte 5 (Runes mode), Tailwind CSS v4, and TypeScript. It provides a draggable/clamped multi-window desktop shell, persistent user customizations, bilingual (English/Indonesian) UI, optional Supabase-backed leaderboards, and playable mini-applications/games.

---

## 1. Tech Stack & Tooling

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| Framework | **SvelteKit** (`^3.2.0`) + **Svelte 5** (`^5.57.3`) | **Runes mode is enforced** for all non-`node_modules` files in [`vite.config.ts`](vite.config.ts). SSR is disabled on the main route ([`src/routes/+page.ts`](src/routes/+page.ts): `export const ssr = false`). |
| Build & Dev | **Vite** (`^8.3.8`) + `@sveltejs/adapter-auto` | Configured in [`vite.config.ts`](vite.config.ts). |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) | Custom Windows XP Luna theme classes in [`src/app.css`](src/app.css). |
| Language | **TypeScript** (`^6.0.3`) | `strict: true` in [`tsconfig.json`](tsconfig.json). |
| Icons | **Bootstrap Icons** (local SVGs) | ~2,000+ SVGs in `static/icons/*.svg`, rendered via CSS `mask-image` in [`XpIcon.svelte`](src/lib/components/os/XpIcon.svelte). |
| Backend (optional) | **Supabase** (REST API) | `arcade_scores` and `wira_feedback` tables. Configured via `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` env vars; falls back gracefully when unset. |
| Unit Tests | **Vitest** (`^5.1.0`) | Runs in `node` environment matching `src/**/*.{test,spec}.{js,ts}` (excluding `*.svelte.{test,spec}.*`). |
| E2E Tests | **Playwright** (`^1.65.1`) | Runs `tests/e2e/**/*.spec.{ts,js}` against `npm run build && npm run preview` on port `4173` ([`playwright.config.ts`](playwright.config.ts)). Uses `reducedMotion: 'reduce'` to bypass window transition delays. |

### Path Aliases
- `$lib` / `$lib/*` → `./src/lib` / `./src/lib/*` (configured in `tsconfig.json` and `vite.config.ts`)
- `#lib` / `#lib/*` → `./src/lib/index.js` / `./src/lib/*` (configured in `package.json` `imports`)

### Environment Variables (`.env.example`)
- `SUPABASE_URL` — Supabase project REST API URL (optional).
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (optional).
- `ALLOWED_ORIGIN` — Allowed CORS origin for API routes (optional; `localhost`/`127.0.0.1` always allowed).

Declared in [`src/env.ts`](src/env.ts) via SvelteKit v3 `defineEnvVars`.

---

## 2. NPM Scripts

```bash
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run check        # svelte-kit sync && svelte-check --tsconfig ./tsconfig.json
npm run test:unit    # Run Vitest unit tests (watch mode; pass -- --run for single run)
npm run test:e2e     # Install Playwright browsers & run E2E tests
npm test             # Run unit tests (--run) followed by Playwright E2E tests
```

---

## 3. Repository Structure

```text
WiraXP/
├── programs/                       # Game/app design specifications
│   ├── 1.md                        # App 1: ConveyorAI.exe (IMPLEMENTED)
│   ├── 2.md                        # App 2: CodeTyper.exe (IMPLEMENTED)
│   ├── 3.md                        # App 3: RoadmapQuest.exe (IMPLEMENTED)
│   ├── 4.md                        # App 4: LogicLab.exe (IMPLEMENTED)
│   └── 5.md                        # App 5: RegexDetective.exe (IMPLEMENTED)
├── src/
│   ├── app.css                     # Tailwind import + XP Luna / Bliss CSS classes + window animation keyframes
│   ├── app.html                    # HTML shell
│   ├── app.d.ts                    # SvelteKit ambient type declarations
│   ├── env.ts                      # SvelteKit v3 defineEnvVars (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ALLOWED_ORIGIN)
│   ├── routes/
│   │   ├── +layout.svelte          # Imports app.css and renders children
│   │   ├── +page.ts                # Disables SSR (ssr = false)
│   │   ├── +page.svelte            # Root shell: LockScreen vs Desktop+Taskbar+StartMenu + locale/animation/identity lifecycle
│   │   └── api/
│   │       ├── scores/
│   │       │   ├── +server.ts      # Supabase-backed arcade score GET/POST (rate-limited, validated)
│   │       │   └── submit/
│   │       │       └── +server.ts  # Re-exports GET/OPTIONS/POST from parent scores endpoint
│   │       └── feedback/
│   │           └── +server.ts      # Supabase-backed feedback POST (IP rate-limited: 1/day, 3/week)
│   └── lib/
│       ├── index.ts                # Barrel placeholder for #lib alias
│       ├── types/os.ts             # Core OS interfaces (AppDefinition, WindowInstance, WiraSaveState, WindowTransitionState, etc.)
│       ├── constants/desktop.ts    # Storage keys, layout metrics, icon sizes, z-index & cascade constants, USER_NAME_STORAGE_KEY
│       ├── i18n/                   # Bilingual internationalization subsystem
│       │   ├── types.ts            # Locale type ('en' | 'id'), TranslationSchema interface
│       │   ├── en.ts               # English dictionary
│       │   └── id.ts               # Indonesian dictionary
│       ├── utils/
│       │   ├── geometry.ts         # Window/icon/context-menu clamping & default icon column layout
│       │   ├── geometry.test.ts
│       │   ├── playerIdentity.ts   # Global player identity: getPlayerName, setPlayerName, ensurePlayerName, createGuestName, toLeaderboardName
│       │   └── scoreApi.ts         # submitArcadeScore (local + remote), getLocalArcadeRecords, ArcadeScorePayload, ScoreboardRecord
│       ├── stores/
│       │   ├── systemState.svelte.ts   # Power state ('locked' | 'running') & Start Menu open state
│       │   ├── systemState.test.ts
│       │   ├── windowManager.svelte.ts # Open/close/focus/minimize/maximize/drag/cascade/clamp windows + transition animations
│       │   ├── windowManager.test.ts
│       │   ├── wiraSave.svelte.ts      # localStorage persistence ('wira_one_save') + debounced autosave + toast + preference merging
│       │   ├── wiraSave.test.ts
│       │   ├── sound.svelte.ts         # SoundStore: persists soundEffectsEnabled flag via wiraSave
│       │   ├── sound.test.ts
│       │   ├── animation.svelte.ts     # AnimationStore: persists windowAnimations flag, respects prefers-reduced-motion
│       │   ├── locale.svelte.ts        # LocaleStore: persists language ('en'|'id'), provides t getter for TranslationSchema
│       │   ├── locale.test.ts          # Unit tests for localeStore & en/id key parity
│       │   └── wiraTunesStore.svelte.ts # Reactive playlist/player state & YouTube helpers for WiraTunes.exe
│       ├── components/os/
│       │   ├── Desktop.svelte          # Wallpaper canvas, desktop icons, rendered windows, right-click ContextMenu (localized)
│       │   ├── DesktopIcon.svelte      # Draggable & double-click-to-launch icon (small/medium/large)
│       │   ├── Window.svelte           # XP Luna window chrome, titlebar drag, min/max/close, transition animations, localized titles
│       │   ├── Taskbar.svelte          # Start button (localized), paginated window tabs, toast, system clock
│       │   ├── StartMenu.svelte        # Two-column XP Start Menu (localized, shows player name, fly transition)
│       │   ├── ContextMenu.svelte      # Floating right-click menu with nested submenus & viewport clamping
│       │   ├── LockScreen.svelte       # XP Welcome screen with editable player name & locale support
│       │   ├── ShutdownScreen.svelte   # Legacy/unused shutdown screen component (calls systemState.unlock())
│       │   └── XpIcon.svelte           # Renders /icons/<name>.svg via CSS mask-image (optional size prop)
│       └── apps/
│           ├── registry.ts             # Central SEEDED_APPS registry, lookup helpers, registerApps()
│           ├── EmptyApp.svelte         # Generic wireframe placeholder app
│           ├── EmptyAppMenuBar.svelte
│           ├── EmptyAppStatusBar.svelte
│           ├── notepad/
│           │   ├── notepadStore.svelte.ts
│           │   ├── NotepadApp.svelte
│           │   ├── NotepadMenuBar.svelte
│           │   └── NotepadStatusBar.svelte
│           ├── welcome/
│           │   └── WelcomeApp.svelte       # Multi-tab welcome/tutorial (tour, apps, specs, credits) + feedback modal
│           ├── settings/
│           │   └── SettingsApp.svelte      # User Account, Language, Sound Effects, Window Animations
│           ├── conveyor-ai/
│           │   ├── conveyorAiEngine.ts
│           │   ├── conveyorAiEngine.test.ts
│           │   ├── ConveyorAiApp.svelte
│           │   └── ConveyorAiMenuBar.svelte
│           ├── code-typer/
│           │   ├── types.ts                # CodeTyper types, constants, config defaults
│           │   ├── snippets.ts             # Code snippet bank (JS, Python, C++, SQL, HTML/CSS × 3 difficulties)
│           │   ├── codeTyperEngine.ts      # Pure typing engine: state machine, WPM/accuracy, scoring, XP, leaderboard
│           │   ├── codeTyperEngine.test.ts
│           │   ├── CodeTyperApp.svelte
│           │   └── CodeTyperMenuBar.svelte
│           ├── logic-lab/
│           │   ├── logicEngine.ts          # Pure binary circuit engine: 20 experiments, evaluation, scoring
│           │   ├── logicEngine.test.ts
│           │   ├── LogicLabApp.svelte
│           │   ├── LogicLabMenuBar.svelte
│           │   ├── LogicToolbar.svelte     # Component toolbox sidebar
│           │   ├── BreadboardCanvas.svelte # Interactive SVG canvas (drag, zoom, wire drawing)
│           │   ├── ComponentToolbox.svelte
│           │   ├── MissionPanel.svelte     # Experiment objectives & truth table
│           │   ├── ExperimentArchiveView.svelte  # Archive browser with search & status filters
│           │   ├── LogicHandbookModal.svelte     # In-app reference for all gate types
│           │   ├── SmartTipsCarousel.svelte      # 9-tip rotating hints panel
│           │   ├── VaultSolvedModal.svelte       # Arcade victory modal (rubber-stamp animation, confetti, score)
│           │   └── retroSound.ts                 # Web Audio API retro sound effects
│           ├── regex-detective/
│           │   ├── regexEngine.ts          # 20 cases, regex evaluator, scoring, call sign generation
│           │   ├── regixEngine.test.ts
│           │   ├── RegexDetectiveApp.svelte
│           │   ├── RegexDetectiveMenuBar.svelte
│           │   ├── ActiveCaseView.svelte   # Live scanner with highlighted log document
│           │   ├── CaseArchiveView.svelte  # Case browser/archive
│           │   ├── CaseSolvedModal.svelte  # Victory modal
│           │   ├── DetectiveHandbookModal.svelte # In-app regex reference
│           │   └── retroSound.ts           # Web Audio API retro sound effects
│           ├── roadmap-quest/
│           │   ├── roadmapEngine.ts        # 3 career tracks × 10 stations = 30 stations, 3 puzzle types, bosses
│           │   ├── roadmapEngine.test.ts
│           │   ├── RoadmapQuestApp.svelte
│           │   ├── RoadmapQuestMenuBar.svelte
│           │   ├── TrackArchiveView.svelte
│           │   ├── SkillTreeCanvas.svelte
│           │   ├── MiniPuzzlePanel.svelte
│           │   ├── StationSolvedModal.svelte
│           │   ├── DevHandbookModal.svelte
│           │   └── retroSound.ts           # Web Audio API retro sound effects
│           ├── scoreboard/
│           │   ├── ScoreboardApp.svelte     # Hall of Fame leaderboard aggregator
│           │   └── scoreboardData.ts        # SCOREBOARD_APPS, filters, formatters
│           └── wira-tunes/
│               └── WiraTunesApp.svelte      # Retro YouTube audio-only player
├── static/
│   ├── icons/*.svg                 # Bootstrap SVG icon set
│   └── robots.txt
├── tests/e2e/
│   ├── desktop-shell.spec.ts       # E2E tests for desktop shell, windowing, taskbar, persistence, notepad
│   ├── conveyor-ai.spec.ts         # E2E tests for ConveyorAI.exe
│   ├── code-typer.spec.ts          # E2E tests for CodeTyper.exe
│   ├── logic-lab.spec.ts           # E2E tests for LogicLab.exe
│   └── localization.spec.ts        # E2E tests for en/id language switching, persistence, live translation
├── language plan.md                # Implementation spec for bilingual switch (reference document)
├── test-supabase.mjs               # Standalone Node smoke-test for Supabase & API endpoints
├── .env.example                    # Environment variable template
└── package.json
```

---

## 4. Core Architecture & Subsystems

### 4.1 Boot & Power State (`SystemStateStore`)
- Defined in [`src/lib/stores/systemState.svelte.ts`](src/lib/stores/systemState.svelte.ts) and exported as singleton `systemState`.
- `powerState`: `'locked' | 'running'`, persisted in `sessionStorage` under `POWER_STATE_SESSION_KEY` (`'wira_one_power_state'`). Defaults to `'locked'`.
- `isStartMenuOpen`: `boolean`.
- Methods:
  - `unlock()`: sets `powerState = 'running'`.
  - `lock()`: flushes `wiraSave` and sets `powerState = 'locked'`.
  - `logOut()`: flushes `wiraSave`, calls `windowManager.closeAllWindows()`, and sets `powerState = 'locked'`.
- [`src/routes/+page.svelte`](src/routes/+page.svelte) renders `<LockScreen />` when `'locked'` and the Desktop + Taskbar (+ StartMenu if open) when `'running'`, with `transition:fade` gated by `animationStore.effectiveAnimationsEnabled` (400ms when enabled, 0 otherwise).
- On mount, `+page.svelte` calls `ensurePlayerName()` after `wiraSave.load()`, syncs `document.documentElement.lang = localeStore.current`, and auto-opens `system-info` if `showWelcomeOnStartup` preference is set.
- *Note*: `ShutdownScreen.svelte` exists in `src/lib/components/os/` and references `systemState.unlock()`, but is not currently rendered by `+page.svelte`.

### 4.2 Window Management (`WindowManagerStore`)
- Defined in [`src/lib/stores/windowManager.svelte.ts`](src/lib/stores/windowManager.svelte.ts) and exported as singleton `windowManager`.
- Holds reactive `$state` for `windows: WindowInstance[]`, `activeWindowId: string | null`, `topZIndex: number`, and `workspaceBounds: WorkspaceBounds`.
- **Singleton vs Multi-Instance**: If `appConfig.singleton` is `true`, `openWindow()` un-minimizes and focuses the existing window instead of creating a new one.
- **Bounds & Cascading**:
  - If no instance of `appId` is open and `wiraSave.getAppWindowBounds(appId)` exists, it restores saved bounds.
  - Otherwise, it uses `defaultWidth`/`defaultHeight` and cascades by `WINDOW_CASCADE_STEP` (`28px`, wrapping every `8` windows) from `(80, 48)`.
  - Positions are clamped via `clampWindowPosition()` in [`src/lib/utils/geometry.ts`](src/lib/utils/geometry.ts) so at least `100px` horizontally and the `32px` title bar vertically remain reachable inside `workspaceBounds`.
- **Z-Index Normalization**: Starts at `10` and normalizes back down when `topZIndex >= 900`.
- **Taskbar Interaction**: `activateOrMinimizeFromTaskbar(id)` focuses/un-minimizes if minimized or inactive, and minimizes if already active.
- **Min-Size Enforcement**: `AppDefinition` entries may specify `minWidth` / `minHeight`; the window manager respects these when opening or restoring windows.
- **Window Transition Animations**: Integrates `animationStore.effectiveAnimationsEnabled` for async window transitions:
  - `openWindow()`: sets `transitionState: 'opening'`, clears after `WINDOW_OPEN_DURATION_MS` (160ms).
  - `closeWindow()`: sets `transitionState: 'closing'` for `WINDOW_CLOSE_DURATION_MS` (130ms) before `finalizeCloseWindow()`.
  - `minimizeWindow()`: sets `transitionState: 'minimizing'` for `WINDOW_MINIMIZE_DURATION_MS` (180ms) before hiding.
  - `focusWindow()`: sets `transitionState: 'restoring'` for `WINDOW_RESTORE_DURATION_MS` (180ms) when un-minimizing.
  - CSS animation classes (`.xp-anim-window-opening`, `.xp-anim-window-closing`, `.xp-anim-window-minimizing`, `.xp-anim-window-restoring`) are defined in [`src/app.css`](src/app.css) and applied by [`Window.svelte`](src/lib/components/os/Window.svelte).

### 4.3 Persistence (`WiraSaveStore`)
- Defined in [`src/lib/stores/wiraSave.svelte.ts`](src/lib/stores/wiraSave.svelte.ts) and exported as singleton `wiraSave`.
- Persists to `localStorage` under `STORAGE_KEY` (`'wira_one_save'`) with `schemaVersion: 1`.
- **What is saved** (`WiraSaveState` in [`src/lib/types/os.ts`](src/lib/types/os.ts)):
  - `iconPositions: Record<string, DesktopIconPosition>`
  - `appWindowBounds: Record<string, WindowBounds>` (committed on window drag end)
  - `preferences: Record<string, unknown>` — includes all preference keys listed in §4.8.
  - **Open windows are intentionally NOT persisted** across reloads/logouts.
- **Preference Merging**: `writeToStorage()` merges `existingPreferences` from `localStorage` before writing, so preferences written before or outside the current session aren't lost.
- **Autosave & Flush**: Mutations call `markDirtyAndSchedule()` (250ms debounce). `src/routes/+page.svelte` registers `pagehide`, `beforeunload`, and `visibilitychange` (`hidden`) handlers to call `wiraSave.flushNow()`.
- **Toast Notifications**: `toastMessage` is displayed in [`Taskbar.svelte`](src/lib/components/os/Taskbar.svelte) for `TOAST_DURATION_MS` (`2500ms`).

### 4.4 Sound (`SoundStore`)
- Defined in [`src/lib/stores/sound.svelte.ts`](src/lib/stores/sound.svelte.ts) and exported as singleton `soundStore`.
- A thin class that wraps `wiraSave.getPreference('soundEffects', true)` / `wiraSave.setPreference(...)` with a getter/setter pattern.
- `soundEffectsEnabled: boolean` — toggled from `SettingsApp.svelte` and read by game apps (`logic-lab/retroSound.ts`, `regex-detective/retroSound.ts`, `roadmap-quest/retroSound.ts`) before playing Web Audio API effects.
- Setting the value calls `wiraSave.flushNow()` immediately.

### 4.5 Animation (`AnimationStore`)
- Defined in [`src/lib/stores/animation.svelte.ts`](src/lib/stores/animation.svelte.ts) and exported as singleton `animationStore`.
- Preference key: `'windowAnimations'` (default `true`).
- `animationsEnabled` getter/setter (flushes `wiraSave` immediately on set). Toggled from `SettingsApp.svelte`.
- `effectiveAnimationsEnabled` getter: returns `false` on SSR, if `animationsEnabled` is `false`, or if `window.matchMedia('(prefers-reduced-motion: reduce)').matches` is `true`.
- Used by `WindowManagerStore` for transition durations and by `+page.svelte` / `StartMenu.svelte` for fade/fly transitions.

### 4.6 Internationalization (`LocaleStore` & `i18n/`)
- **Translation files** in [`src/lib/i18n/`](src/lib/i18n/):
  - [`types.ts`](src/lib/i18n/types.ts): `Locale` type (`'en' | 'id'`), `TranslationSchema` interface.
  - [`en.ts`](src/lib/i18n/en.ts): English dictionary.
  - [`id.ts`](src/lib/i18n/id.ts): Indonesian dictionary.
- **LocaleStore** in [`src/lib/stores/locale.svelte.ts`](src/lib/stores/locale.svelte.ts), exported as `localeStore`:
  - Preference key: `'language'` (default `'en'`).
  - `current` getter/setter, `setLocale(value: Locale)` (flushes immediately).
  - `t` getter returning `TranslationSchema` (the full `en` or `id` dictionary).
  - Reads initial locale from `localStorage` before `wiraSave.load()` runs (`getInitialLocale()`).
- **Usage**: OS shell components (`LockScreen`, `StartMenu`, `Window`, `Taskbar`, `Desktop` context menu) and app components resolve display strings via `localeStore.t.os.*` / `localeStore.t.apps.*`. App titles use `app.titleKey ? localeStore.t.apps[app.titleKey] : app.title`.
- **Convention**: Pure `.ts` engine files (e.g., `codeTyperEngine.ts`, `logicEngine.ts`) do NOT import `localeStore` — only Svelte components access it.
- `+page.svelte` syncs `document.documentElement.lang = localeStore.current` via `$effect`.

### 4.7 Global Player Identity (`playerIdentity.ts`)
- Defined in [`src/lib/utils/playerIdentity.ts`](src/lib/utils/playerIdentity.ts).
- Stored in `wiraSave.preferences.userName` (key: `USER_NAME_STORAGE_KEY = 'userName'`, default: `DEFAULT_USER_NAME = 'User'`).
- Exports: `getPlayerName()`, `setPlayerName(name)`, `ensurePlayerName()`, `createGuestName()` (generates `GUEST-0000`), `toLeaderboardName(name)` (sanitizes to `[A-Z0-9_-]`, max 16 chars).
- Used by `LockScreen` (editable inline), `StartMenu` (header display), `SettingsApp` (username input), `WelcomeApp`, `ScoreboardApp`, and game apps for leaderboard entries.

### 4.8 Preference Keys
All stored under `wiraSave.preferences`:

| Key | Type | Default | Used By |
| :--- | :--- | :--- | :--- |
| `desktopIconSize` | `'small' \| 'medium' \| 'large'` | `'medium'` | `Desktop.svelte` context menu |
| `soundEffects` | `boolean` | `true` | `SoundStore`, `SettingsApp` |
| `windowAnimations` | `boolean` | `true` | `AnimationStore`, `SettingsApp` |
| `language` | `'en' \| 'id'` | `'en'` | `LocaleStore`, `SettingsApp` |
| `userName` | `string` | `'User'` | `playerIdentity`, `LockScreen`, `StartMenu`, `SettingsApp` |
| `showWelcomeOnStartup` | `boolean` | `false` | `+page.svelte`, `WelcomeApp` |
| `welcomeProgramsLayout` | `string` | — | `WelcomeApp` (grid/list toggle) |
| `feedbackTimestamps` | `number[]` | `[]` | `WelcomeApp` feedback modal (1/day, 3/week cooldown) |
| `conveyorAiStats` | `object` | — | `ConveyorAiApp` |
| `conveyorAiTutorialSeen` | `boolean` | `false` | `ConveyorAiApp` |
| `codeTyperStats` | `object` | — | `CodeTyperApp` |
| `logicLabStats` | `object` | — | `LogicLabApp` |
| `regexDetectiveStats` | `object` | — | `RegexDetectiveApp` |
| `roadmapQuestStats` | `object` | — | `RoadmapQuestApp` |
| `wiraTunesPlaylistV2` | `WiraTrack[]` | 7 default tracks | `wiraTunesStore` |
| `wiraLocalArcadeRecords` | `ScoreboardRecord[]` | `[]` | `scoreApi` (capped at 200) |

### 4.9 Score Submission (`scoreApi.ts`)
- Defined in [`src/lib/utils/scoreApi.ts`](src/lib/utils/scoreApi.ts).
- `submitArcadeScore(payload: ArcadeScorePayload)`: Mirrors every run locally under `wiraSave.preferences.wiraLocalArcadeRecords` (capped at 200 entries) and `POST`s to `/api/scores`.
- `getLocalArcadeRecords()`: Retrieves local records from `wiraSave`.
- Integrated into `ConveyorAiApp`, `CodeTyperApp`, `LogicLabApp`. `RoadmapQuestApp` calls its own `submitScoreToBackend()` posting to `/api/scores/submit`.

### 4.10 Desktop Shell & UI Components
- **Desktop ([`Desktop.svelte`](src/lib/components/os/Desktop.svelte))**: Observes container size with `ResizeObserver` to update `windowManager.workspaceBounds`. Renders desktop icons, open `<Window>` instances (passing app `component`, optional `menuBarComponent` snippet, and optional `statusBarComponent` snippet), and right-click `<ContextMenu>` (Refresh, New Empty Window, Icon Size [Small/Medium/Large], Reset Icons, Close All Windows). Context menu labels are localized via `localeStore.t.os.contextMenu.*`.
- **Window ([`Window.svelte`](src/lib/components/os/Window.svelte))**: Pointer-capture titlebar dragging, double-click titlebar to maximize/restore, minimize/maximize/close caption buttons, optional `menuBar` / `statusBar` / `headerActions` Svelte 5 snippets, CSS transition animations based on `transitionState`, and localized titlebar text via `app?.titleKey ? localeStore.t.apps[app.titleKey] : windowState.title`.
- **Taskbar ([`Taskbar.svelte`](src/lib/components/os/Taskbar.svelte))**: Localized Start button (`localeStore.t.os.start`), dynamically paginated window tab strip (switches to up/down pager buttons + mouse wheel scrolling when tabs overflow `MIN_TAB_WIDTH = 100px`), toast badge, and live `HH:MM` clock.
- **Start Menu ([`StartMenu.svelte`](src/lib/components/os/StartMenu.svelte))**: Displays `getPlayerName()` in header. Left column lists `getStartMenuApps()` with localized names; right column has **Settings** (`appId: 'settings'`) and **Leaderboard** (`appId: 'leaderboard'`) buttons; footer has **Log Out**. Closes on outside click or `Escape`. Uses `fly` transition (150ms cubic-out, gated by `animationStore`).
- **Lock Screen ([`LockScreen.svelte`](src/lib/components/os/LockScreen.svelte))**: XP Welcome screen ("Wldnz Wira XP") with inline-editable player name (`data-testid="lock-user-name"`, `editProfile` button) and locale support.
- **XpIcon ([`XpIcon.svelte`](src/lib/components/os/XpIcon.svelte))**: Renders `/icons/<name>.svg` via CSS `mask-image`. Optional `size?: number` prop sets inline `width`/`height` px.

### 4.11 App Registry (`registry.ts`)
- Defined in [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts).
- `SEEDED_APPS: AppDefinition[]` is the master list of all registered applications (currently 11 entries).
- Helper exports: `getRegisteredApps()`, `getDesktopApps()` (filters `showOnDesktop !== false`), `getStartMenuApps()` (filters `showInStartMenu !== false`), `getAppById(appId)`, `getDefaultIconPositions(workspaceHeight?, iconSize?)`, `registerApps(apps: AppDefinition[])`.
- `AppDefinition` supports optional `minWidth` / `minHeight`, `showOnDesktop` / `showInStartMenu` flags, and `titleKey?: keyof TranslationSchema['apps']` for i18n.

---

## 5. Server API Routes

### 5.1 Scores API (`/api/scores`)
- **Source**: [`src/routes/api/scores/+server.ts`](src/routes/api/scores/+server.ts) (also re-exported from `/api/scores/submit/`).
- **Backend**: Supabase `arcade_scores` table (falls back to `{ ok: false, offline: true }` when env vars unset).
- **Endpoints**:
  - `OPTIONS`: CORS preflight (checks `localhost`/`127.0.0.1` or `ALLOWED_ORIGIN`).
  - `GET`: Query params — `appId` (`'all'` or specific), `caseId`, `mode` (`'aggregate' | 'arcade'`), `search`, `limit` (max 100). In `'aggregate'` mode, fetches up to 500 rows and computes each player's sum of best scores per `app_id:case_id`.
  - `POST`: Rate-limited (25 req/min per IP). Validates `appId` against `APP_RULES` (per-app max score and min elapsed time). Sanitizes `playerName` (`[A-Z0-9_-]`, max 16 chars, fallback `GUEST-0000`). Inserts into `arcade_scores`.
- **App score rules**: `regex-detective` (max 2500, min 1s), `logic-lab` (max 10000, min 1s), `roadmap-quest` (max 5000, min 1s), `conveyor-ai` (max 15000, min 2s), `code-typer` (max 5000, min 2s).

### 5.2 Feedback API (`/api/feedback`)
- **Source**: [`src/routes/api/feedback/+server.ts`](src/routes/api/feedback/+server.ts).
- **Backend**: Supabase `wira_feedback` table (falls back to `{ ok: true, offline: true }`).
- `POST`: IP rate-limited in memory (max 1 submission per 24h, max 3 per 7 days; returns `429` on violation). Inserts `{ name, message, created_at }`.

---

## 6. Registered Applications

All apps are registered in `SEEDED_APPS` inside [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts):

| `appId` | Title / Desktop Label | `titleKey` | Singleton | Desktop / Start | Implementation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `test-window` | Test Window / `TestWindow.exe` | — | No | No / No | [`EmptyApp.svelte`](src/lib/apps/EmptyApp.svelte) (opened via desktop context menu "New Empty Window") |
| `notepad` | Untitled - Notepad / `Notepad.exe` | `notepad` | No | Yes / Yes | [`NotepadApp.svelte`](src/lib/apps/notepad/NotepadApp.svelte) + MenuBar + StatusBar + `notepadStore` |
| `system-info` | Welcome to WiraXP / `SystemInfo.exe` | `systemInfo` | Yes | Yes / Yes | [`WelcomeApp.svelte`](src/lib/apps/welcome/WelcomeApp.svelte) (560×730, min 480×450) |
| `code-typer` | CodeTyper.exe | `codeTyper` | Yes | Yes / Yes | [`CodeTyperApp.svelte`](src/lib/apps/code-typer/CodeTyperApp.svelte) + MenuBar + `codeTyperEngine.ts` |
| `conveyor-ai` | ConveyorAI.exe | `conveyorAi` | Yes | Yes / Yes | [`ConveyorAiApp.svelte`](src/lib/apps/conveyor-ai/ConveyorAiApp.svelte) + MenuBar + `conveyorAiEngine.ts` |
| `settings` | Settings | `settings` | Yes | No / No | [`SettingsApp.svelte`](src/lib/apps/settings/SettingsApp.svelte) (opened via Start Menu right column) |
| `leaderboard` | Scoreboard.exe - Hall of Fame / `Scoreboard.exe` | `leaderboard` | Yes | Yes / Yes | [`ScoreboardApp.svelte`](src/lib/apps/scoreboard/ScoreboardApp.svelte) + `scoreboardData.ts` |
| `regex-detective` | RegexDetective.exe | `regexDetective` | Yes | Yes / Yes | [`RegexDetectiveApp.svelte`](src/lib/apps/regex-detective/RegexDetectiveApp.svelte) + MenuBar + `regexEngine.ts` |
| `logic-lab` | LogicLab.exe | `logicLab` | Yes | Yes / Yes | [`LogicLabApp.svelte`](src/lib/apps/logic-lab/LogicLabApp.svelte) + MenuBar + `logicEngine.ts` |
| `roadmap-quest` | RoadmapQuest.exe / `RoadmapQuest.exe` | `roadmapQuest` | Yes | Yes / Yes | [`RoadmapQuestApp.svelte`](src/lib/apps/roadmap-quest/RoadmapQuestApp.svelte) + MenuBar + `roadmapEngine.ts` |
| `wira-tunes` | WiraTunes.exe | `wiraTunes` | Yes | Yes / Yes | [`WiraTunesApp.svelte`](src/lib/apps/wira-tunes/WiraTunesApp.svelte) |

---

## 7. Implemented Feature Apps

### 7.1 Notepad (`notepad`)
Per-window document state in [`notepadStore.svelte.ts`](src/lib/apps/notepad/notepadStore.svelte.ts) (cleaned up on unmount). Supports `Tab` insertion, `F5` timestamp insertion, `Ctrl/Cmd+S` `.txt` download, Word Wrap toggle, and live `Ln / Col` cursor tracking in `NotepadStatusBar.svelte`.

### 7.2 ConveyorAI.exe (`conveyor-ai`)
3-lane conveyor belt dataset sorting game ([`conveyorAiEngine.ts`](src/lib/apps/conveyor-ai/conveyorAiEngine.ts), [`ConveyorAiApp.svelte`](src/lib/apps/conveyor-ai/ConveyorAiApp.svelte)).
- **Missions**: `spam-detector` (Standard, unlocked by default), `cyber-guard` (Elevated), `medical-ai` (Critical). Completing a mission's Boss (`>= 85%` accuracy) unlocks the next mission.
- **Gameplay**: Optional 1-step tutorial (`conveyorAiTutorialSeen`), 45-second conveyor phase where players drag clean tokens to the AI Core hopper, followed by a 5-prompt Boss Inference phase (`BOSS_VICTORY_BONUS = 1500`).
- **Persistence**: Best scores, accuracies, and boss-defeated flags are stored in `wiraSave` under `preferences.conveyorAiStats`. `ConveyorAiMenuBar.svelte` provides `Game -> Reset Progress...`.
- **Score submission**: Integrated with `submitArcadeScore()` from `scoreApi.ts`.

### 7.3 CodeTyper.exe (`code-typer`)
Developer syntax speed-typing game ([`codeTyperEngine.ts`](src/lib/apps/code-typer/codeTyperEngine.ts), [`CodeTyperApp.svelte`](src/lib/apps/code-typer/CodeTyperApp.svelte)).
- **Configuration**: Language (`JavaScript`, `Python`, `C++`, `SQL`, `HTML/CSS`), Difficulty (`Novice`, `Intermediate`, `Hardcore`), Mode (`30s Sprint`, `60s Sprint`, `Survival`).
- **Engine** (pure, no DOM): Immutable state machine (`idle → running → finished`). Key functions: `createCodeTyperState()`, `applyChar()`, `handleTextInput()`, `backspace()`, `tick()`, `finishRun()`.
  - WPM formula: `(correctChars / 5) / minutesElapsed`.
  - Accuracy formula: `correctChars / typedChars * 100`.
  - Score = `wpm * (accuracy/100) * 10 * difficultyMult * modeMult`.
  - XP = `correctChars/10 + completionBonus + accuracyBonus`, scaled by multipliers.
  - **Survival mode**: health bar (`SURVIVAL_MAX_HEALTH = 100`); typos deal `8` damage, correct chars restore `1`. Run ends when health reaches 0.
  - **Auto-indent**: On Enter, the engine automatically inserts the next line's leading whitespace so the user doesn't manually type 8 spaces.
  - **Backspace**: Correctly reverses `correctChars`, `typedChars`, and `typos`.
- **Snippets** ([`snippets.ts`](src/lib/apps/code-typer/snippets.ts)): Code bank per language × difficulty, randomly selected on `createCodeTyperState()`.
- **Persistence**: `codeTyperStats` stored under `wiraSave.preferences`. Tracks `bests` (per language/difficulty/mode combo), `totalXp`, `totalRuns`, `leaderboardName`, and up to 10 `leaderboardEntries` (sorted by score).
- **Score submission**: Integrated with `submitArcadeScore()` from `scoreApi.ts`.

### 7.4 LogicLab.exe (`logic-lab`)
Visual binary logic gate & circuit simulator ([`logicEngine.ts`](src/lib/apps/logic-lab/logicEngine.ts), [`LogicLabApp.svelte`](src/lib/apps/logic-lab/LogicLabApp.svelte)).
- **Gate types**: `SWITCH`, `CLOCK` (1 Hz pulse input), `AND`, `OR`, `NOT`, `XOR`, `NAND`, `NOR`, `XNOR`, `BULB` (indicator), `VAULT` (Secret Vault Lock — unified output target), `DISPLAY_4BIT` (4-bit hex display).
- **Circuit evaluator** (`evaluateCircuit()`): Iterative propagation up to 16 passes; produces `nodeOutputs`, `nodeInputs`, `wireSignals`, `displayValues` for `DISPLAY_4BIT` nodes.
- **20 Experiments** (`EXPERIMENTS` array in `logicEngine.ts`):
  - Levels 1–5: Guided tutorials (AND, OR, NOT, XOR, NAND) with pre-placed components.
  - Levels 6–14: Empty-canvas challenges (progressive gate combinations).
  - Level 15: Mid-Boss — 2-to-1 Multiplexer.
  - Level 20: Final Boss — Master Egg Cipher.
  - Sequential unlock: each experiment requires the previous to be solved first.
  - Truth tables are auto-generated by `buildTruthTable(switchIds, predicate)`.
- **Validation** (`validateExperiment()`): Checks required gates are in the upstream path of the Vault node (via BFS), all truth table rows pass simulation, and the live output is high.
- **Scoring** (`calculateArcadeScore()`): `basePoints + wireBonus (max 1500, -300 per extra wire) + timeBonus (max 1000, -10/s after 15s)`.
- **Canvas UI** (`BreadboardCanvas.svelte`): Interactive SVG with orthogonal wire routing, neon-green signal animations, `Ctrl+Wheel` zooming, drag-to-pan, and keyboard shortcuts (`Ctrl+C/V/X/D`, `Delete`/`Backspace`).
- **Experiment Archive** (`ExperimentArchiveView.svelte`): Real-time search + Solved/Locked status filters.
- **Victory Modal** (`VaultSolvedModal.svelte`): Rubber-stamp slam animation, confetti, rolling score counter, arcade initials input bound to `wiraSave`.
- **Smart Tips Carousel** (`SmartTipsCarousel.svelte`): 9 rotating bilingual (Indonesian/English) tips on gates, shortcuts, and canvas controls.
- **Gate Handbook** (`LogicHandbookModal.svelte`): Full truth table reference for all 7 logic gate types with IC codes.
- **Retro sounds** (`retroSound.ts`): Web Audio API sound effects, gated by `soundStore.soundEffectsEnabled`.
- **Persistence**: `logicLabStats` (`callSign`, `solvedExperiments: number[]`, `bestScores`, `arcadeHistory`) stored under `wiraSave.preferences`.
- **Score submission**: Integrated with `submitArcadeScore()` from `scoreApi.ts`.

### 7.5 RegexDetective.exe (`regex-detective`)
Pattern-matching cyber-forensics terminal game ([`regexEngine.ts`](src/lib/apps/regex-detective/regexEngine.ts), [`RegexDetectiveApp.svelte`](src/lib/apps/regex-detective/RegexDetectiveApp.svelte)).
- **20 Cases** (`REGEX_CASES`): difficulties range from `Tutorial` → `Easy` → `Medium` → `Hard` → `BOSS` → `S-BOSS`. Each case has a code name, evidence file name, briefing, `logText` document, `targetRegexPattern`, `expectedMatches[]`, and hints.
  - Case 1: Tutorial — `EGG-\d{4}` (egg serial numbers).
  - Cases 2–16: Progressive patterns (emails, IPv4, tokens, timestamps, phone numbers, hashtags, license plates, hex colors, URLs, NIK IDs, Rupiah prices, dates, filenames, GPS coordinates).
  - Cases 17–19: BOSS — MAC addresses, strong password lookahead, HTML `<a>` tag scraping.
  - Case 20: S-BOSS — Base64-like token with `==` suffix.
- **Evaluator** (`evaluateRegex()`): Compiles user-entered `RegExp` with the `g` flag, extracts all matches, renders an HTML-highlighted document with:
  - `<mark class="bg-yellow-300">` — exact correct match.
  - `<mark class="bg-amber-200">` — partial match of a target.
  - `<mark class="bg-red-500 animate-pulse">` — false lead.
  - Dashed underline hints for unmatched targets when `showTargetHints = true`.
- **Scoring** (`calculateArcadeScore()`): `basePoints - seconds*2 - hintsUsed*150`, minimum 100.
- **Active Case View** (`ActiveCaseView.svelte`): Live regex input, highlighted log document, hint accordion, regex cheatsheet panel.
- **Case Archive** (`CaseArchiveView.svelte`): Browse all cases with solve status.
- **Detective Handbook** (`DetectiveHandbookModal.svelte`): Quick-reference regex token guide.
- **Retro sounds** (`retroSound.ts`): Web Audio API sound effects, gated by `soundStore.soundEffectsEnabled`.
- **Persistence**: `regexDetectiveStats` (`callSign`, `totalScore`, `solvedCaseIds`, `bestScoresByCase`) stored under `wiraSave.preferences`.

### 7.6 RoadmapQuest.exe (`roadmap-quest`)
Interactive career skill tree with micro-puzzles ([`roadmapEngine.ts`](src/lib/apps/roadmap-quest/roadmapEngine.ts), [`RoadmapQuestApp.svelte`](src/lib/apps/roadmap-quest/RoadmapQuestApp.svelte)).
- **3 Career Tracks × 10 Stations = 30 Stations**: Significantly expanded from the original spec (`programs/3.md`). Bosses at station #05 and #10 per track.
- **3 Puzzle Types**: `'pipeline-order'`, `'http-gate'`, `'flexbox-align'`.
- **Components**:
  - `SkillTreeCanvas.svelte` — Visual skill tree map.
  - `MiniPuzzlePanel.svelte` — Puzzle solving interface.
  - `TrackArchiveView.svelte` — Track/station browser.
  - `StationSolvedModal.svelte` — Victory modal.
  - `DevHandbookModal.svelte` — In-app reference.
  - `RoadmapQuestMenuBar.svelte` — Menu bar with `RoadmapMenuAction` and `registerRoadmapMenuHandler`.
  - `retroSound.ts` — Web Audio API retro sound effects (`playCardSnapSound`, `playGatePassSound`, `playHintSound`, `playErrorSound`, `playLockedClickSound`, `playStampSlamSound`, `playStationMasteredSound`).
- **Persistence**: `roadmapQuestStats` stored under `wiraSave.preferences`.
- **Score submission**: Posts to `/api/scores/submit` via its own `submitScoreToBackend()`.

### 7.7 Scoreboard.exe (`leaderboard`)
Hall of Fame leaderboard aggregator ([`ScoreboardApp.svelte`](src/lib/apps/scoreboard/ScoreboardApp.svelte), [`scoreboardData.ts`](src/lib/apps/scoreboard/scoreboardData.ts)).
- Replaces the previous `EmptyApp` placeholder.
- `SCOREBOARD_APPS`: Configuration for which apps appear in the scoreboard.
- Supports filtering by app (`ScoreboardAppFilter`), formatting helpers (`formatAppLabel`, `formatCaseLabel`, `formatDynamicMetric`).
- Now visible on Desktop and Start Menu (was previously hidden).

### 7.8 WiraTunes.exe (`wira-tunes`)
Retro YouTube audio-only player ([`WiraTunesApp.svelte`](src/lib/apps/wira-tunes/WiraTunesApp.svelte)).
- **State** managed by [`wiraTunesStore.svelte.ts`](src/lib/stores/wiraTunesStore.svelte.ts): `isPlaying`, `volume` (default 60), `playbackRate` (default 1), `playlist`, `currentIndex`, `currentTime`, `duration`.
- **Default playlist**: 7 seeded YouTube tracks (`WiraTrack { id, title, isDefault? }`), persisted under `wiraSave` preference key `'wiraTunesPlaylistV2'`.
- **Functions**: `extractYouTubeId(url)`, `addYouTubeTrack(url, customTitle?)` (fetches title via YouTube oEmbed), `updateTrackTitle(index, newTitle)`, `removeTrack(index)`, `resetDefaultPlaylist()`, `playNext()`, `playPrev()`.

### 7.9 System Info / Welcome (`system-info`)
Uses [`WelcomeApp.svelte`](src/lib/apps/welcome/WelcomeApp.svelte) — expanded multi-tab welcome/tutorial window (560×730, min 480×450). Singleton.
- **4 Tabs**: `tour`, `apps`, `specs`, `credits`.
- **Apps tab**: Grid/list layout toggle (`welcomeProgramsLayout` pref), live progress badges across all games.
- **Feedback modal** ("Kritik & Saran"): Client-side cooldown (`feedbackTimestamps` pref: 1/day, 3/week), posts to `/api/feedback`.
- `showWelcomeOnStartup` checkbox controls auto-open on boot.

### 7.10 Settings (`settings`)
Uses [`SettingsApp.svelte`](src/lib/apps/settings/SettingsApp.svelte) — now includes 4 sections:
1. **User Account**: Username input (`data-testid="settings-username-input"`, `"settings-username-save"`).
2. **Language**: Selector (`data-testid="settings-language-select"`) for `'en'` / `'id'`.
3. **Sound Effects**: Toggle checkbox (`data-testid="settings-sound-effects"`) bound to `soundStore.soundEffectsEnabled`.
4. **Window Animations**: Toggle (`data-testid="settings-window-animations"`) bound to `animationStore.animationsEnabled`.

Opened via the Start Menu right column. Singleton, hidden from desktop & start menu app list.

---

## 8. Types & Constants

### Key Types (`src/lib/types/os.ts`)
- `AppDefinition`: App configuration including optional `titleKey?: keyof TranslationSchema['apps']`, `minWidth`, `minHeight`, `showOnDesktop`, `showInStartMenu`.
- `WindowInstance`: Open window state including optional `transitionState?: WindowTransitionState`.
- `WindowTransitionState`: `'opening' | 'closing' | 'minimizing' | 'restoring' | null`.
- `WiraSaveState`: Persisted state shape (`iconPositions`, `appWindowBounds`, `preferences`).

### Key Constants (`src/lib/constants/desktop.ts`)
- `USER_NAME_STORAGE_KEY = 'userName'`
- `DEFAULT_USER_NAME = 'User'`
- `STORAGE_KEY = 'wira_one_save'`
- `POWER_STATE_SESSION_KEY = 'wira_one_power_state'`
- Window cascade, clamping, z-index, and icon size constants.

---

## 9. How to Add a New App

1. Create a folder under `src/lib/apps/<app-slug>/` with your main Svelte component accepting `AppComponentProps` (`{ windowId: string; appId: string; ... }`).
2. Optionally create `menuBarComponent` and `statusBarComponent` Svelte components accepting `AppComponentProps`.
3. Add an `AppDefinition` entry to `SEEDED_APPS` in [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts).
   - Pick an icon name from `static/icons/*.svg` (without `.svg`) for `iconName`.
   - Set `singleton: true` if only one window should be open at a time.
   - Set `showOnDesktop: false` / `showInStartMenu: false` to hide from the desktop/start menu (useful for utility apps like Settings).
   - Optionally set `minWidth` / `minHeight` to enforce a minimum window size.
   - Add a `titleKey` referencing a key in `TranslationSchema['apps']` and add corresponding entries in `en.ts` and `id.ts` for i18n support.
   - Use `wiraSave.getPreference` / `wiraSave.setPreference` for any persistent user progress/settings.
4. Keep pure logic/state machines in a separate `.ts` module so they can be unit-tested in Vitest (`node` environment) without DOM dependencies. **Do not** import `localeStore` in pure `.ts` engine files.
5. For sound effects, check `soundStore.soundEffectsEnabled` before playing Web Audio API sounds.
6. For score submission, use `submitArcadeScore()` from `src/lib/utils/scoreApi.ts`.
7. Add `data-testid` attributes to interactive elements and write Playwright E2E tests in `tests/e2e/`.

---

## 10. Conventions & Testing Notes

- **Svelte 5 Runes**: Always use `$state`, `$derived`, `$effect`, `$props`, and `{#snippet}` / `{@render}` — legacy Svelte 4 `export let` or stores (`writable`) are not used.
- **Context Menu Suppression**: Right-clicking is prevented globally (`<svelte:window oncontextmenu={(e) => e.preventDefault()} />`), with custom context menus handled on `Desktop.svelte` and stopped inside `Window.svelte`.
- **i18n Convention**: OS shell and app Svelte components use `localeStore.t.*` for display strings. Pure `.ts` engine files do NOT import `localeStore`. Code snippets and regex log documents are NOT translated.
- **Bilingual content**: LogicLab UI copy (tips, feedback messages, mission objectives) is in **Indonesian**. Keep this convention when adding/modifying LogicLab content.
- **Test Selectors**: Components rely heavily on `data-testid` attributes (e.g., `lock-user-tile`, `lock-user-name`, `desktop-canvas`, `desktop-icon-<appId>`, `window-<id>`, `window-titlebar-<id>`, `taskbar-tab-<id>`, `start-button`, `start-menu`, `start-app-<appId>`, `start-settings`, `start-leaderboard`, `start-logout`, `start-menu-username`, `settings-sound-effects`, `settings-window-animations`, `settings-language-select`, `settings-username-input`, `settings-username-save`). Preserve existing `data-testid`s when modifying OS components so Playwright tests remain green.
- **E2E Coverage**: `desktop-shell.spec.ts`, `conveyor-ai.spec.ts`, `code-typer.spec.ts`, `logic-lab.spec.ts`, `localization.spec.ts`. Apps without dedicated E2E specs: `regex-detective`, `roadmap-quest`, `scoreboard`, `wira-tunes`.
- **Playwright config**: Uses `reducedMotion: 'reduce'` in context options to keep E2E tests fast and deterministic by bypassing window transition delays.
