# Agent Implementation Spec: WiraXP Desktop & Window Animations

## Critical Rules for the Coding Agent

1. **Svelte 5 Runes ONLY**: Never use `export let`, `$:`, or `svelte/store` (`writable`/`derived`). Always use `$state`, `$derived`, `$effect`, and `$props()`.


2. **TypeScript Strict Mode**: `tsconfig.json` has `strict: true`. Do not leave implicit `any` types.


3. **Preserve `data-testid` Attributes**: Do NOT rename or remove any existing `data-testid` attributes (such as `window-<id>`, `window-titlebar-<id>`, `start-menu`, `settings-sound-effects`, `desktop-canvas`, `lock-user-tile`).


4. **Prevent Drag Lag**: Never apply CSS `transition` to `left`, `top`, `width`, or `height` while a window is being dragged by the user's pointer.

---

## Step 1: Update Type Definitions (`src/lib/types/os.ts`)

Open `src/lib/types/os.ts` and add the `WindowTransitionState` type and optional `transitionState` field to `WindowInstance`:

```ts
export type WindowTransitionState = 'opening' | 'closing' | 'minimizing' | 'restoring' | null;

```

Inside `export interface WindowInstance`, add:

```ts
transitionState?: WindowTransitionState;

```

---

## Step 2: Add Animation Preference & Store (`src/lib/stores/animation.svelte.ts`)

Create a new file `src/lib/stores/animation.svelte.ts` modeled directly after `src/lib/stores/sound.svelte.ts`:

```ts
import { wiraSave } from './wiraSave.svelte';

const PREF_KEY = 'windowAnimations';

class AnimationStore {
	get animationsEnabled(): boolean {
		return Boolean(wiraSave.getPreference(PREF_KEY, true));
	}

	set animationsEnabled(value: boolean) {
		wiraSave.setPreference(PREF_KEY, value);
		wiraSave.flushNow();
	}

	get effectiveAnimationsEnabled(): boolean {
		if (!this.animationsEnabled) return false;
		if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
			return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		}
		return true;
	}
}

export const animationStore = new AnimationStore();

```

---

## Step 3: Add Toggle to Settings App (`src/lib/apps/settings/SettingsApp.svelte`)

Open `src/lib/apps/settings/SettingsApp.svelte`:

1. Import `animationStore`:
```ts
import { animationStore } from '$lib/stores/animation.svelte';

```


2. Below the existing Sound Effects checkbox (`data-testid="settings-sound-effects"`), add a second checkbox using the exact same styling:
```svelte
<label class="flex items-center gap-2 cursor-pointer select-none">
	<input
		type="checkbox"
		data-testid="settings-window-animations"
		checked={animationStore.animationsEnabled}
		onchange={(e) => {
			animationStore.animationsEnabled = e.currentTarget.checked;
		}}
	/>
	<span>Window Animations</span>
</label>

```



---

## Step 4: Implement Two-Phase Window Lifecycle (`src/lib/stores/windowManager.svelte.ts`)

Open `src/lib/stores/windowManager.svelte.ts`. Do not remove any existing public methods or change their signatures.

1. **Import `animationStore` and define duration constants at the top of the file:**
```ts
import { animationStore } from './animation.svelte';

export const WINDOW_OPEN_DURATION_MS = 160;
export const WINDOW_CLOSE_DURATION_MS = 130;
export const WINDOW_MINIMIZE_DURATION_MS = 180;
export const WINDOW_RESTORE_DURATION_MS = 180;

```


2. **Track transition timers inside `WindowManagerStore**` so overlapping actions (e.g., clicking close twice, or focusing while opening) cancel stale timeouts cleanly:
```ts
private transitionTimers = new Map<string, ReturnType<typeof setTimeout>>();

private clearTransitionTimer(id: string) {
	const existing = this.transitionTimers.get(id);
	if (existing !== undefined) {
		clearTimeout(existing);
		this.transitionTimers.delete(id);
	}
}

private scheduleTransition(
	id: string,
	state: 'opening' | 'closing' | 'minimizing' | 'restoring',
	durationMs: number,
	onComplete: () => void
) {
	this.clearTransitionTimer(id);
	const win = this.windows.find((w) => w.id === id);
	if (!win) return;

	if (!animationStore.effectiveAnimationsEnabled || durationMs <= 0) {
		onComplete();
		return;
	}

	win.transitionState = state;
	const timer = setTimeout(() => {
		this.transitionTimers.delete(id);
		onComplete();
	}, durationMs);
	this.transitionTimers.set(id, timer);
}

```


