# Wira One — Core Desktop Shell & Window Management Implementation Plan

> **Target:** Agent-executable specification for **Wira One** (Wireframe v1).
> **Scope:** Build **ONLY** the core Desktop Shell, Window Management Engine, Customization Persistence, and Boot/Shutdown lifecycle. Do **NOT** build real apps, mini-games, or Windows XP visual themes.

---

## 0. Architecture & Guardrails (Read Before Starting)

### 0.1 Tech Stack & Decisions
- **Framework:** SvelteKit + Svelte 5 (Runes mode) + TypeScript + Tailwind CSS v4.
- **State Management:** Svelte 5 Runes in `*.svelte.ts` reactive modules (`windowManager.svelte.ts`, `wiraSave.svelte.ts`, `systemState.svelte.ts`).
- **Component Composition:** Svelte 5 **Snippets** (`Snippet`, `{@render children()}`, `{@render menuBar?.()}`, `{@render statusBar?.()}`).
  - **CRITICAL SVELTE 5 RULE:** Never mix runes (`$props`, `$state`, `$derived`, `$effect`) with legacy `<slot>`, `export let`, `$:`, or `createEventDispatcher` inside the same component — Svelte 5 will throw a compiler error. Use pure runes + snippets + callback props everywhere.
- **SSR Policy:** Set `export const ssr = false;` in `src/routes/+page.ts` so the interactive client-side OS shell never suffers clock or `localStorage` hydration mismatches. Still guard all `window`/`localStorage` access in store modules (and support an injectable `Storage` adapter) so Vitest unit tests run cleanly in Node/jsdom.
- **Pointer Mechanics Scope (v1):**
  - **In Scope:** Window title-bar dragging, viewport clamping, minimize, maximize/restore, double-click title bar maximize, draggable desktop icons (with saved positions & reset), right-click empty-desktop context menu.
  - **Deferred to Post-v1:** Window edge/corner resizing. Keep `width` and `height` reactive in `WindowInstance` so resize handles can be added later without refactoring.
- **Testing Stack:** Vitest (unit tests for geometry & stores) + Playwright (real Chromium E2E tests for drag math, overlapping `z-index`, persistence, and shutdown/reboot).

### 0.2 STRICT Visual Wireframe Mandate
My teammate and I will skin the Windows XP look ourselves after shell mechanics are verified. **Zero visual styling bloat is allowed.**

- **Allowed Tailwind Utilities:**
  - Backgrounds: `bg-white`, `bg-neutral-50`, `bg-neutral-100`, `bg-neutral-200`, `bg-neutral-300`
  - Text: `text-neutral-900`, `text-neutral-700`, `text-neutral-600`, `text-neutral-500`, `font-sans`, `font-mono`, `text-xs`, `text-sm`, `font-semibold`, `italic`
  - Borders: `border`, `border-t`, `border-b`, `border-l`, `border-r`, `border-neutral-400`, `border-neutral-900`, `rounded-none`
  - Layout/Interaction: `flex`, `fixed`, `absolute`, `relative`, `inset-0`, `overflow-hidden`, `overflow-auto`, `select-none`, `touch-none`, `cursor-move`, `cursor-pointer`, `hidden`
- **FORBIDDEN (Must NOT appear anywhere in `src/`):**
  - Drop shadows (`shadow-*`)
  - Gradients (`bg-gradient-*`, `from-*`, `to-*`)
  - Non-neutral colors (`bg-blue-*`, `text-red-*`, etc.)
  - Rounded corners (`rounded-sm`, `rounded`, `rounded-md`, `rounded-lg`, `rounded-full`)
  - Custom icons, `<svg>` elements, image assets, emoji icons, or XP wallpapers
  - Decorative CSS animations or transitions
- **Wireframe Controls:**
  - Title bar buttons are plain text: `_` (Minimize), `[]` (Maximize) / `[=]` (Restore), `X` (Close).
  - Desktop icon graphics are plain monospace bordered boxes (e.g., `[TST]`, `[TXT]`, `[SYS]`).
  - Active vs. inactive window focus is communicated strictly via border & header contrast (`border-neutral-900` + `bg-neutral-200` when active vs. `border-neutral-400` + `bg-neutral-100` when inactive).

### 0.3 Z-Index Layer Contract

| Layer | Z-Index | Notes |
|---|---|---|
| Desktop Canvas | `z-0` | Empty workspace surface |
| Desktop Icons | `z-[1]` | Always behind open windows |
| Open Windows | Inline `10`..`999` | Managed by `windowManager`; auto-normalized at `>= 900` |
| Taskbar | `z-[1000]` | Always above windows |
| Start Menu | `z-[1100]` | Above taskbar & windows |
| Desktop Context Menu | `z-[1200]` | Above taskbar, Start Menu, and windows |
| Shutdown Screen | Exclusive render | Unmounts Desktop/Taskbar/StartMenu completely |

### 0.4 Persistence & Close Lifecycle Contract
> **Rule:** Every user customization MUST be saved upon closing (both in-OS **Shut Down** and browser tab/window close), so when the user logs/boots back in, **everything stays exactly as they left it — minus the open windows**.

- **Persisted in `localStorage` under key `wira_one_save` (`WiraSaveState`):**
  1. `iconPositions`: Custom dragged `(x, y)` coordinates for every desktop icon (keyed by `appId`).
  2. `appWindowBounds`: Remembered last `{ x, y, width, height }` placement per `appId` (re-applied the next time the user launches that app, **never** auto-opened at boot).
  3. `preferences`: Extensible key-value object (`WiraUserPreferences`) for any user-level OS customizations (ready for future XP themes, wallpaper, clock format, etc.).
- **NOT Persisted as Auto-Open State:**
  - Open windows (`windowManager.windows`) are strictly **ephemeral runtime session state**.
  - On **Shut Down** -> **Boot / Restart System**, OR after closing/reloading the browser tab, the desktop ALWAYS boots cleanly with **0 open windows** while preserving all saved customizations.
- **Close / Unload Flush Guarantee:**
  - Mutations to customizations set `dirty = true` and trigger a `250ms` debounced auto-save.
  - Root OS shell registers `pagehide`, `beforeunload`, and `visibilitychange` (`hidden`) listeners calling `wiraSave.flushNow()` synchronously so even closing the tab milliseconds after dragging an icon persists the change.
  - Clicking **Shut Down** calls `wiraSave.flushNow()`, closes all open windows (`windowManager.closeAllWindows()`), and enters the Power Off state.

### 0.5 Target Repository Structure

