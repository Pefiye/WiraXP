import { describe, expect, it } from 'vitest';
import {
	TITLEBAR_HEIGHT,
	WINDOW_BASE_X,
	WINDOW_BASE_Y,
	WINDOW_CASCADE_STEP,
	Z_INDEX_BASE,
	Z_INDEX_NORMALIZE_THRESHOLD
} from '$lib/constants/desktop';
import { createWindowManagerStore } from '$lib/stores/windowManager.svelte';
import { createWiraSaveStore, type StorageAdapter } from '$lib/stores/wiraSave.svelte';
import type { AppDefinition } from '$lib/types/os';

function createMemoryStorage(): StorageAdapter {
	const data = new Map<string, string>();
	return {
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => {
			data.set(key, value);
		},
		removeItem: (key) => {
			data.delete(key);
		}
	};
}

const DummyComponent = (() => {}) as unknown as AppDefinition['component'];

function makeApp(overrides: Partial<AppDefinition> = {}): AppDefinition {
	return {
		appId: 'empty',
		title: 'Empty App',
		desktopLabel: 'Empty App',
		iconText: 'TST',
		component: DummyComponent,
		defaultWidth: 420,
		defaultHeight: 300,
		singleton: false,
		...overrides
	};
}

describe('windowManager store', () => {
	it('opens windows with cascade offsets and uses saved bounds for first instance', () => {
		const saveStore = createWiraSaveStore(createMemoryStorage());
		const wm = createWindowManagerStore(saveStore);
		wm.setWorkspaceBounds(1280, 680);

		const app = makeApp();
		const id1 = wm.openWindow(app);
		const id2 = wm.openWindow(app);

		expect(wm.windows).toHaveLength(2);
		expect(wm.windows[0].x).toBe(WINDOW_BASE_X);
		expect(wm.windows[0].y).toBe(WINDOW_BASE_Y);
		expect(wm.windows[1].x).toBe(WINDOW_BASE_X + WINDOW_CASCADE_STEP);
		expect(wm.windows[1].y).toBe(WINDOW_BASE_Y + WINDOW_CASCADE_STEP);
		expect(wm.activeWindowId).toBe(id2);
		expect(wm.windows[1].zIndex).toBeGreaterThan(wm.windows[0].zIndex);

		// Close both, save custom bounds, and re-open to verify saved bounds apply on first launch
		wm.closeWindow(id1);
		wm.closeWindow(id2);
		saveStore.setAppWindowBounds('empty', { x: 250, y: 140, width: 500, height: 360 });

		const id3 = wm.openWindow(app);
		expect(wm.windows[0]).toMatchObject({
			id: id3,
			x: 250,
			y: 140,
			width: 500,
			height: 360
		});
	});

	it('enforces singleton apps by focusing and un-minimizing existing window', () => {
		const wm = createWindowManagerStore(createWiraSaveStore(createMemoryStorage()));
		const singletonApp = makeApp({ appId: 'sys', title: 'System Info', singleton: true });
		const otherApp = makeApp({ appId: 'notes', title: 'Notes' });

		const sysId = wm.openWindow(singletonApp);
		wm.openWindow(otherApp);
		wm.toggleMinimize(sysId);
		expect(wm.windows.find((w) => w.id === sysId)?.isMinimized).toBe(true);

		const reusedId = wm.openWindow(singletonApp);
		expect(reusedId).toBe(sysId);
		expect(wm.windows).toHaveLength(2);
		expect(wm.windows.find((w) => w.id === sysId)?.isMinimized).toBe(false);
		expect(wm.activeWindowId).toBe(sysId);
	});

	it('falls back activeWindowId to highest visible window on closeWindow', () => {
		const wm = createWindowManagerStore(createWiraSaveStore(createMemoryStorage()));
		const app = makeApp();

		const id1 = wm.openWindow(app);
		const id2 = wm.openWindow(app);
		const id3 = wm.openWindow(app);

		wm.toggleMinimize(id2);
		expect(wm.activeWindowId).toBe(id3);

		// Closing active id3 should skip minimized id2 and focus id1
		wm.closeWindow(id3);
		expect(wm.activeWindowId).toBe(id1);

		// Closing id1 leaves only minimized id2 -> activeWindowId becomes null
		wm.closeWindow(id1);
		expect(wm.activeWindowId).toBeNull();
	});

	it('normalizes zIndex values so windows never reach z-index 1000', () => {
		const wm = createWindowManagerStore(createWiraSaveStore(createMemoryStorage()));
		const app = makeApp();
		const id1 = wm.openWindow(app);
		const id2 = wm.openWindow(app);

		// Force topZIndex near threshold
		wm.topZIndex = Z_INDEX_NORMALIZE_THRESHOLD - 1;
		wm.focusWindow(id1);

		expect(wm.topZIndex).toBeLessThan(Z_INDEX_NORMALIZE_THRESHOLD);
		expect(wm.windows.every((w) => w.zIndex >= Z_INDEX_BASE && w.zIndex < 1000)).toBe(true);
		const w1 = wm.windows.find((w) => w.id === id1)!;
		const w2 = wm.windows.find((w) => w.id === id2)!;
		expect(w1.zIndex).toBeGreaterThan(w2.zIndex);
	});

	it('handles toggleMinimize and authentic activateOrMinimizeFromTaskbar', () => {
		const wm = createWindowManagerStore(createWiraSaveStore(createMemoryStorage()));
		const app = makeApp();
		const id1 = wm.openWindow(app);
		const id2 = wm.openWindow(app);

		// id2 is active and visible -> taskbar click minimizes it and focuses id1
		wm.activateOrMinimizeFromTaskbar(id2);
		expect(wm.windows.find((w) => w.id === id2)?.isMinimized).toBe(true);
		expect(wm.activeWindowId).toBe(id1);

		// Clicking minimized id2 on taskbar restores and focuses it
		wm.activateOrMinimizeFromTaskbar(id2);
		expect(wm.windows.find((w) => w.id === id2)?.isMinimized).toBe(false);
		expect(wm.activeWindowId).toBe(id2);

		// Clicking unfocused visible id1 focuses it without minimizing
		wm.activateOrMinimizeFromTaskbar(id1);
		expect(wm.windows.find((w) => w.id === id1)?.isMinimized).toBe(false);
		expect(wm.activeWindowId).toBe(id1);

		// toggleMinimize un-minimizes and focuses
		wm.toggleMinimize(id1);
		expect(wm.windows.find((w) => w.id === id1)?.isMinimized).toBe(true);
		wm.toggleMinimize(id1);
		expect(wm.windows.find((w) => w.id === id1)?.isMinimized).toBe(false);
		expect(wm.activeWindowId).toBe(id1);
	});

	it('saves and restores prevBounds on toggleMaximize and clamps on workspace shrink', () => {
		const wm = createWindowManagerStore(createWiraSaveStore(createMemoryStorage()));
		wm.setWorkspaceBounds(1280, 680);
		const id = wm.openWindow(makeApp());

		wm.updatePosition(id, 400, 300);
		wm.toggleMaximize(id);

		let win = wm.windows[0];
		expect(win.isMaximized).toBe(true);
		expect(win.prevBounds).toEqual({ x: 400, y: 300, width: 420, height: 300 });

		// Shrink workspace before restoring
		wm.setWorkspaceBounds(600, 200);
		wm.toggleMaximize(id);

		win = wm.windows[0];
		expect(win.isMaximized).toBe(false);
		expect(win.prevBounds).toBeNull();
		expect(win.y).toBe(200 - TITLEBAR_HEIGHT);
		expect(win.width).toBe(420);
		expect(win.height).toBe(300);
	});

	it('clamps updatePosition, commits bounds on commitPosition, and clears on closeAllWindows', () => {
		const saveStore = createWiraSaveStore(createMemoryStorage());
		const wm = createWindowManagerStore(saveStore);
		wm.setWorkspaceBounds(800, 600);
		const id = wm.openWindow(makeApp());

		// Dragging above y=0 or far right is clamped
		wm.updatePosition(id, 9999, -50);
		const win = wm.windows[0];
		expect(win.y).toBe(0);
		expect(win.x).toBe(700); // 800 - MIN_VISIBLE_WINDOW_X (100)

		wm.commitPosition(id);
		expect(saveStore.getAppWindowBounds('empty')).toEqual({
			x: 700,
			y: 0,
			width: 420,
			height: 300
		});

		wm.closeAllWindows();
		expect(wm.windows).toEqual([]);
		expect(wm.activeWindowId).toBeNull();
		expect(wm.topZIndex).toBe(Z_INDEX_BASE);
	});

	it('updates and commits resized bounds while enforcing minWidth and minHeight', () => {
		const saveStore = createWiraSaveStore(createMemoryStorage());
		const wm = createWindowManagerStore(saveStore);
		wm.setWorkspaceBounds(1280, 680);
		const id = wm.openWindow(makeApp({ minWidth: 320, minHeight: 220 }));

		wm.updateBounds(id, { x: 150, y: 120, width: 100, height: 80 });
		expect(wm.windows[0]).toMatchObject({
			x: 150,
			y: 120,
			width: 320,
			height: 220
		});

		wm.updateBounds(id, { x: 150, y: 120, width: 640, height: 480 });
		wm.commitBounds(id);
		expect(saveStore.getAppWindowBounds('empty')).toEqual({
			x: 150,
			y: 120,
			width: 640,
			height: 480
		});
	});
});