3. **Update `openWindow(appId)`:**
* When creating a new `WindowInstance`, initialize `transitionState: null`.
* After pushing the new window into `this.windows`, call:
```ts
this.scheduleTransition(newWindow.id, 'opening', WINDOW_OPEN_DURATION_MS, () => {
	const w = this.windows.find((item) => item.id === newWindow.id);
	if (w && w.transitionState === 'opening') {
		w.transitionState = null;
	}
});

```


* If a singleton window already exists and `existing.isMinimized` is `true`, call `this.focusWindow(existing.id)` so it plays the `'restoring'` animation.




4. **Update `focusWindow(id)`:**
* Check `const wasMinimized = win.isMinimized;` before setting `win.isMinimized = false;`.
* If `wasMinimized` is `true`, call:
```ts
this.scheduleTransition(id, 'restoring', WINDOW_RESTORE_DURATION_MS, () => {
	const w = this.windows.find((item) => item.id === id);
	if (w && w.transitionState === 'restoring') {
		w.transitionState = null;
	}
});

```




5. **Update `minimizeWindow(id)`:**
* Find the window. If `!win || win.isMinimized || win.transitionState === 'closing' || win.transitionState === 'minimizing'`, return early.
* Use `scheduleTransition`:
```ts
this.scheduleTransition(id, 'minimizing', WINDOW_MINIMIZE_DURATION_MS, () => {
	const w = this.windows.find((item) => item.id === id);
	if (!w) return;
	w.isMinimized = true;
	w.transitionState = null;
	if (this.activeWindowId === id) {
		this.focusNextAvailableWindow(id);
	}
});

```


*(Note: Reuse the existing logic in `minimizeWindow` that picks the highest-zIndex non-minimized window for `activeWindowId`.)*


6. **Update `closeWindow(id)`:**
* Find the window. If `!win || win.transitionState === 'closing'`, return early.
* Move the existing immediate removal logic into a private helper `private finalizeCloseWindow(id: string)` (and call `this.clearTransitionTimer(id)` inside it).
* In `closeWindow(id)`:
```ts
this.scheduleTransition(id, 'closing', WINDOW_CLOSE_DURATION_MS, () => {
	this.finalizeCloseWindow(id);
});

```




7. **Update `closeAllWindows()`:**
* Clear all timers (`for (const timer of this.transitionTimers.values()) clearTimeout(timer); this.transitionTimers.clear();`) and clear `this.windows = []` and `this.activeWindowId = null` synchronously so `systemState.logOut()` works immediately.





---

## Step 5: Add CSS Keyframes & Utility Classes (`src/app.css`)

Open `src/app.css` and append the following CSS at the bottom of the file:

```css
/* =========================================================
   WiraXP Desktop & Window Animations
   ========================================================= */

@keyframes xp-window-open {
	0% {
		opacity: 0;
		transform: translateY(10px) scale(0.92);
	}
	100% {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
}

@keyframes xp-window-close {
	0% {
		opacity: 1;
		transform: scale(1);
	}
	100% {
		opacity: 0;
		transform: scale(0.94);
	}
}

@keyframes xp-window-minimize {
	0% {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
	100% {
		opacity: 0;
		transform: translateY(48px) scale(0.84);
	}
}

@keyframes xp-window-restore {
	0% {
		opacity: 0;
		transform: translateY(48px) scale(0.84);
	}
	100% {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
}

@keyframes xp-start-menu-open {
	0% {
		opacity: 0;
		transform: translateY(10px);
	}
	100% {
		opacity: 1;
		transform: translateY(0);
	}
}

@keyframes xp-context-menu-open {
	0% {
		opacity: 0;
		transform: scale(0.95);
	}
	100% {
		opacity: 1;
		transform: scale(1);
	}
}

@keyframes xp-fade-in {
	0% {
		opacity: 0;
	}
	100% {
		opacity: 1;
	}
}

.xp-anim-window-opening {
	animation: xp-window-open 160ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
	will-change: transform, opacity;
}

.xp-anim-window-closing {
	animation: xp-window-close 130ms ease-in forwards;
	pointer-events: none !important;
	will-change: transform, opacity;
}

.xp-anim-window-minimizing {
	animation: xp-window-minimize 180ms cubic-bezier(0.4, 0, 1, 1) forwards;
	pointer-events: none !important;
	will-change: transform, opacity;
}

.xp-anim-window-restoring {
	animation: xp-window-restore 180ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
	will-change: transform, opacity;
}

.xp-window-bounds-transition {
	transition:
		left 180ms cubic-bezier(0.2, 0, 0, 1),
		top 180ms cubic-bezier(0.2, 0, 0, 1),
		width 180ms cubic-bezier(0.2, 0, 0, 1),
		height 180ms cubic-bezier(0.2, 0, 0, 1);
}

.xp-anim-start-menu {
	animation: xp-start-menu-open 140ms ease-out forwards;
	transform-origin: bottom left;
}

.xp-anim-context-menu {
	animation: xp-context-menu-open 100ms ease-out forwards;
	transform-origin: top left;
}

.xp-anim-fade-in {
	animation: xp-fade-in 200ms ease-out forwards;
}

@media (prefers-reduced-motion: reduce) {
	.xp-anim-window-opening,
	.xp-anim-window-closing,
	.xp-anim-window-minimizing,
	.xp-anim-window-restoring,
	.xp-anim-start-menu,
	.xp-anim-context-menu,
	.xp-anim-fade-in {
		animation: none !important;
	}

	.xp-window-bounds-transition {
		transition: none !important;
	}
}

```