```text
src/
├── app.css
├── routes/
│   ├── +layout.svelte
│   ├── +page.ts                        # export const ssr = false
│   └── +page.svelte                    # Root OS Shell + unload flush listeners
└── lib/
    ├── constants/
    │   └── desktop.ts                  # Dimensions, z-index bounds, storage key
    ├── types/
    │   └── os.ts                       # AppDefinition, WindowInstance, WiraSaveState, etc.
    ├── utils/
    │   ├── geometry.ts                 # Pure clamping & grid calculation functions
    │   └── geometry.test.ts            # Vitest unit tests
    ├── apps/
    │   ├── registry.ts                 # App registry lookup + seeded placeholder apps
    │   ├── EmptyApp.svelte             # Barebones placeholder test app
    │   ├── EmptyAppMenuBar.svelte      # Optional wireframe menu bar snippet demo
    │   └── EmptyAppStatusBar.svelte    # Optional wireframe status bar snippet demo
    ├── stores/
    │   ├── wiraSave.svelte.ts          # Customization persistence & localStorage sync
    │   ├── wiraSave.test.ts            # Vitest unit tests
    │   ├── windowManager.svelte.ts     # Multi-window state, z-index, bounds, focus
    │   ├── windowManager.test.ts       # Vitest unit tests
    │   └── systemState.svelte.ts       # Power state machine ('running' | 'off') & Start Menu
    └── components/
        └── os/
            ├── Window.svelte           # Reusable wireframe window + snippets + pointer drag
            ├── DesktopIcon.svelte      # Draggable wireframe desktop icon
            ├── ContextMenu.svelte      # Right-click empty-desktop menu
            ├── Desktop.svelte          # Workspace canvas, icons, window host, ResizeObserver
            ├── Taskbar.svelte          # Start button, window tabs, save toast, HH:MM clock
            ├── StartMenu.svelte        # App launcher, Save Session, Reset Storage, Shut Down
            └── ShutdownScreen.svelte   # "It is now safe to turn off Wira One" + Boot button
tests/
└── e2e/
    └── desktop-shell.spec.ts           # Playwright full integration E2E suite
```

---

## Ticket 1: Project Scaffold, Directory Structure & TypeScript Types

### Goal
Initialize the SvelteKit (TypeScript) + Tailwind CSS v4 + Vitest + Playwright project cleanly inside the existing repository (preserving `.git` and `README.md`), configure client-side rendering for the OS route, and define all core constants, TypeScript contracts, pure geometry utilities, and the app registry skeleton.

### Step 1.1: Non-Interactive Project Scaffold
The workspace currently contains only `.git` and `README.md`. Back up `README.md`, scaffold non-interactively, restore `README.md` if overwritten, and install Playwright's Chromium binary:

```bash
cp README.md README.md.bak
npx --yes sv@latest create . --template minimal --types ts --install npm --no-add-ons --no-dir-check
npx --yes sv@latest add tailwindcss="plugins:none" vitest="usages:unit" playwright --no-git-check --install npm
mv README.md.bak README.md
npx playwright install chromium
```

> **Note for Agent:** Verify `package.json` includes scripts for `dev`, `build`, `check`, `test:unit` (Vitest), and `test:e2e` (Playwright). Ensure `playwright.config.ts` launches the built or dev server cleanly on a fixed port (e.g., `4173` via `npm run build && npm run preview` or `5173` via `npm run dev`). Ensure `vite.config.ts` runs Vitest on `src/**/*.test.ts` (excluding `tests/e2e/**`).

### Step 1.2: Base CSS & Route SSR Config
- **`src/app.css`**:
  ```css
  @import "tailwindcss";

  html,
  body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: system-ui, -apple-system, sans-serif;
  }
  ```
- **`src/routes/+layout.svelte`**: Import `../app.css` and render `{@render children()}` using Svelte 5 `$props()`.
- **`src/routes/+page.ts`**:
  ```ts
  export const ssr = false;
  ```

### Step 1.3: Constants (`src/lib/constants/desktop.ts`)
Export exact layout & engine constants:
```ts
export const STORAGE_KEY = 'wira_one_save';
export const SAVE_SCHEMA_VERSION = 1 as const;
export const AUTO_SAVE_DEBOUNCE_MS = 250;
export const TOAST_DURATION_MS = 2500;

export const TASKBAR_HEIGHT = 40;
export const TITLEBAR_HEIGHT = 32;
export const MIN_VISIBLE_WINDOW_X = 100;

export const WINDOW_BASE_X = 80;
export const WINDOW_BASE_Y = 48;
export const WINDOW_CASCADE_STEP = 28;
export const WINDOW_CASCADE_WRAP = 8;

export const Z_INDEX_BASE = 10;
export const Z_INDEX_NORMALIZE_THRESHOLD = 900;

export const ICON_START_X = 16;
export const ICON_START_Y = 16;
export const ICON_STEP_Y = 96;
export const ICON_WIDTH = 88;
export const ICON_HEIGHT = 80;
export const DRAG_THRESHOLD_PX = 4;
```

### Step 1.4: TypeScript Types (`src/lib/types/os.ts`)
Define strictly typed, JSON-safe contracts (never store Svelte `Component` references inside `WindowInstance` or `WiraSaveState`):

```ts
import type { Component } from 'svelte';

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DesktopIconPosition {
  x: number;
  y: number;
}

export interface WorkspaceBounds {
  width: number;
  height: number;
}

export interface AppComponentProps {
  windowId: string;
  appId: string;
  [key: string]: unknown;
}

export interface AppDefinition {
  appId: string;
  title: string;
  desktopLabel: string;
  /** 2-4 char wireframe placeholder badge, e.g. 'TST', 'TXT', 'SYS' */
  iconText: string;
  component: Component<AppComponentProps>;
  /** Optional custom wireframe menu bar rendered into <Window>'s menuBar snippet */
  menuBarComponent?: Component<AppComponentProps>;
  /** Optional custom wireframe status bar rendered into <Window>'s statusBar snippet */
  statusBarComponent?: Component<AppComponentProps>;
  defaultWidth: number;
  defaultHeight: number;
  minWidth?: number;
  minHeight?: number;
  singleton?: boolean;
  showOnDesktop?: boolean;
  showInStartMenu?: boolean;
  defaultProps?: Record<string, unknown>;
}

/** Serializable runtime window instance (never holds Component references) */
export interface WindowInstance {
  id: string;
  appId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  prevBounds: WindowBounds | null;
}

/** Extensible user customization bag (future XP themes, wallpaper, settings, etc.) */
export type WiraUserPreferences = Record<string, unknown>;

/**
 * Persisted to localStorage under 'wira_one_save'.
 * Stores ONLY user customizations — open windows are intentionally excluded so
 * logging/booting back in restores customizations cleanly without re-opening windows.
 */
export interface WiraSaveState {
  schemaVersion: 1;
  savedAt: string;
  iconPositions: Record<string, DesktopIconPosition>;
  appWindowBounds: Record<string, WindowBounds>;
  preferences: WiraUserPreferences;
}

export type SystemPowerState = 'running' | 'off';

export interface ContextMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  dividerAfter?: boolean;
  action: () => void;
}
```

### Step 1.5: Pure Geometry Utilities (`src/lib/utils/geometry.ts`)
Implement pure, side-effect-free functions:
1. `clampWindowPosition(x, y, width, height, workspace: WorkspaceBounds): { x: number; y: number }`
   - Keep at least `visibleX = Math.min(MIN_VISIBLE_WINDOW_X, width)` horizontally reachable on both left and right edges:
     - `minX = -(width - visibleX)`
     - `maxX = Math.max(minX, workspace.width - visibleX)`
     - `clampedX = Math.min(Math.max(x, minX), maxX)`
   - Keep the title bar strictly inside vertical workspace bounds (`0` to `workspace.height - TITLEBAR_HEIGHT`):
     - `minY = 0`
     - `maxY = Math.max(0, workspace.height - TITLEBAR_HEIGHT)`
     - `clampedY = Math.min(Math.max(y, minY), maxY)`
