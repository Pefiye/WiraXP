so my agent is all out of token, i'm gonna have to resort to you

if you need something, like maybe details on what this file looks like, you can ask me to give them to you

and if the solution needs me to replace something, point out in what file (e.g. src/app.css), and which codeblock i need to replace (preferably with a unique keyword i can easily ctrl+f that won't appear twice)

on my agent's dying breath, it shoots out this:
# WiraXP (`wiraxp`) — Project Overview for LLMs

> **WiraXP** is a client-side **Windows XP-inspired interactive desktop simulation** built with SvelteKit 3, Svelte 5 (Runes mode), Tailwind CSS v4, and TypeScript. It provides a draggable/clamped multi-window desktop shell, persistent user customizations, and playable mini-applications/games.

---

## 1. Tech Stack & Tooling

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| Framework | **SvelteKit** (`^3.2.0`) + **Svelte 5** (`^5.57.3`) | **Runes mode is enforced** for all non-`node_modules` files in [`vite.config.ts`](vite.config.ts). SSR is disabled on the main route ([`src/routes/+page.ts`](src/routes/+page.ts): `export const ssr = false`). |
| Build & Dev | **Vite** (`^8.3.8`) + `@sveltejs/adapter-auto` | Configured in [`vite.config.ts`](vite.config.ts). |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) | Custom Windows XP Luna theme classes in [`src/app.css`](src/app.css). |
| Language | **TypeScript** (`^6.0.3`) | `strict: true` in [`tsconfig.json`](tsconfig.json). |
| Icons | **Bootstrap Icons** (local SVGs) | ~2,000+ SVGs in `static/icons/*.svg`, rendered via CSS `mask-image` in [`XpIcon.svelte`](src/lib/components/os/XpIcon.svelte). |
| Unit Tests | **Vitest** (`^5.1.0`) | Runs in `node` environment matching `src/**/*.{test,spec}.{js,ts}` (excluding `*.svelte.{test,spec}.*`). |
| E2E Tests | **Playwright** (`^1.65.1`) | Runs `tests/e2e/**/*.spec.{ts,js}` against `npm run build && npm run preview` on port `4173` ([`playwright.config.ts`](playwright.config.ts)). |