---

## Step 6: Wire Classes into OS Components

1. **`src/lib/components/os/Window.svelte`**:


* Import `animationStore`:
```ts
import { animationStore } from '$lib/stores/animation.svelte';

```


* Compute a `$derived` class string for the window's root element (`data-testid="window-{windowData.id}"`):
```ts
const animationClasses = $derived.by(() => {
	if (!animationStore.effectiveAnimationsEnabled) return '';
	const classes: string[] = [];
	if (windowData.transitionState === 'opening') classes.push('xp-anim-window-opening');
	if (windowData.transitionState === 'closing') classes.push('xp-anim-window-closing');
	if (windowData.transitionState === 'minimizing') classes.push('xp-anim-window-minimizing');
	if (windowData.transitionState === 'restoring') classes.push('xp-anim-window-restoring');
	if (!isDragging && !windowData.transitionState) {
		classes.push('xp-window-bounds-transition');
	}
	return classes.join(' ');
});

```


*(Match the exact prop variable name used in `Window.svelte` for the `WindowInstance`, e.g., `win` or `window`.)*
* Append `{animationClasses}` to the root window `<div>`'s `class` attribute.


2. **`src/lib/components/os/StartMenu.svelte`**:


* Import `animationStore` and add `{animationStore.effectiveAnimationsEnabled ? 'xp-anim-start-menu' : ''}` to the root container (`data-testid="start-menu"`).


3. **`src/lib/components/os/ContextMenu.svelte`**:


* Import `animationStore` and add `{animationStore.effectiveAnimationsEnabled ? 'xp-anim-context-menu' : ''}` to the root menu container.


4. **`src/lib/components/os/Taskbar.svelte`**:


* Import `animationStore`.
* On the toast notification container (which renders when `wiraSave.toastMessage` is truthy), add `{animationStore.effectiveAnimationsEnabled ? 'xp-anim-start-menu' : ''}` so toasts slide in cleanly.




5. **`src/routes/+page.svelte`**:


* Import `animationStore`.
* Wrap the unlocked desktop shell (`Desktop` + `Taskbar`) or add `{animationStore.effectiveAnimationsEnabled ? 'xp-anim-fade-in' : ''}` to its outer container so unlocking from `LockScreen` fades in smoothly.





---

## Step 7: Update Unit Tests & Verify

1. **Update `src/lib/stores/windowManager.test.ts**`:


* Because `closeWindow()` and `minimizeWindow()` now defer completion via `setTimeout` when animations are enabled, existing unit tests that call `windowManager.closeWindow(id)` or `windowManager.minimizeWindow(id)` and immediately assert `windowManager.windows.length === 0` or `win.isMinimized === true` will need either:
* `vi.useFakeTimers()` + `vi.advanceTimersByTime(200)` after `closeWindow` / `minimizeWindow`, OR
* Explicit tests covering both animated (with `vi.advanceTimersByTime`) and disabled-animation (`animationStore.animationsEnabled = false`) paths.


* Add dedicated test cases verifying:
1. `openWindow()` sets `transitionState === 'opening'`, then `null` after `160ms`.
2. `closeWindow()` sets `transitionState === 'closing'` immediately and removes the window after `130ms`.
3. `minimizeWindow()` sets `transitionState === 'minimizing'` immediately and sets `isMinimized = true` after `180ms`.
4. `focusWindow()` on a minimized window sets `isMinimized = false` and `transitionState === 'restoring'`, clearing after `180ms`.
5. Setting `animationStore.animationsEnabled = false` makes `closeWindow()` and `minimizeWindow()` synchronous (`0ms`).




2. **Run Verification Commands**:


```bash
npm run check
npm run test:unit -- --run
npm run test:e2e

```


Fix any TypeScript errors or failing tests before finishing.