2. `clampIconPosition(x, y, workspace: WorkspaceBounds): DesktopIconPosition`
   - Clamps `x` to `[0, Math.max(0, workspace.width - ICON_WIDTH)]` and `y` to `[0, Math.max(0, workspace.height - ICON_HEIGHT)]`.
3. `clampContextMenuPosition(x, y, menuWidth, menuHeight, workspace: WorkspaceBounds): { x: number; y: number }`
   - Keeps floating context menu completely inside workspace bounds.
4. `computeDefaultIconPositions(appIds: string[], workspaceHeight?: number): Record<string, DesktopIconPosition>`
   - Arranges desktop icons in vertical column(s) starting at `(ICON_START_X, ICON_START_Y)` stepping down by `ICON_STEP_Y`; wraps to next column (`+ ICON_WIDTH + 16`) if exceeding `workspaceHeight - ICON_HEIGHT`.

### Step 1.6: App Registry Skeleton (`src/lib/apps/registry.ts`)
Create a typed registry interface exporting `registerApps(apps: AppDefinition[])`, `getRegisteredApps()`, `getDesktopApps()`, `getStartMenuApps()`, `getAppById(appId: string)`, and `getDefaultIconPositions(workspaceHeight?: number)`. (Seeded with `EmptyApp.svelte` instances in Ticket 6 — or earlier as needed for visual dev checks.)

### Acceptance Criteria
- [ ] `npm run check` (`svelte-check`) passes with 0 errors and 0 warnings.
- [ ] `npm run build` succeeds cleanly.
- [ ] `src/lib/utils/geometry.test.ts` passes via `npm run test:unit -- --run`, covering left/right/top/bottom window clamping, tiny viewports, icon clamping, and context menu clamping.
- [ ] Original `README.md` is preserved intact.

---

## Ticket 2: `windowManager` & `wiraSave` Svelte 5 Rune Stores

### Goal
Build the reactive core engine using Svelte 5 `.svelte.ts` modules:
1. `wiraSave.svelte.ts`: Customization persistence (`localStorage` key `wira_one_save`) with auto-save debounce, synchronous close-flush (`flushNow`), manual save feedback toast, corruption resilience, and storage reset.
2. `windowManager.svelte.ts`: Multi-window lifecycle, `zIndex` promotion & normalization, singleton enforcement, minimize/maximize/restore with `prevBounds`, clamping, and remembering per-app bounds on drag commit.

### Step 2.1: `src/lib/stores/wiraSave.svelte.ts`
Export both a factory `createWiraSaveStore(storage?: StorageAdapter)` (for deterministic Vitest unit tests) and the app singleton `export const wiraSave = createWiraSaveStore();`.

- **Storage Adapter:**
  ```ts
  export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  ```
  Defaults safely to `typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null`.

- **Reactive `$state` Fields:**
  - `iconPositions = $state<Record<string, DesktopIconPosition>>({})`
  - `appWindowBounds = $state<Record<string, WindowBounds>>({})`
  - `preferences = $state<WiraUserPreferences>({})`
  - `lastSavedAt = $state<string | null>(null)`
  - `toastMessage = $state<string | null>(null)`
  - `isDirty = $state<boolean>(false)`

- **Required Methods:**
  - `load(knownAppIds?: string[], defaultIcons?: Record<string, DesktopIconPosition>): void`
    - Reads `STORAGE_KEY` inside `try/catch`.
    - Validates `parsed?.schemaVersion === SAVE_SCHEMA_VERSION`.
    - Hydrates `iconPositions` (merging with `defaultIcons` for any newly added apps, ignoring unknown `appId`s if `knownAppIds` is provided, validating numeric finite `x`/`y`).
    - Hydrates `appWindowBounds` (validating numeric finite `x, y, width, height`, filtering unknown `appId`s).
    - Hydrates `preferences` (plain object check).
    - Sets `lastSavedAt = typeof parsed.savedAt === 'string' ? parsed.savedAt : null`, `isDirty = false`.
    - On missing/corrupt JSON: falls back gracefully to `defaultIcons` + `{}` without throwing.
  - `setIconPosition(appId: string, x: number, y: number): void` -> updates `iconPositions[appId]`, marks `isDirty = true`, calls `scheduleAutoSave()`.
  - `resetIconPositions(defaults: Record<string, DesktopIconPosition>): void` -> replaces `iconPositions` with cloned `defaults`, marks `isDirty = true`, calls `scheduleAutoSave()`.
  - `setAppWindowBounds(appId: string, bounds: WindowBounds): void` -> updates `appWindowBounds[appId]`, marks `isDirty = true`, calls `scheduleAutoSave()`.
  - `getAppWindowBounds(appId: string): WindowBounds | undefined`
  - `setPreference(key: string, value: unknown): void` -> updates `preferences[key] = value`, marks `isDirty = true`, calls `scheduleAutoSave()`.
  - `getPreference<T>(key: string, fallback: T): T`
  - `saveNow(feedbackText = 'Session saved'): boolean`
    - Cancels any pending auto-save debounce timer.
    - Serializes `{ schemaVersion: 1, savedAt: new Date().toISOString(), iconPositions, appWindowBounds, preferences }` to `storage.setItem(STORAGE_KEY, ...)`. (Wrapped in `try/catch` to handle `QuotaExceededError` / private browsing.)
    - Sets `isDirty = false`, updates `lastSavedAt`, shows `toastMessage = feedbackText` for `TOAST_DURATION_MS`.
  - `flushNow(force = false): boolean`
    - Cancels any pending auto-save debounce timer.
    - If `!this.isDirty && !force`, returns `false` (prevents overwriting a cleared state right after `resetStorage()`).
    - Synchronously writes serialized `WiraSaveState` to `storage` without showing a toast, sets `isDirty = false`.
    - **Used by `pagehide`, `beforeunload`, `visibilitychange`, and `systemState.shutdown()`.**
  - `resetStorage(defaultIcons: Record<string, DesktopIconPosition> = {}): void`
    - Cancels any pending auto-save debounce timer.
    - Calls `storage.removeItem(STORAGE_KEY)`.
    - Resets `iconPositions = { ...defaultIcons }`, `appWindowBounds = {}`, `preferences = {}`, `lastSavedAt = null`, `isDirty = false`.
    - Shows `toastMessage = 'Storage reset'` for `TOAST_DURATION_MS`.
  - `showToast(message: string): void` (resets previous toast timer cleanly).

### Step 2.2: `src/lib/stores/windowManager.svelte.ts`
Export both `createWindowManagerStore(saveStore = wiraSave)` and the app singleton `export const windowManager = createWindowManagerStore(wiraSave);`.

- **Reactive `$state` Fields:**
  - `windows = $state<WindowInstance[]>([])`
  - `activeWindowId = $state<string | null>(null)`
  - `topZIndex = $state<number>(Z_INDEX_BASE)`
  - `workspaceBounds = $state<WorkspaceBounds>({ width: 1280, height: 680 })`

