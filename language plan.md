# Agent Implementation Specification: Bilingual Switch (`en` / `id`)

## Strict Rules for the Coding Agent

1. **Svelte 5 Runes Only:** Never use `export let`, `$:`, or `svelte/store` (`writable`/`derived`). Use `$state`, `$derived`, `$effect`, and `$props()`.
2. **Preserve Test IDs:** Do NOT rename or remove any existing `data-testid` attributes (e.g., `settings-sound-effects`, `start-button`, `lock-user-tile`).
3. **Pure Engine Separation:** Never import `localeStore` inside pure `.ts` game engines (`codeTyperEngine.ts`, `logicEngine.ts`, `regexEngine.ts`, `conveyorAiEngine.ts`). Keep engines returning state/codes and resolve text in `.svelte` components.
4. **Do Not Translate Code/Regex Logs:** Keep programming code snippets (`snippets.ts`) and RegexDetective `logText` / `targetRegexPattern` untouched so regex patterns and typing mechanics do not break.

---

## Step 1: Create i18n Types & Dictionaries

### 1.1 Create `src/lib/i18n/types.ts`

Define the `Locale` union and strict `TranslationSchema` interface so TypeScript enforces identical keys across both languages:

```ts
export type Locale = 'en' | 'id';

export interface TranslationSchema {
	os: {
		start: string;
		logOut: string;
		settings: string;
		leaderboard: string;
		lockPrompt: string;
		contextMenu: {
			refresh: string;
			newEmptyWindow: string;
			iconSize: string;
			small: string;
			medium: string;
			large: string;
			resetIcons: string;
			closeAllWindows: string;
		};
		toast: {
			saved: string;
		};
	};
	apps: {
		notepad: string;
		systemInfo: string;
		codeTyper: string;
		conveyorAi: string;
		settings: string;
		leaderboard: string;
		regexDetective: string;
		logicLab: string;
	};
	settings: {
		title: string;
		soundEffectsLabel: string;
		soundEffectsDesc: string;
		languageLabel: string;
		languageDesc: string;
		english: string;
		indonesian: string;
	};
	// Expand namespaces for: welcome, notepad, conveyorAi, codeTyper, logicLab, regexDetective
}

```

### 1.2 Create `src/lib/i18n/en.ts` and `src/lib/i18n/id.ts`

