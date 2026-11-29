# WiraXP (`wiraxp`)

> **A client-side Windows XP Luna-inspired interactive desktop simulation built with SvelteKit, Svelte 5 (Runes), Tailwind CSS v4, and TypeScript.**

WiraXP recreates the nostalgic Windows XP desktop experience directly in the browser—complete with a lock screen, draggable and clamped multi-window management, a paginated taskbar, persistent desktop state, and a suite of playable developer-themed mini-games and utilities.

---

## Features

### Desktop Shell & OS Simulation
- **Boot & Session Flow:** Classic XP Welcome/Lock screen (`LockScreen.svelte`) with passwordless user unlock, session state persistence (`sessionStorage`), and Start Menu Log Out.
- **Multi-Window Manager:** Draggable titlebars, double-click to maximize/restore, minimize/maximize/close controls, automatic window cascading, z-index normalization, and viewport boundary clamping.
- **Taskbar & Start Menu:** Dynamic window tab pagination (with mouse-wheel and up/down overflow controls), toast notification badges, a live system clock, and a classic two-column Start Menu.
- **Persistent Workspace:** Automatically saves desktop icon positions, icon size preferences (Small/Medium/Large), window bounds, sound settings, and game progression to `localStorage` (`wira_one_save`) with debounced autosaving.

### Built-In Applications & Mini-Games
| Application | Executable / ID | Description |
| :--- | :--- | :--- |
| **Notepad** | `Notepad.exe` (`notepad`) | Multi-instance text editor supporting `Tab` indentation, `F5` timestamps, `Ctrl/Cmd+S` `.txt` downloads, Word Wrap, and live `Ln / Col` cursor tracking. |
| **System Info** | `SystemInfo.exe` (`system-info`) | Welcome and onboarding guide for navigating the WiraXP environment. |
| **ConveyorAI** | `ConveyorAI.exe` (`conveyor-ai`) | A 3-lane dataset-sorting game featuring 3 escalating security missions (`Spam Detector`, `Cyber Guard`, `Medical AI`) and Boss Inference rounds. |
| **CodeTyper** | `CodeTyper.exe` (`code-typer`) | Developer syntax speed-typing game across **JavaScript, Python, C++, SQL, and HTML/CSS** with 3 difficulty tiers, 30s/60s Sprints, Survival health mode, auto-indentation, and a local leaderboard. |
| **LogicLab** | `LogicLab.exe` (`logic-lab`) | Interactive SVG binary logic gate & circuit simulator (`AND`, `OR`, `NOT`, `XOR`, `NAND`, `NOR`, `XNOR`, `CLOCK`, `DISPLAY_4BIT`) with 20 progressive experiments, truth-table validation, and an in-app Gate Handbook. |
| **RegexDetective** | `RegexDetective.exe` (`regex-detective`) | Cyber-forensics pattern-matching terminal game with 20 cases (Tutorial to S-BOSS), real-time match highlighting, false-lead detection, and a Detective Handbook. |
| **Settings** | `settings` | System preferences panel (accessible via the Start Menu) for toggling Web Audio API retro sound effects globally. |
| **Leaderboard** | `leaderboard` | Start Menu placeholder for cross-app high scores *(in progress)*. |

---

## Tech Stack

- **Framework:** [SvelteKit](https://kit.svelte.dev/) (`^3.2.0`) & [Svelte 5](https://svelte.dev/) (`^5.57.3`, Runes mode enforced)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (`^6.0.3`, `strict: true`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`) with custom XP Luna & Bliss theme utilities
- **Icons:** Local [Bootstrap Icons](https://icons.getbootstrap.com/) SVGs rendered via CSS `mask-image`
- **Testing:** [Vitest](https://vitest.dev/) (unit tests) & [Playwright](https://playwright.dev/) (end-to-end tests)

---

## Getting Started

### Prerequisites
- **Node.js** (v20+ recommended)
- **npm**

### Installation

```bash
npm install
```

### Development

Start the Vite development server:

```bash
npm run dev
```

### Type-Checking & Building

```bash
npm run check     # Run svelte-kit sync & svelte-check
npm run build     # Create production build
npm run preview   # Preview production build locally
```

---

## Testing

WiraXP separates pure game/OS logic from Svelte UI components so core engines can be tested directly in Node alongside browser-level E2E specs.

```bash
npm run test:unit          # Run Vitest unit tests in watch mode
npm run test:unit -- --run # Run Vitest unit tests once
npm run test:e2e           # Install browsers & run Playwright E2E tests
npm test                   # Run full unit + E2E test suite
```

---

## Project Structure

```text
WiraXP/
├── programs/                  # App & game design specifications (1.md – 5.md)
├── src/
│   ├── app.css                # Tailwind v4 entry & custom Windows XP Luna styles
│   ├── routes/
│   │   ├── +page.ts           # Disables SSR (ssr = false) for client-side OS state
│   │   └── +page.svelte       # Root shell switching between LockScreen and Desktop
│   └── lib/
│       ├── apps/              # Feature applications, pure game engines, and registry.ts
│       ├── components/os/     # Core OS UI (Desktop, Window, Taskbar, StartMenu, LockScreen)
│       ├── constants/         # Storage keys, layout metrics, z-index & cascade rules
│       ├── stores/            # Svelte 5 Runes stores (systemState, windowManager, wiraSave, sound)
│       ├── types/             # Shared TypeScript interfaces for windows, apps, and save data
│       └── utils/             # Viewport clamping & desktop icon grid geometry
├── static/icons/              # Local SVG icon library
└── tests/e2e/                 # Playwright E2E test suites
```

---

## Adding a New Application

1. **Create the App Module:** Add a folder under `src/lib/apps/<app-slug>/` with your main Svelte 5 component accepting `AppComponentProps` (`{ windowId, appId }`), plus optional `menuBarComponent` and `statusBarComponent` components.
2. **Isolate Logic:** Keep pure game state machines or evaluators in a standalone `.ts` file so they can be unit-tested with Vitest.
3. **Register the App:** Add an `AppDefinition` entry to `SEEDED_APPS` in `src/lib/apps/registry.ts` (configuring `iconName`, `defaultWidth`/`defaultHeight`, `singleton`, and visibility flags).
4. **Persist & Respect Settings:** Use `wiraSave.getPreference` / `wiraSave.setPreference` for progress storage and check `soundStore.soundEffectsEnabled` before triggering Web Audio sounds.