- **Required Actions:**
  1. `setWorkspaceBounds(width: number, height: number): void`
     - Updates `workspaceBounds` (ignoring non-positive dimensions) and calls `clampAllToWorkspace()`.
  2. `openWindow(appConfig: AppDefinition): string`
     - **Singleton Check:** If `appConfig.singleton === true`, look for `existing = windows.find(w => w.appId === appConfig.appId)`. If found: set `existing.isMinimized = false`, call `focusWindow(existing.id)`, and return `existing.id`.
     - **Placement Calculation:**
       - Check if any instance of `appConfig.appId` is already open.
       - If NO instance is open AND `saveStore.getAppWindowBounds(appConfig.appId)` exists: use saved `{ x, y, width, height }` clamped to `workspaceBounds`.
       - Otherwise: compute cascaded position:
         `step = windows.length % WINDOW_CASCADE_WRAP`
         `rawX = WINDOW_BASE_X + step * WINDOW_CASCADE_STEP`
         `rawY = WINDOW_BASE_Y + step * WINDOW_CASCADE_STEP`
         and clamp with `clampWindowPosition(...)`.
     - Increment `topZIndex` (calling `normalizeZIndices()` if `topZIndex >= Z_INDEX_NORMALIZE_THRESHOLD`), push new `WindowInstance` with unique `id` (`crypto.randomUUID?.() ?? fallback`), set `activeWindowId = id`, return `id`.
  3. `closeWindow(id: string): void`
     - Removes window by `id`.
     - If `activeWindowId === id`, call `focusTopVisibleWindow()` (sets `activeWindowId` to the non-minimized window with the highest `zIndex`, or `null` if none).
  4. `focusWindow(id: string): void`
     - Finds window. If not found, no-op.
     - Un-minimizes if minimized (`win.isMinimized = false`).
     - If `win.zIndex !== topZIndex` or `activeWindowId !== id`: increment `topZIndex`, assign `win.zIndex = topZIndex`, normalize if `>= Z_INDEX_NORMALIZE_THRESHOLD`, set `activeWindowId = id`.
  5. `toggleMinimize(id: string): void`
     - If `win.isMinimized === true`: set `win.isMinimized = false` and `focusWindow(id)`.
     - Else: set `win.isMinimized = true`; if `activeWindowId === id`, call `focusTopVisibleWindow()`.
  6. `activateOrMinimizeFromTaskbar(id: string): void`
     - Authentic OS taskbar behavior:
       - If `win.isMinimized || activeWindowId !== id` -> `win.isMinimized = false; focusWindow(id);`
       - Else (visible AND already focused) -> `toggleMinimize(id);`
  7. `toggleMaximize(id: string): void`
     - If `!win.isMaximized`:
       - Save `win.prevBounds = { x: win.x, y: win.y, width: win.width, height: win.height }`.
       - Set `win.isMaximized = true`, `win.isMinimized = false`.
       - Call `focusWindow(id)`.
     - Else (`win.isMaximized === true`):
       - Restore from `win.prevBounds` (clamped to current `workspaceBounds`), set `win.prevBounds = null`, `win.isMaximized = false`.
       - Call `focusWindow(id)`.
  8. `updatePosition(id: string, x: number, y: number): void`
     - No-op if window not found or `win.isMaximized === true`.
     - Clamps `(x, y)` via `clampWindowPosition(x, y, win.width, win.height, workspaceBounds)`.
     - Mutates `win.x` and `win.y` directly (fine-grained Svelte 5 `$state` proxy reactivity — sibling windows do not re-render).
  9. `commitPosition(id: string): void`
     - Called on `pointerup` after a window drag finishes.
     - If window exists and `!win.isMaximized`, calls `saveStore.setAppWindowBounds(win.appId, { x: win.x, y: win.y, width: win.width, height: win.height })` so the user's preferred window placement is persisted for future launches (without hammering `localStorage` on every `pointermove`).
  10. `closeAllWindows(): void`
      - Sets `windows = []`, `activeWindowId = null`, `topZIndex = Z_INDEX_BASE`.
  11. `clampAllToWorkspace(): void`
      - Iterates non-maximized windows and clamps their `(x, y)` to `workspaceBounds`.
  12. `private normalizeZIndices(): void`
      - Sorts windows by ascending `zIndex`, re-assigns `Z_INDEX_BASE + index`, updates `topZIndex = Z_INDEX_BASE + Math.max(0, windows.length - 1)`. Guarantees windows can NEVER exceed taskbar `z-[1000]`.

### Svelte 5 Best Practices
- Use class-based `$state` fields inside `*.svelte.ts` so getters/methods are ergonomic (`windowManager.windows`, `windowManager.activeWindowId`) without `$store` auto-subscription boilerplate.
- Never serialize `windowManager.windows` into `wiraSave`.

### Acceptance Criteria
- [ ] `src/lib/stores/wiraSave.test.ts` passes: auto-save debounce (with `vi.useFakeTimers()`), `saveNow`, `flushNow` (writes when dirty, skips when clean after `resetStorage`), corrupt JSON fallback, unknown `appId` filtering, `preferences` persistence, and assertion that `wira_one_save` payload never contains a `windows` array.
- [ ] `src/lib/stores/windowManager.test.ts` passes: open + cascade, singleton focus + un-minimize, `closeWindow` active fallback, `focusWindow` + `normalizeZIndices()` capping below `1000`, `toggleMinimize`, `activateOrMinimizeFromTaskbar`, `toggleMaximize` saving/restoring `prevBounds`, `updatePosition` clamping, `commitPosition` persisting `appWindowBounds`, and `closeAllWindows`.
- [ ] `npm run check` passes with 0 errors.

---

## Ticket 3: Reusable `<Window>` Component

### Goal
Create `src/lib/components/os/Window.svelte` as a completely generic, skin-agnostic wireframe window chrome component powered by Svelte 5 Snippets, smooth pointer-capture dragging, capture-phase focusing, and content-area event isolation.

### File to Create
- `src/lib/components/os/Window.svelte`

### Component Props Contract (Svelte 5 Runes + Snippets)
```ts
import type { Snippet } from 'svelte';
import type { WindowInstance } from '$lib/types/os';

interface Props {
  windowState: WindowInstance;
  isFocused: boolean;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onMoveEnd: (id: string) => void;
  /** Required main app body snippet */
  children: Snippet;
  /** Optional custom menu bar snippet (e.g., File / Edit / Help) */
  menuBar?: Snippet;
  /** Optional custom bottom status bar snippet */
  statusBar?: Snippet;
  /** Optional extra wireframe title bar action buttons */
  headerActions?: Snippet;
  /** Optional Tailwind class override for the content body wrapper */
  contentClass?: string;
}
```
> **Design Note:** Passing callbacks (`onFocus`, `onClose`, etc.) keeps `<Window>` decoupled from global stores so it can be unit-tested or reused cleanly in isolation, while `Desktop.svelte` binds them directly to `windowManager`.

### Critical Mechanics to Implement Correctly
1. **Preserve App State While Minimized:**
   - Render the window root with `class:hidden={windowState.isMinimized}` and `aria-hidden={windowState.isMinimized}`.
   - **DO NOT** wrap `<Window>` in `{#if !windowState.isMinimized}` — unmounting would destroy internal app state (typed text, form inputs, game state) whenever a user minimizes a window!