### Path Aliases
- `$lib` / `$lib/*` → `./src/lib` / `./src/lib/*` (configured in `tsconfig.json` and `vite.config.ts`)
- `#lib` / `#lib/*` → `./src/lib/index.js` / `./src/lib/*` (configured in `package.json` `imports`)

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
│   ├── 3.md                        # App 3: RoadmapQuest.exe (planned spec)
│   ├── 4.md                        # App 4: LogicLab.exe (IMPLEMENTED)
│   └── 5.md                        # App 5: RegexDetective.exe (IMPLEMENTED)
├── src/
│   ├── app.css                     # Tailwind import + XP Luna / Bliss CSS classes
│   ├── app.html                    # HTML shell
│   ├── app.d.ts                    # SvelteKit ambient type declarations
│   ├── routes/
│   │   ├── +layout.svelte          # Imports app.css and renders children
│   │   ├── +page.ts                # Disables SSR (ssr = false)
│   │   └── +page.svelte            # Root shell: LockScreen vs Desktop+Taskbar+StartMenu + save lifecycle listeners
│   └── lib/
│       ├── types/os.ts             # Core OS interfaces (AppDefinition, WindowInstance, WiraSaveState, etc.)
│       ├── constants/desktop.ts    # Storage keys, layout metrics, icon sizes, z-index & cascade constants
│       ├── utils/
│       │   ├── geometry.ts         # Window/icon/context-menu clamping & default icon column layout
│       │   └── geometry.test.ts
│       ├── stores/
│       │   ├── systemState.svelte.ts   # Power state ('locked' | 'running') & Start Menu open state
│       │   ├── systemState.test.ts
│       │   ├── windowManager.svelte.ts # Open/close/focus/minimize/maximize/drag/cascade/clamp windows
│       │   ├── windowManager.test.ts
│       │   ├── wiraSave.svelte.ts      # localStorage persistence ('wira_one_save') + debounced autosave + toast
│       │   ├── wiraSave.test.ts
│       │   └── sound.svelte.ts         # SoundStore: persists soundEffectsEnabled flag via wiraSave
│       ├── components/os/
│       │   ├── Desktop.svelte          # Wallpaper canvas, desktop icons, rendered windows, right-click ContextMenu
│       │   ├── DesktopIcon.svelte      # Draggable & double-click-to-launch icon (small/medium/large)
│       │   ├── Window.svelte           # XP Luna window chrome, titlebar drag, min/max/close, menuBar/statusBar snippets
│       │   ├── Taskbar.svelte          # Start button, paginated window tabs (wheel + up/down), toast, system clock
│       │   ├── StartMenu.svelte        # Two-column XP Start Menu (apps on left, Settings/Leaderboard on right, Log Out)
│       │   ├── ContextMenu.svelte      # Floating right-click menu with nested submenus & viewport clamping
│       │   ├── LockScreen.svelte       # XP Welcome screen ("Wldnz Wira XP", User tile to unlock without password)
│       │   ├── ShutdownScreen.svelte   # Legacy/unused shutdown screen component (calls systemState.boot())
│       │   └── XpIcon.svelte           # Renders /icons/<name>.svg via CSS mask-image
│       └── apps/
│           ├── registry.ts             # Central SEEDED_APPS registry & lookup helpers
│           ├── EmptyApp.svelte         # Generic wireframe placeholder app
│           ├── EmptyAppMenuBar.svelte
│           ├── EmptyAppStatusBar.svelte
│           ├── notepad/
│           │   ├── notepadStore.svelte.ts
│           │   ├── NotepadApp.svelte
│           │   ├── NotepadMenuBar.svelte
│           │   └── NotepadStatusBar.svelte
│           ├── welcome/
│           │   └── WelcomeApp.svelte       # Shown for 'system-info' app (Welcome/Tutorial window)
│           ├── settings/
│           │   └── SettingsApp.svelte      # Sound Effects toggle (via SoundStore)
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
│           └── regex-detective/
│               ├── regexEngine.ts          # 20 cases, regex evaluator, scoring, call sign generation
│               ├── regixEngine.test.ts
│               ├── RegexDetectiveApp.svelte
│               ├── RegexDetectiveMenuBar.svelte
│               ├── ActiveCaseView.svelte   # Live scanner with highlighted log document
│               ├── CaseArchiveView.svelte  # Case browser/archive
│               ├── CaseSolvedModal.svelte  # Victory modal
│               ├── DetectiveHandbookModal.svelte # In-app regex reference
│               └── retroSound.ts           # Web Audio API retro sound effects
├── static/
│   ├── icons/*.svg                 # Bootstrap SVG icon set
│   └── robots.txt
└── tests/e2e/
    ├── desktop-shell.spec.ts       # E2E tests for desktop shell, windowing, taskbar, persistence, notepad
    ├── conveyor-ai.spec.ts         # E2E tests for ConveyorAI.exe
    ├── code-typer.spec.ts          # E2E tests for CodeTyper.exe
    └── logic-lab.spec.ts           # E2E tests for LogicLab.exe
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
- [`src/routes/+page.svelte`](src/routes/+page.svelte) renders `<LockScreen />` when `'locked'` and the Desktop + Taskbar (+ StartMenu if open) when `'running'`.
- *Note*: `ShutdownScreen.svelte` exists in `src/lib/components/os/` and references `systemState.boot()`, which is not currently implemented on `SystemStateStore` (power states were simplified to `'locked' | 'running'`).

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

### 4.3 Persistence (`WiraSaveStore`)
- Defined in [`src/lib/stores/wiraSave.svelte.ts`](src/lib/stores/wiraSave.svelte.ts) and exported as singleton `wiraSave`.
- Persists to `localStorage` under `STORAGE_KEY` (`'wira_one_save'`) with `schemaVersion: 1`.
- **What is saved** (`WiraSaveState` in [`src/lib/types/os.ts`](src/lib/types/os.ts)):
  - `iconPositions: Record<string, DesktopIconPosition>`
  - `appWindowBounds: Record<string, WindowBounds>` (committed on window drag end)
  - `preferences: Record<string, unknown>` — includes `desktopIconSize`, `conveyorAiStats`, `conveyorAiTutorialSeen`, `codeTyperStats`, `logicLabStats`, `regexDetectiveStats`, `soundEffects`, and other app-specific keys.
  - **Open windows are intentionally NOT persisted** across reloads/logouts.
- **Autosave & Flush**: Mutations call `markDirtyAndSchedule()` (250ms debounce). `src/routes/+page.svelte` registers `pagehide`, `beforeunload`, and `visibilitychange` (`hidden`) handlers to call `wiraSave.flushNow()`.
- **Toast Notifications**: `toastMessage` is displayed in [`Taskbar.svelte`](src/lib/components/os/Taskbar.svelte) for `TOAST_DURATION_MS` (`2500ms`).

### 4.4 Sound (`SoundStore`)
- Defined in [`src/lib/stores/sound.svelte.ts`](src/lib/stores/sound.svelte.ts) and exported as singleton `soundStore`.
- A thin class that wraps `wiraSave.getPreference('soundEffects', true)` / `wiraSave.setPreference(...)` with a getter/setter pattern.
- `soundEffectsEnabled: boolean` — toggled from `SettingsApp.svelte` and read by game apps (`logic-lab/retroSound.ts`, `regex-detective/retroSound.ts`) before playing Web Audio API effects.
- Setting the value calls `wiraSave.flushNow()` immediately.

### 4.5 Desktop Shell & UI Components
- **Desktop ([`Desktop.svelte`](src/lib/components/os/Desktop.svelte))**: Observes container size with `ResizeObserver` to update `windowManager.workspaceBounds`. Renders desktop icons, open `<Window>` instances (passing app `component`, optional `menuBarComponent` snippet, and optional `statusBarComponent` snippet), and right-click `<ContextMenu>` (Refresh, New Empty Window, Icon Size [Small/Medium/Large], Reset Icons, Close All Windows).
- **Window ([`Window.svelte`](src/lib/components/os/Window.svelte))**: Pointer-capture titlebar dragging, double-click titlebar to maximize/restore, minimize/maximize/close caption buttons, and optional `menuBar` / `statusBar` / `headerActions` Svelte 5 snippets.
- **Taskbar ([`Taskbar.svelte`](src/lib/components/os/Taskbar.svelte))**: Start button, dynamically paginated window tab strip (switches to up/down pager buttons + mouse wheel scrolling when tabs overflow `MIN_TAB_WIDTH = 100px`), toast badge, and live `HH:MM` clock.
- **Start Menu ([`StartMenu.svelte`](src/lib/components/os/StartMenu.svelte))**: Left column lists `getStartMenuApps()`; right column has hardcoded **Settings** (`appId: 'settings'`) and **Leaderboard** (`appId: 'leaderboard'`) buttons; footer has **Log Out**. Closes on outside click or `Escape`.

### 4.6 App Registry (`registry.ts`)
- Defined in [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts).
- `SEEDED_APPS: AppDefinition[]` is the master list of all registered applications.
- Helper exports: `getRegisteredApps()`, `getDesktopApps()` (filters `showOnDesktop !== false`), `getStartMenuApps()` (filters `showInStartMenu !== false`), `getAppById(appId)`, `getDefaultIconPositions(workspaceHeight?, iconSize?)`.
- `AppDefinition` now supports optional `minWidth` / `minHeight` and `showOnDesktop` / `showInStartMenu` flags.

---

## 5. Registered Applications

All apps are registered in `SEEDED_APPS` inside [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts):

| `appId` | Title / Desktop Label | Singleton | Desktop / Start | Implementation |
| :--- | :--- | :--- | :--- | :--- |
| `notepad` | Untitled - Notepad / `Notepad.exe` | No | Yes / Yes | [`NotepadApp.svelte`](src/lib/apps/notepad/NotepadApp.svelte) + MenuBar + StatusBar + `notepadStore` |
| `system-info` | System Info / `SystemInfo.exe` | Yes | Yes / Yes | [`WelcomeApp.svelte`](src/lib/apps/welcome/WelcomeApp.svelte) |
| `code-typer` | CodeTyper.exe | Yes | Yes / Yes | [`CodeTyperApp.svelte`](src/lib/apps/code-typer/CodeTyperApp.svelte) + MenuBar + `codeTyperEngine.ts` |
| `conveyor-ai` | ConveyorAI.exe | Yes | Yes / Yes | [`ConveyorAiApp.svelte`](src/lib/apps/conveyor-ai/ConveyorAiApp.svelte) + MenuBar + `conveyorAiEngine.ts` |
| `settings` | Settings | Yes | No / No | [`SettingsApp.svelte`](src/lib/apps/settings/SettingsApp.svelte) (opened via Start Menu right column) |
| `leaderboard` | Leaderboard | Yes | No / No | [`EmptyApp.svelte`](src/lib/apps/EmptyApp.svelte) (opened via Start Menu right column) |
| `regex-detective` | RegexDetective.exe | Yes | Yes / Yes | [`RegexDetectiveApp.svelte`](src/lib/apps/regex-detective/RegexDetectiveApp.svelte) + MenuBar + `regexEngine.ts` |
| `logic-lab` | LogicLab.exe | Yes | Yes / Yes | [`LogicLabApp.svelte`](src/lib/apps/logic-lab/LogicLabApp.svelte) + MenuBar + `logicEngine.ts` |

> **Note**: `test-window` is no longer registered as a seeded app.

---

## 6. Implemented Feature Apps

### 6.1 Notepad (`notepad`)
Per-window document state in [`notepadStore.svelte.ts`](src/lib/apps/notepad/notepadStore.svelte.ts) (cleaned up on unmount). Supports `Tab` insertion, `F5` timestamp insertion, `Ctrl/Cmd+S` `.txt` download, Word Wrap toggle, and live `Ln / Col` cursor tracking in `NotepadStatusBar.svelte`.

### 6.2 ConveyorAI.exe (`conveyor-ai`)
3-lane conveyor belt dataset sorting game ([`conveyorAiEngine.ts`](src/lib/apps/conveyor-ai/conveyorAiEngine.ts), [`ConveyorAiApp.svelte`](src/lib/apps/conveyor-ai/ConveyorAiApp.svelte)).
- **Missions**: `spam-detector` (Standard, unlocked by default), `cyber-guard` (Elevated), `medical-ai` (Critical). Completing a mission's Boss (`>= 85%` accuracy) unlocks the next mission.
- **Gameplay**: Optional 1-step tutorial (`conveyorAiTutorialSeen`), 45-second conveyor phase where players drag clean tokens to the AI Core hopper, followed by a 5-prompt Boss Inference phase (`BOSS_VICTORY_BONUS = 1500`).
- **Persistence**: Best scores, accuracies, and boss-defeated flags are stored in `wiraSave` under `preferences.conveyorAiStats`. `ConveyorAiMenuBar.svelte` provides `Game -> Reset Progress...`.

### 6.3 CodeTyper.exe (`code-typer`)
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

### 6.4 LogicLab.exe (`logic-lab`)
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

### 6.5 RegexDetective.exe (`regex-detective`)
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

### 6.6 System Info / Welcome (`system-info`)
Uses [`WelcomeApp.svelte`](src/lib/apps/welcome/WelcomeApp.svelte) — a Welcome and tutorial window shown on first boot. Singleton, `460×360` default size.

### 6.7 Settings (`settings`)
Uses [`SettingsApp.svelte`](src/lib/apps/settings/SettingsApp.svelte) — currently exposes a single **Sound Effects** toggle checkbox bound to `soundStore.soundEffectsEnabled`. Opened via the Start Menu right column. Singleton, hidden from desktop & start menu app list.

---

## 7. Planned Applications (`programs/*.md`)
- `programs/3.md`: **RoadmapQuest.exe** — Interactive career skill tree with micro-puzzles.

---

## 8. How to Add a New App

1. Create a folder under `src/lib/apps/<app-slug>/` with your main Svelte component accepting `AppComponentProps` (`{ windowId: string; appId: string; ... }`).
2. Optionally create `menuBarComponent` and `statusBarComponent` Svelte components accepting `AppComponentProps`.
3. Add an `AppDefinition` entry to `SEEDED_APPS` in [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts).
   - Pick an icon name from `static/icons/*.svg` (without `.svg`) for `iconName`.
   - Set `singleton: true` if only one window should be open at a time.
   - Set `showOnDesktop: false` / `showInStartMenu: false` to hide from the desktop/start menu (useful for utility apps like Settings).
   - Optionally set `minWidth` / `minHeight` to enforce a minimum window size.
   - Use `wiraSave.getPreference` / `wiraSave.setPreference` for any persistent user progress/settings.
4. Keep pure logic/state machines in a separate `.ts` module so they can be unit-tested in Vitest (`node` environment) without DOM dependencies.
5. For sound effects, check `soundStore.soundEffectsEnabled` before playing Web Audio API sounds.
6. Add `data-testid` attributes to interactive elements and write Playwright E2E tests in `tests/e2e/`.

---

## 9. Conventions & Testing Notes

- **Svelte 5 Runes**: Always use `$state`, `$derived`, `$effect`, `$props`, and `{#snippet}` / `{@render}` — legacy Svelte 4 `export let` or stores (`writable`) are not used.
- **Context Menu Suppression**: Right-clicking is prevented globally (`<svelte:window oncontextmenu={(e) => e.preventDefault()} />`), with custom context menus handled on `Desktop.svelte` and stopped inside `Window.svelte`.
- **Test Selectors**: Components rely heavily on `data-testid` attributes (e.g., `lock-user-tile`, `desktop-canvas`, `desktop-icon-<appId>`, `window-<id>`, `window-titlebar-<id>`, `taskbar-tab-<id>`, `start-button`, `start-menu`, `settings-sound-effects`). Preserve existing `data-testid`s when modifying OS components so Playwright tests remain green.
- **E2E Coverage**: `desktop-shell.spec.ts`, `conveyor-ai.spec.ts`, `code-typer.spec.ts`, `logic-lab.spec.ts`. RegexDetective does not yet have a dedicated E2E spec file.
- **Bilingual content**: LogicLab UI copy (tips, feedback messages, mission objectives) is in **Indonesian**. Keep this convention when adding/modifying LogicLab content.