* Export `export const en: TranslationSchema = { ... }` in `src/lib/i18n/en.ts`.
* Export `export const id: TranslationSchema = { ... }` in `src/lib/i18n/id.ts`.
* For dynamic strings with variables, use arrow functions in the schema (e.g., `cursorPos: (ln: number, col: number) => \`Ln ${ln}, Col ${col}``) instead of string interpolation libraries.

---

## Step 2: Create `LocaleStore` (`src/lib/stores/locale.svelte.ts`)

Create `src/lib/stores/locale.svelte.ts` mirroring `src/lib/stores/sound.svelte.ts`:

```ts
import { wiraSave } from './wiraSave.svelte';
import { en } from '$lib/i18n/en';
import { id } from '$lib/i18n/id';
import type { Locale, TranslationSchema } from '$lib/i18n/types';

const DICTIONARIES: Record<Locale, TranslationSchema> = { en, id };
const PREFERENCE_KEY = 'language';

class LocaleStore {
	#current = $state<Locale>(
		wiraSave.getPreference<Locale>(PREFERENCE_KEY, 'en') === 'id' ? 'id' : 'en'
	);

	t = $derived<TranslationSchema>(DICTIONARIES[this.#current]);

	get current(): Locale {
		return this.#current;
	}

	set current(value: Locale) {
		if (value !== 'en' && value !== 'id') return;
		this.#current = value;
		wiraSave.setPreference(PREFERENCE_KEY, value);
		wiraSave.flushNow();
	}

	setLocale(value: Locale): void {
		this.current = value;
	}
}

export const localeStore = new LocaleStore();

```

### Sync `<html lang>` in `src/routes/+page.svelte`

Inside `src/routes/+page.svelte`, import `localeStore` and add:

```ts
$effect(() => {
	document.documentElement.lang = localeStore.current;
});

```

---

## Step 3: Update Settings UI (`src/lib/apps/settings/SettingsApp.svelte`)

1. Import `localeStore` from `$lib/stores/locale.svelte` and `type { Locale }` from `$lib/i18n/types`.
2. Keep the existing Sound Effects checkbox (`data-testid="settings-sound-effects"`) intact, replacing its hardcoded label text with `localeStore.t.settings.soundEffectsLabel`.


3. Add a Language control block with `data-testid="settings-language-select"`:
```svelte
<div class="flex items-center justify-between gap-4">
	<div>
		<label for="language-select" class="font-bold text-xs">
			{localeStore.t.settings.languageLabel}
		</label>
		<p class="text-[11px] text-gray-600">{localeStore.t.settings.languageDesc}</p>
	</div>
	<select
		id="language-select"
		data-testid="settings-language-select"
		value={localeStore.current}
		onchange={(e) => localeStore.setLocale(e.currentTarget.value as Locale)}
		class="border border-gray-400 bg-white px-2 py-1 text-xs"
	>
		<option value="en">{localeStore.t.settings.english}</option>
		<option value="id">{localeStore.t.settings.indonesian}</option>
	</select>
</div>

```



---

## Step 4: Replace Hardcoded Strings File-by-File

Execute in this exact order, running `npm run check` after each group:

### Group A: OS Shell & Chrome

1. `src/lib/components/os/LockScreen.svelte`: Replace login prompt / helper text with `localeStore.t.os.*`.


2. `src/lib/components/os/Taskbar.svelte`: Replace `"Start"` button text with `localeStore.t.os.start`.


3. `src/lib/components/os/StartMenu.svelte`: Replace `"Settings"`, `"Leaderboard"`, and `"Log Out"` labels with `localeStore.t.os.*`.


4. `src/lib/components/os/Desktop.svelte` & `ContextMenu.svelte`: Replace desktop right-click menu labels (`Refresh`, `New Empty Window`, `Icon Size`, `Small`, `Medium`, `Large`, `Reset Icons`, `Close All Windows`) with `localeStore.t.os.contextMenu.*`.


5. `src/lib/stores/wiraSave.svelte.ts`: Replace hardcoded save toast string with `localeStore.t.os.toast.saved` (or check if tests assert exact toast text before changing; inspect `tests/e2e/desktop-shell.spec.ts` first).



### Group B: App Titles & Utility Apps

1. `src/lib/apps/registry.ts` & `src/lib/components/os/Window.svelte`:
* Keep `AppDefinition.title` as the fallback string, or add an optional `titleKey?: keyof TranslationSchema['apps']` on `AppDefinition` in `src/lib/types/os.ts`.


* In `Window.svelte` and `Taskbar.svelte`, resolve the displayed title via `app?.titleKey ? localeStore.t.apps[app.titleKey] : window.title` so already-open windows and taskbar tabs switch languages live.
* Keep desktop `.exe` icon labels (`Notepad.exe`, `LogicLab.exe`, etc.) as executable filenames unless localized subtitles are desired.


2. `src/lib/apps/welcome/WelcomeApp.svelte`: Move all welcome/tutorial paragraphs and button labels into `localeStore.t.welcome`.


3. `src/lib/apps/notepad/NotepadApp.svelte`, `NotepadMenuBar.svelte`, `NotepadStatusBar.svelte`: Move menu items (`File`, `Edit`, `View`, `New`, `Save`, `Word Wrap`, `Ln / Col`) into `localeStore.t.notepad`.



### Group C: Game Apps

1. **`ConveyorAI.exe`**: Localize UI text in `ConveyorAiApp.svelte` and `ConveyorAiMenuBar.svelte` (`localeStore.t.conveyorAi`).


2. **`CodeTyper.exe`**: Localize UI labels, mode names, difficulty labels, and results modal in `CodeTyperApp.svelte` and `CodeTyperMenuBar.svelte` (`localeStore.t.codeTyper`). Leave `snippets.ts` untouched.


3. **`LogicLab.exe`**:
* Note: `LogicLab` currently has Indonesian UI strings (`SmartTipsCarousel.svelte`, `MissionPanel.svelte`, `LogicHandbookModal.svelte`, `VaultSolvedModal.svelte`, `ExperimentArchiveView.svelte`, `LogicLabApp.svelte`, `LogicLabMenuBar.svelte`).


* Move existing Indonesian strings into `id.ts` under `logicLab`, and write English equivalents in `en.ts` under `logicLab`.
* For `EXPERIMENTS` in `logicEngine.ts`, map experiment `id` (1–20) to localized `{ title, objective }` entries in `en.ts` and `id.ts` rather than editing circuit validation logic.




4. **`RegexDetective.exe`**: Localize `RegexDetectiveApp.svelte`, `RegexDetectiveMenuBar.svelte`, `ActiveCaseView.svelte`, `CaseArchiveView.svelte`, `CaseSolvedModal.svelte`, `DetectiveHandbookModal.svelte`, and map case `id` (1–20) briefings/hints in `en.ts`/`id.ts`. Leave `logText` and `targetRegexPattern` untouched.



---

## Step 5: Write Unit & E2E Tests

### 5.1 Unit Test: `src/lib/stores/locale.test.ts`

Test in Vitest (`node` environment):

1. `localeStore.current` defaults to `'en'`.
2. Setting `localeStore.current = 'id'` updates `localeStore.t` to Indonesian strings and writes `'language': 'id'` to `wiraSave`.
3. Recursive key comparison helper verifying `Object.keys(en)` deeply matches `Object.keys(id)` with no missing keys.

### 5.2 E2E Test: `tests/e2e/localization.spec.ts`

Using existing `data-testid` hooks:

1. Navigate to `/`, click `[data-testid="lock-user-tile"]`.


2. Click `[data-testid="start-button"]`, open **Settings**.


3. Select `'id'` on `[data-testid="settings-language-select"]`.
4. Assert Start button / Settings labels change to Indonesian immediately.
5. Reload page (`await page.reload()`), unlock `[data-testid="lock-user-tile"]`, and assert language is still `'id'`.

### 5.3 Final Verification Commands

Run in sequence and fix any failures before finishing:

```bash
npm run check
npm run test:unit -- --run
npm run test:e2e

```