2. **Positioning & Sizing:**
   - Outer element: `role="dialog"`, `aria-label={windowState.title}`, `data-testid="window-{windowState.id}"`, `data-app-id={windowState.appId}`, `data-focused={isFocused}`, `data-maximized={windowState.isMaximized}`.
   - Inline styles:
     - `style:z-index={windowState.zIndex}`
     - When `windowState.isMaximized`: `left: 0px; top: 0px; width: 100%; height: 100%;`
     - When normal: `left: {windowState.x}px; top: {windowState.y}px; width: {windowState.width}px; height: {windowState.height}px;`
3. **Focus vs. Inner Content Isolation (`stopPropagation`):**
   - Outer `<section>` attaches **`onpointerdowncapture={() => onFocus(windowState.id)}`** — capture phase guarantees ANY click anywhere inside the window (title bar, menu bar, inner `<input>`, `<button>`, status bar) ALWAYS focuses the window first, even if inner elements stop bubble propagation.
   - Outer `<section>` attaches `oncontextmenu={(e) => e.stopPropagation()}` so right-clicking inside a window never opens the empty-desktop context menu.
   - Content wrapper (`data-testid="window-content-{windowState.id}"`) attaches **`onpointerdown={(e) => e.stopPropagation()}`** so inner app clicks/drags/selections never bubble up to parent drag or desktop handlers.
4. **Smooth Pointer-Capture Dragging on Title Bar (`data-testid="window-titlebar-{windowState.id}"`):**
   - Local state: `isDragging`, `pointerId`, `startPointerX`, `startPointerY`, `startWinX`, `startWinY`.
   - `onpointerdown`:
     - Ignore if `e.button !== 0` (left click only).
     - Ignore if `windowState.isMaximized` is `true`.
     - Ignore if `(e.target as HTMLElement).closest('button')` (never initiate drag from `_`, `[]`, `X` controls).
     - Record start pointer & window coordinates (`e.clientX`, `e.clientY`, `windowState.x`, `windowState.y`).
     - Call `e.currentTarget.setPointerCapture(e.pointerId)`.
   - `onpointermove`:
     - If `!isDragging || e.pointerId !== pointerId`, return.
     - Compute `nextX = startWinX + (e.clientX - startPointerX)` and `nextY = startWinY + (e.clientY - startPointerY)`.
     - Call `onMove(windowState.id, nextX, nextY)`.
   - `onpointerup` / `onpointercancel`:
     - If `!isDragging || e.pointerId !== pointerId`, return.
     - Release pointer capture if still captured, set `isDragging = false`, and call `onMoveEnd(windowState.id)` (commits preferred bounds to `wiraSave`).
   - `ondblclick` on title bar:
     - Ignore if `(e.target as HTMLElement).closest('button')`.
     - Call `onToggleMaximize(windowState.id)`.
5. **Title Bar Wireframe Layout:**
   - Height `h-8 shrink-0 flex items-center justify-between px-2 border-b select-none touch-none` (`cursor-move` when not maximized).
   - Active style: `bg-neutral-200 border-neutral-900 text-neutral-900 font-semibold`.
   - Inactive style: `bg-neutral-100 border-neutral-400 text-neutral-600`.
   - Control buttons (each stops `onpointerdown={(e) => e.stopPropagation()}`):
     - Minimize: `_` (`aria-label="Minimize"`, `data-testid="window-minimize-{windowState.id}"`)
     - Maximize/Restore: `{windowState.isMaximized ? '[=]' : '[]'}` (`aria-label={windowState.isMaximized ? 'Restore' : 'Maximize'}`, `data-testid="window-maximize-{windowState.id}"`)
     - Close: `X` (`aria-label="Close"`, `data-testid="window-close-{windowState.id}"`)
6. **Optional Snippet Regions:**
   - If `menuBar` is passed: render `<div class="shrink-0 border-b border-neutral-400 bg-neutral-100 px-2 py-1 text-xs" data-testid="window-menubar-{windowState.id}">{@render menuBar()}</div>`.
   - Body: `<div class="flex-1 overflow-auto bg-white {contentClass ?? 'p-3'}" onpointerdown={(e) => e.stopPropagation()} data-testid="window-content-{windowState.id}">{@render children()}</div>`.
   - If `statusBar` is passed: render `<div class="shrink-0 border-t border-neutral-400 bg-neutral-100 px-2 py-1 text-xs text-neutral-600" data-testid="window-statusbar-{windowState.id}">{@render statusBar()}</div>`.

### Acceptance Criteria
- [ ] Pure Svelte 5 runes & snippets (`$props()`, `{@render children()}`, zero `<slot>`).
- [ ] Strict wireframe styles only (0 shadows, 0 gradients, 0 colors, 0 rounded corners).
- [ ] Clicking inner content focuses the window AND never triggers window drag.
- [ ] Dragging title bar uses delta from initial pointer coordinates + pointer capture, and calls `onMoveEnd` on `pointerup`.
- [ ] Pressing `_`, `[]`/`[=]`, `X`, or double-clicking the title bar invokes the corresponding callbacks without initiating a drag.
- [ ] Minimized window stays mounted (`hidden`) rather than unmounted.
- [ ] `npm run check` passes with 0 errors.

---

## Ticket 4: `<Desktop>`, `<DesktopIcon>`, and Right-Click `<ContextMenu>`

### Goal
Build the interactive desktop workspace surface, draggable wireframe desktop icons with persisted/resettable coordinates, the window host loop, and the viewport-clamped right-click context menu.

### Files to Create
- `src/lib/components/os/DesktopIcon.svelte`
- `src/lib/components/os/ContextMenu.svelte`
- `src/lib/components/os/Desktop.svelte`

### Step 4.1: `DesktopIcon.svelte`
- Props: `app: AppDefinition`, `x: number`, `y: number`, `isSelected: boolean`, `workspaceBounds: WorkspaceBounds`, `onSelect: (appId: string) => void`, `onLaunch: (app: AppDefinition) => void`, `onMove: (appId: string, x: number, y: number) => void`.
- Wireframe layout: `absolute w-[88px] p-1 flex flex-col items-center gap-1 select-none touch-none border text-center cursor-pointer`
  - Selected: `border-neutral-900 bg-neutral-200`
  - Unselected: `border-transparent hover:border-neutral-400 hover:bg-neutral-100`
  - Placeholder badge box: `<div class="w-10 h-10 border border-neutral-400 bg-white flex items-center justify-center font-mono text-xs text-neutral-900">[{app.iconText}]</div>`
  - Label: `<span class="text-xs leading-tight break-all text-neutral-900">{app.desktopLabel}</span>`
- **Click / Double-Click vs. Drag Disambiguation:**
  - `onpointerdown` (left click only): call `e.stopPropagation()`, `onSelect(app.appId)`, record start coords, call `setPointerCapture`.
  - `onpointermove`: once Euclidean or Manhattan distance `>= DRAG_THRESHOLD_PX` (`4px`), enter dragging mode and live-update local visual position clamped via `clampIconPosition(...)`.
  - `onpointerup` / `onpointercancel`: if dragged, call `onMove(app.appId, finalX, finalY)` (persists to `wiraSave`).
  - `ondblclick`: call `onLaunch(app)`.
  - `onkeydown`: on `Enter`, call `onLaunch(app)`.
  - `oncontextmenu={(e) => e.stopPropagation()}` so right-clicking an icon does not trigger empty-desktop context menu.
