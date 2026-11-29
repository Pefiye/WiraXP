# WiraXP (`wiraxp`) — Project Overview for LLMs

> **WiraXP** (also branded **Wira One** / **Wldnz Wira XP** in UI copy) is a client-side **Windows XP-inspired interactive desktop simulation** built with SvelteKit 3, Svelte 5 (Runes mode), Tailwind CSS v4, and TypeScript. It provides a draggable/clamped multi-window desktop shell, persistent user customizations, and playable mini-applications/games.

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
│   ├── 2.md                        # App 2: CodeTyper.exe (planned spec)
│   ├── 3.md                        # App 3: RoadmapQuest.exe (planned spec)
│   ├── 4.md                        # App 4: LogicLab.exe (planned spec)
│   └── 5.md                        # App 5: RegexDetective.exe (planned spec)
├── src/
│   ├── app.css                     # Tailwind import + XP Luna / Bliss CSS classes
│   ├── app.html                    # HTML shell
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
│       │   └── wiraSave.test.ts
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
│           ├── EmptyApp.svelte         # Generic wireframe placeholder app (also EmptyAppMenuBar/StatusBar.svelte)
│           ├── notepad/
│           │   ├── notepadStore.svelte.ts
│           │   ├── NotepadApp.svelte
│           │   ├── NotepadMenuBar.svelte
│           │   └── NotepadStatusBar.svelte
│           └── conveyor-ai/
│               ├── conveyorAiEngine.ts # Pure game logic, mission configs, scoring, accuracy, boss evaluation
│               ├── conveyorAiEngine.test.ts
│               ├── ConveyorAiApp.svelte
│               └── ConveyorAiMenuBar.svelte
├── static/
│   ├── icons/*.svg                 # Bootstrap SVG icon set
│   └── robots.txt
└── tests/e2e/
    ├── desktop-shell.spec.ts       # E2E tests for desktop shell, windowing, taskbar, persistence, notepad
    └── conveyor-ai.spec.ts         # E2E tests for ConveyorAI.exe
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

### 4.3 Persistence (`WiraSaveStore`)
- Defined in [`src/lib/stores/wiraSave.svelte.ts`](src/lib/stores/wiraSave.svelte.ts) and exported as singleton `wiraSave`.
- Persists to `localStorage` under `STORAGE_KEY` (`'wira_one_save'`) with `schemaVersion: 1`.
- **What is saved** (`WiraSaveState` in [`src/lib/types/os.ts`](src/lib/types/os.ts)):
  - `iconPositions: Record<string, DesktopIconPosition>`
  - `appWindowBounds: Record<string, WindowBounds>` (committed on window drag end)
  - `preferences: Record<string, unknown>` (e.g., `desktopIconSize`, `conveyorAiStats`, `conveyorAiTutorialSeen`, `wireframeTestPref`)
  - **Open windows are intentionally NOT persisted** across reloads/logouts.
- **Autosave & Flush**: Mutations call `markDirtyAndSchedule()` (250ms debounce). `src/routes/+page.svelte` registers `pagehide`, `beforeunload`, and `visibilitychange` (`hidden`) handlers to call `wiraSave.flushNow()`.
- **Toast Notifications**: `toastMessage` is displayed in [`Taskbar.svelte`](src/lib/components/os/Taskbar.svelte) for `TOAST_DURATION_MS` (`2500ms`).

### 4.4 Desktop Shell & UI Components
- **Desktop ([`Desktop.svelte`](src/lib/components/os/Desktop.svelte))**: Observes container size with `ResizeObserver` to update `windowManager.workspaceBounds`. Renders desktop icons, open `<Window>` instances (passing app `component`, optional `menuBarComponent` snippet, and optional `statusBarComponent` snippet), and right-click `<ContextMenu>` (Refresh, New Empty Window, Icon Size [Small/Medium/Large], Reset Icons, Close All Windows).
- **Window ([`Window.svelte`](src/lib/components/os/Window.svelte))**: Pointer-capture titlebar dragging, double-click titlebar to maximize/restore, minimize/maximize/close caption buttons, and optional `menuBar` / `statusBar` / `headerActions` Svelte 5 snippets.
- **Taskbar ([`Taskbar.svelte`](src/lib/components/os/Taskbar.svelte))**: Start button, dynamically paginated window tab strip (switches to up/down pager buttons + mouse wheel scrolling when tabs overflow `MIN_TAB_WIDTH = 100px`), toast badge, and live `HH:MM` clock.
- **Start Menu ([`StartMenu.svelte`](src/lib/components/os/StartMenu.svelte))**: Left column lists `getStartMenuApps()`; right column has hardcoded **Settings** (`appId: 'settings'`) and **Leaderboard** (`appId: 'leaderboard'`) buttons; footer has **Log Out**. Closes on outside click or `Escape`.

---

## 5. Registered Applications

All apps are registered in `SEEDED_APPS` inside [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts):

| `appId` | Title / Desktop Label | Singleton | Desktop / Start | Implementation |
| :--- | :--- | :--- | :--- | :--- |
| `test-window` | Test Window / `TestWindow.exe` | No | Yes / Yes | [`EmptyApp.svelte`](src/lib/apps/EmptyApp.svelte) |
| `notepad` | Untitled - Notepad / `Notepad.exe` | No | Yes / Yes | [`NotepadApp.svelte`](src/lib/apps/notepad/NotepadApp.svelte) + MenuBar + StatusBar + `notepadStore` |
| `system-info` | System Info / `SystemInfo.exe` | Yes | Yes / Yes | [`EmptyApp.svelte`](src/lib/apps/EmptyApp.svelte) |
| `conveyor-ai` | `ConveyorAI.exe` | Yes | Yes / Yes | [`ConveyorAiApp.svelte`](src/lib/apps/conveyor-ai/ConveyorAiApp.svelte) + MenuBar + `conveyorAiEngine.ts` |
| `settings` | Settings | Yes | No / No | [`EmptyApp.svelte`](src/lib/apps/EmptyApp.svelte) (opened via Start Menu right column) |
| `leaderboard` | Leaderboard | Yes | No / No | [`EmptyApp.svelte`](src/lib/apps/EmptyApp.svelte) (opened via Start Menu right column) |

### Implemented Feature Apps
1. **Notepad (`notepad`)**: Per-window document state in [`notepadStore.svelte.ts`](src/lib/apps/notepad/notepadStore.svelte.ts) (cleaned up on unmount). Supports `Tab` insertion, `F5` timestamp insertion, `Ctrl/Cmd+S` `.txt` download, Word Wrap toggle, and live `Ln / Col` cursor tracking in `NotepadStatusBar.svelte`.
2. **ConveyorAI.exe (`conveyor-ai`)**: 3-lane conveyor belt dataset sorting game ([`conveyorAiEngine.ts`](src/lib/apps/conveyor-ai/conveyorAiEngine.ts), [`ConveyorAiApp.svelte`](src/lib/apps/conveyor-ai/ConveyorAiApp.svelte)).
   - **Missions**: `spam-detector` (Standard, unlocked by default), `cyber-guard` (Elevated), `medical-ai` (Critical). Completing a mission's Boss (`>= 85%` accuracy) unlocks the next mission.
   - **Gameplay**: Optional 1-step tutorial (`conveyorAiTutorialSeen`), 45-second conveyor phase where players drag clean tokens to the AI Core hopper and let/keep toxic tokens off (or sort per engine rules), followed by a 5-prompt Boss Inference phase (`BOSS_VICTORY_BONUS = 1500`).
   - **Persistence**: Best scores, accuracies, and boss-defeated flags are stored in `wiraSave` under `preferences.conveyorAiStats`. `ConveyorAiMenuBar.svelte` provides `Game -> Reset Progress...`.

### Planned Applications (`programs/*.md`)
- `programs/2.md`: **CodeTyper.exe** — Developer syntax speed-typing simulator.
- `programs/3.md`: **RoadmapQuest.exe** — Interactive career skill tree with micro-puzzles.
- `programs/4.md`: **LogicLab.exe** — Visual logic gate & circuit simulator.
- `programs/5.md`: **RegexDetective.exe** — Pattern-matching cyber forensics terminal.

---

## 6. How to Add a New App

1. Create a folder under `src/lib/apps/<app-slug>/` with your main Svelte component accepting `AppComponentProps` (`{ windowId: string; appId: string; ... }`).
2. Optionally create `menuBarComponent` and `statusBarComponent` Svelte components accepting `AppComponentProps`.
3. Add an `AppDefinition` entry to `SEEDED_APPS` in [`src/lib/apps/registry.ts`](src/lib/apps/registry.ts).
   - Pick an icon name from `static/icons/*.svg` (without `.svg`) for `iconName`.
   - Set `singleton: true` if only one window should be open at a time.
   - Use `wiraSave.getPreference` / `wiraSave.setPreference` for any persistent user progress/settings.
4. Keep pure logic/state machines in a separate `.ts` module so they can be unit-tested in Vitest (`node` environment) without DOM dependencies.
5. Add `data-testid` attributes to interactive elements and write Playwright E2E tests in `tests/e2e/`.

---

## 7. Conventions & Testing Notes

- **Svelte 5 Runes**: Always use `$state`, `$derived`, `$effect`, `$props`, and `{#snippet}` / `{@render}` — legacy Svelte 4 `export let` or stores (`writable`) are not used.
- **Context Menu Suppression**: Right-clicking is prevented globally (`<svelte:window oncontextmenu={(e) => e.preventDefault()} />`), with custom context menus handled on `Desktop.svelte` and stopped inside `Window.svelte`.
- **Test Selectors**: Components rely heavily on `data-testid` attributes (e.g., `lock-user-tile`, `desktop-canvas`, `desktop-icon-<appId>`, `window-<id>`, `window-titlebar-<id>`, `taskbar-tab-<id>`, `start-button`, `start-menu`). Preserve existing `data-testid`s when modifying OS components so Playwright tests remain green.