- `data-testid="desktop-icon-{app.appId}"` with `data-x={x}` and `data-y={y}`.

### Step 4.2: `ContextMenu.svelte`
- Props: `x: number`, `y: number`, `workspaceBounds: WorkspaceBounds`, `items: ContextMenuItem[]`, `onClose: () => void`.
- Measure menu element width/height (or use `bind:clientWidth` / `bind:clientHeight` with `$derived` clamping via `clampContextMenuPosition`) so right-clicking near the right/bottom edge keeps the entire menu visible inside the desktop workspace.
- Global dismiss listeners inside `$effect` (cleaned up on unmount):
  - `window.addEventListener('pointerdown', handleOutsidePointerDown)` (close if click target is outside menu root).
  - `window.addEventListener('keydown', handleKeyDown)` (close on `Escape`).
- Wireframe styling: `fixed` or `absolute` inside desktop (`z-[1200] min-w-[210px] bg-white border border-neutral-900 py-1 text-xs`).
- Each item is a full-width plain text button (`w-full text-left px-3 py-1.5 hover:bg-neutral-200 disabled:text-neutral-400`), clicking executes `item.action()` then `onClose()`.
- `data-testid="desktop-context-menu"` and `data-testid="context-menu-item-{item.id}"`.

### Step 4.3: `Desktop.svelte`
- Container: `flex-1 relative overflow-hidden bg-neutral-50 z-0` (`data-testid="desktop-canvas"`).
- **`ResizeObserver` in `$effect`:** Observes desktop container dimensions and calls `windowManager.setWorkspaceBounds(rect.width, rect.height)` (cleaning up `observer.disconnect()` on teardown).
- **Empty-Space Interactions:**
  - `onpointerdown` (when `e.target === e.currentTarget`): clears `selectedIconId = null`, closes context menu, closes Start Menu.
  - `oncontextmenu` (when `e.target === e.currentTarget`):
    - Calls `e.preventDefault()`, closes Start Menu, computes workspace-relative `(x, y)` from `e.clientX - rect.left`, `e.clientY - rect.top`, and opens `<ContextMenu>`.
- **Context Menu Actions (exact 4 required items):**
  1. `new-empty-window` — Label: `"New Empty Window"` -> launches `test-window` via `windowManager.openWindow(testWindowApp)`.
  2. `arrange-icons` — Label: `"Arrange Icons / Reset Positions"` -> calls `wiraSave.resetIconPositions(getDefaultIconPositions(workspaceBounds.height))`.
  3. `close-all-windows` — Label: `"Close All Windows"` -> calls `windowManager.closeAllWindows()`.
  4. `refresh-desktop` — Label: `"Refresh Desktop"` -> clears selection, clamps all windows (`windowManager.clampAllToWorkspace()`), clamps any out-of-bounds icons, and displays brief toast `"Desktop refreshed"`.
- **Desktop Icons Rendering:**
  - Loops over `getDesktopApps()`, reading position from `wiraSave.iconPositions[app.appId] ?? defaultPositions[app.appId]`.
- **Window Host Loop:**
  - `{#each windowManager.windows as win (win.id)}`
    - Resolves `appDef = getAppById(win.appId)`. Skip safely if missing.
    - Renders `<Window windowState={win} isFocused={windowManager.activeWindowId === win.id && !win.isMinimized} ...>`:
      - Passes `menuBar` snippet ONLY if `appDef.menuBarComponent` is defined (`{@const MenuBar = appDef.menuBarComponent}`).
      - Passes `statusBar` snippet ONLY if `appDef.statusBarComponent` is defined (`{@const StatusBar = appDef.statusBarComponent}`).
      - Renders main body: `<AppComponent windowId={win.id} appId={win.appId} {...appDef.defaultProps} />` inside default `children` snippet.

### Acceptance Criteria
- [ ] Clicking an icon selects it; double-clicking or pressing `Enter` launches the app; dragging `>= 4px` moves and persists its position in `wiraSave.iconPositions` without launching it.
- [ ] Right-clicking empty desktop opens wireframe context menu clamped to workspace bounds; right-clicking an icon or inside a window does NOT open the desktop context menu.
- [ ] All 4 context menu actions execute cleanly and dismiss the menu; clicking outside or pressing `Escape` dismisses it.
- [ ] Resizing the browser viewport updates `windowManager.workspaceBounds` and clamps windows inside view.
- [ ] `npm run check` passes with 0 errors.

---

## Ticket 5: `<Taskbar>`, `<StartMenu>`, `<ShutdownScreen>` & Root OS Shell

### Goal
Implement the boot/shutdown state machine, fixed bottom wireframe taskbar with live clock & active window tabs, Start Menu with app launcher + Save/Reset/Shut Down actions, Shutdown Power Off screen, and browser close/unload persistence hooks in `src/routes/+page.svelte`.

### Files to Create / Modify
- `src/lib/stores/systemState.svelte.ts`
- `src/lib/components/os/Taskbar.svelte`
- `src/lib/components/os/StartMenu.svelte`
- `src/lib/components/os/ShutdownScreen.svelte`
- `src/routes/+page.svelte`

### Step 5.1: `src/lib/stores/systemState.svelte.ts`
Export `createSystemStateStore(...)` and singleton `export const systemState = createSystemStateStore();`:
- Reactive `$state`:
  - `powerState = $state<SystemPowerState>('running')`
  - `isStartMenuOpen = $state<boolean>(false)`
- Methods:
  - `toggleStartMenu(): void`
  - `closeStartMenu(): void`
  - `shutdown(): void`:
    1. `isStartMenuOpen = false`
    2. `wiraSave.flushNow()` — guarantees every pending user customization is written to `localStorage` before closing!
    3. `windowManager.closeAllWindows()` — closes all open ephemeral windows.
    4. `powerState = 'off'`
  - `boot(): void`:
    1. Re-hydrates customizations from `localStorage`: `wiraSave.load(knownAppIds, getDefaultIconPositions(windowManager.workspaceBounds.height))`
    2. Ensures `windowManager.windows` is empty (`windowManager.closeAllWindows()`) — boots to a clean desktop with **0 open windows** and **all customizations intact**.
    3. `isStartMenuOpen = false`
    4. `powerState = 'running'`

### Step 5.2: `Taskbar.svelte`
- Fixed bottom bar: `h-10 shrink-0 w-full border-t border-neutral-400 bg-neutral-200 px-1 flex items-center justify-between gap-2 select-none z-[1000]` (`data-testid="taskbar"`).
- **Left — Start Button:**
  - Plain wireframe button (`data-testid="start-button"`, `data-start-toggle="true"`, `aria-expanded={systemState.isStartMenuOpen}`): `"Start"`.
  - Pressed state when open: `bg-neutral-300 border-neutral-900 font-semibold`; closed: `bg-neutral-100 border-neutral-400 hover:bg-white`.
- **Center — Active Window Tabs (`flex-1 flex items-center gap-1 overflow-x-auto min-w-0`):**
  - Renders a button per `win` in `windowManager.windows` (`data-testid="taskbar-tab-{win.id}"`, `data-active={isFocused}`):
    - Click invokes `windowManager.activateOrMinimizeFromTaskbar(win.id)` and `systemState.closeStartMenu()`.
    - Active & visible: `bg-white border-neutral-900 font-semibold text-neutral-900`
    - Inactive & visible: `bg-neutral-100 border-neutral-400 text-neutral-700`
    - Minimized: `bg-neutral-100 border-neutral-400 text-neutral-500 italic`
    - Truncate long titles cleanly (`max-w-[180px] truncate`).
- **Right — System Tray (`shrink-0 border-l border-neutral-400 pl-2 flex items-center gap-2 text-xs font-mono`):**
  - Optional save toast badge: `{#if wiraSave.toastMessage}<span data-testid="save-toast" class="border border-neutral-900 bg-white px-1.5 py-0.5 text-neutral-900">{wiraSave.toastMessage}</span>{/if}`
  - Live Clock (`data-testid="system-clock"`): formats current `Date` as 24-hour `HH:MM` (zero-padded, e.g., `09:05`). Updated via `$effect` with `setInterval(..., 1000)` and `return () => clearInterval(timer)` cleanup!

### Step 5.3: `StartMenu.svelte`
- Wireframe popup positioned directly above Start button: `fixed bottom-10 left-0 w-64 bg-white border border-neutral-900 z-[1100] flex flex-col text-sm` (`data-testid="start-menu"`).
- Outside-click & `Escape` dismissal inside `$effect`:
  - Ignore `pointerdown` if target is inside the Start Menu element OR inside `[data-start-toggle="true"]` (so clicking the Start button toggles cleanly without double-toggling!).
- Sections separated by `border-b border-neutral-400`:
  1. **Header:** `<div class="bg-neutral-200 px-3 py-2 font-semibold border-b border-neutral-400">Wira One</div>`
  2. **Programs List:** Maps `getStartMenuApps()`. Clicking an app calls `windowManager.openWindow(app)` and `systemState.closeStartMenu()`. (`data-testid="start-app-{app.appId}"`)
  3. **Persistence Actions:**
     - `"Save Session"` (`data-testid="start-save-session"`): calls `wiraSave.saveNow('Session saved')`, closes Start Menu.
     - `"Reset Storage"` (`data-testid="start-reset-storage"`): calls `wiraSave.resetStorage(getDefaultIconPositions(windowManager.workspaceBounds.height))`, `windowManager.closeAllWindows()`, closes Start Menu.
  4. **Power Footer:**
     - `"Shut Down"` (`data-testid="start-shutdown"`): calls `systemState.shutdown()`.

### Step 5.4: `ShutdownScreen.svelte`
- Fullscreen centered wireframe screen: `h-screen w-screen bg-neutral-100 flex items-center justify-center p-4` (`data-testid="shutdown-screen"`).
- Centered wireframe card (`border border-neutral-900 bg-white p-8 max-w-md w-full text-center flex flex-col items-center gap-4`):
  - Title: `Wira One`
  - Message: `It is now safe to turn off Wira One.`
  - Button (`data-testid="boot-button"`): `Boot / Restart System` -> calls `systemState.boot()`.

### Step 5.5: Root OS Shell (`src/routes/+page.svelte`)
- On mount (`$effect` / `onMount`):
  - Hydrate customizations once via `wiraSave.load(getRegisteredApps().map(a => a.appId), getDefaultIconPositions())`.
  - **Attach Close/Unload Persistence Listeners** (with full cleanup):
    ```ts
    const handleFlush = () => {
      wiraSave.flushNow();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wiraSave.flushNow();
      }
    };

    window.addEventListener('pagehide', handleFlush);
    window.addEventListener('beforeunload', handleFlush);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', handleFlush);
      window.removeEventListener('beforeunload', handleFlush);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
    ```
- Render exclusively based on `systemState.powerState`:
  ```svelte
  {#if systemState.powerState === 'off'}
    <ShutdownScreen />
  {:else}
    <main class="h-screen w-screen flex flex-col overflow-hidden bg-neutral-50">
      <Desktop />
      <Taskbar />
      {#if systemState.isStartMenuOpen}
        <StartMenu />
      {/if}
    </main>
  {/if}
  ```

### Acceptance Criteria
- [ ] Start button opens/closes Start Menu; clicking outside or pressing `Escape` dismisses it.
- [ ] Taskbar displays open window tabs, highlights only the currently focused non-minimized window, and toggles focus/minimize accurately.
- [ ] System tray renders a live `HH:MM` clock and shows feedback toasts on Save Session and Reset Storage.
- [ ] Clicking **Shut Down** flushes customizations, closes all windows, unmounts the desktop, and displays `"It is now safe to turn off Wira One."`.
- [ ] Clicking **Boot / Restart System** restores the desktop with **0 open windows** and **all customizations preserved**.
- [ ] Closing/reloading the browser tab flushes customizations via `pagehide`/`beforeunload`/`visibilitychange` and boots cleanly with **0 open windows** and **all customizations preserved**.
- [ ] `npm run check` passes with 0 errors.

---

## Ticket 6: `EmptyApp.svelte` Placeholder & Full Integration / E2E Verification

### Goal
Create the barebones dummy test app (`EmptyApp.svelte`) + optional wireframe menu/status bar snippets, seed 3 placeholder desktop apps to prove multi-window & singleton behavior without building real apps, and execute a comprehensive automated Vitest + Playwright verification suite plus a wireframe compliance audit.

### Step 6.1: Placeholder Test App & Optional Snippets
1. **`src/lib/apps/EmptyApp.svelte`**:
   - Props: `windowId: string`, `appId: string`, `description?: string`.
   - Barebones wireframe body (`flex flex-col gap-3 text-sm text-neutral-900`):
     - Displays `App ID: {appId}` and `Window ID: {windowId}` in `font-mono text-xs`.
     - Displays `description` text.
     - **Inner-State & Event-Isolation Probe:**
       - Plain `<input type="text" bind:value={draftText} placeholder="Type to test focus & minimize state..." data-testid="empty-app-input-{windowId}" class="border border-neutral-400 bg-white px-2 py-1 text-xs" />`
       - Plain `<button type="button" onclick={() => count += 1} data-testid="empty-app-counter-{windowId}" class="border border-neutral-400 bg-neutral-100 px-2 py-1 text-xs w-fit">Clicks: {count}</button>`
       - Proves: (a) interacting with inputs/buttons focuses the window without dragging it (`stopPropagation`), and (b) minimizing & restoring preserves component state (`draftText`, `count`).
     - **Customization Persistence Probe:**
       - Plain checkbox/button toggling `wiraSave.setPreference('wireframeTestPref', !prefValue)` (`data-testid="empty-app-pref-toggle-{windowId}"`) displaying current state (`Saved Custom Pref: ON / OFF`) — proves arbitrary user customizations survive Shut Down and page reload!
2. **`src/lib/apps/EmptyAppMenuBar.svelte`** (optional snippet demo):
   - Plain wireframe bar: `File | Edit | View | Help` (plain text spans/buttons, `text-xs`).
3. **`src/lib/apps/EmptyAppStatusBar.svelte`** (optional snippet demo):
   - Plain wireframe bar: `Status: Ready (Window {windowId.slice(0, 6)})`.

### Step 6.2: Seed Placeholder Registry (`src/lib/apps/registry.ts`)
Seed exactly 3 placeholder entries — **all powered by `EmptyApp.svelte`** (no real apps!):
1. **`test-window`**: `desktopLabel: 'TestWindow.exe'`, `title: 'Test Window'`, `iconText: 'TST'`, `defaultWidth: 420`, `defaultHeight: 280`, `singleton: false` (minimal `<Window>` without menu/status bar).
2. **`notepad`**: `desktopLabel: 'Notepad.exe'`, `title: 'Untitled - Notepad'`, `iconText: 'TXT'`, `defaultWidth: 460`, `defaultHeight: 320`, `singleton: false`, `menuBarComponent: EmptyAppMenuBar`, `statusBarComponent: EmptyAppStatusBar` (proves optional `<Window>` snippets!).
3. **`system-info`**: `desktopLabel: 'SystemInfo.exe'`, `title: 'System Info'`, `iconText: 'SYS'`, `defaultWidth: 380`, `defaultHeight: 240`, `singleton: true` (proves singleton focus + un-minimize!).

### Step 6.3: Playwright E2E Test Suite (`tests/e2e/desktop-shell.spec.ts`)
Write automated Playwright tests covering EVERY shell requirement in real Chromium:

1. **Multi-Window Launch, Dragging & Viewport Clamping:**
   - Double-click `TestWindow.exe` twice -> assert 2 open windows with cascaded positions.
   - Drag first window title bar by `(+120, +80)` -> assert bounding box moved accordingly.
   - Drag window far past top (`y = -500`), far past taskbar (`y = 5000`), and far left/right (`x = -5000`, `x = 5000`) -> assert title bar remains visible and clickable above the taskbar and inside horizontal clamp bounds.
2. **Overlapping `z-index`, Content `stopPropagation`, and Minimize State Preservation:**
   - Open `TestWindow.exe` and `Notepad.exe` (verifying `Notepad.exe` renders `window-menubar-*` and `window-statusbar-*` while `TestWindow.exe` does not).
   - Overlap both windows; click the `<input>` inside the lower window -> assert lower window's computed `z-index` becomes strictly greater than the other window's `z-index`.
   - Drag mouse across the content `<input>` area -> assert the window's `(x, y)` coordinates do **NOT** move.
   - Type `"hello wira"` into `<input>`, click Minimize (`_`) -> assert window is hidden, click its Taskbar tab -> assert window returns focused AND `<input>` still has `"hello wira"`.
   - Click the active window's Taskbar tab again -> assert it minimizes.
3. **Singleton Enforcement:**
   - Double-click `SystemInfo.exe` -> 1 window open.
   - Minimize it -> double-click `SystemInfo.exe` again -> assert total `SystemInfo.exe` windows is still `1`, now visible and focused.
4. **Maximize / Restore & Double-Click Title Bar:**
   - Drag `TestWindow.exe` to a known position, record bounding box.
   - Double-click title bar -> assert `data-maximized="true"` and window fills desktop height without overlapping the Taskbar.
   - Click `[=]` Restore button -> assert `data-maximized="false"` and bounding box restores to exact `prevBounds`.
5. **Desktop Icons Drag & Right-Click Context Menu:**
   - Drag `TestWindow.exe` desktop icon by `(+150, +100)` -> assert updated icon coordinates and verify it did NOT launch a window.
   - Right-click inside an open window -> assert `[data-testid="desktop-context-menu"]` does **NOT** appear.
   - Right-click empty desktop -> assert `[data-testid="desktop-context-menu"]` appears at cursor.
   - Click `New Empty Window` -> new window opens, menu closes.
   - Right-click empty desktop -> click `Close All Windows` -> 0 windows remain.
   - Right-click empty desktop -> click `Arrange Icons / Reset Positions` -> `TestWindow.exe` icon returns to default column position.
   - Right-click empty desktop -> click `Refresh Desktop` -> toast/refresh succeeds, menu closes.
   - Right-click empty desktop -> press `Escape` (and test clicking empty space) -> menu dismisses.
6. **Start Menu, Live Clock, Customization Persistence on Close/Reload & Shut Down / Reboot:**
   - Assert `[data-testid="system-clock"]` matches `/^\d{2}:\d{2}$/`.
   - Drag `TestWindow.exe` desktop icon to custom coordinates `(240, 180)`.
   - Open `Notepad.exe` from Start Menu, drag it to a custom position, toggle `empty-app-pref-toggle-*` to `ON`.
   - Open Start Menu -> click `Save Session` -> assert `[data-testid="save-toast"]` displays `"Session saved"`.
   - **Test Shut Down -> Boot Flow:**
     - Open Start Menu -> click `Shut Down`.
     - Assert `[data-testid="shutdown-screen"]` is visible with text `"It is now safe to turn off Wira One."`, and `[data-testid="desktop-canvas"]` + `[data-testid="taskbar"]` are NOT rendered.
     - Click `[data-testid="boot-button"]` (`Boot / Restart System`).
     - Assert desktop loads with **0 open windows**.
     - Assert `TestWindow.exe` icon is STILL at its customized `(240, 180)` coordinates.
     - Launch `Notepad.exe` -> assert it opens at its remembered custom position AND `Saved Custom Pref: ON` is still preserved!
   - **Test Browser Tab Close / Reload Flow:**
     - Drag `SystemInfo.exe` icon to a new custom position and immediately call `page.reload()` (triggers `pagehide`/`beforeunload` flush before debounce expires!).
     - Assert desktop boots with **0 open windows**.
     - Assert BOTH `TestWindow.exe` AND `SystemInfo.exe` icon customizations survived the reload intact!
   - **Test Reset Storage:**
     - Open Start Menu -> click `Reset Storage`.
     - Assert `localStorage.getItem('wira_one_save')` is `null` and desktop icons snapped back to default positions.

### Step 6.4: Wireframe Compliance & Final Verification Commands
The autonomous agent must run ALL of the following and verify zero failures before completing Ticket 6:

```bash
# 1. TypeScript & Svelte 5 compiler verification
npm run check

# 2. Unit tests (geometry + wiraSave + windowManager)
npm run test:unit -- --run

# 3. Production build check
npm run build

# 4. Playwright E2E integration tests
npm run test:e2e

# 5. Wireframe visual audit (must return 0 matches!)
! grep -rnE "(shadow-|bg-gradient|from-|to-|bg-blue|bg-red|bg-green|rounded-(sm|md|lg|xl|full)|<svg)" src/
```

### Final Acceptance Criteria
- [ ] All 3 placeholder apps launch cleanly using `EmptyApp.svelte` (zero real apps built).
- [ ] `npm run check`, `npm run build`, `npm run test:unit -- --run`, and `npm run test:e2e` ALL pass with 0 errors.
- [ ] Wireframe visual audit grep returns 0 matches (pure colorless wireframe UI).
- [ ] Every user customization (icon positions, remembered per-app window bounds, preferences) persists seamlessly across both in-OS Shut Down/Boot and browser tab close/reload, while open windows always start cleanly closed (`[]`) upon booting back in.
