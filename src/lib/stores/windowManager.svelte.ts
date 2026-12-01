import {
	DEFAULT_MIN_WINDOW_HEIGHT,
	DEFAULT_MIN_WINDOW_WIDTH,
	WINDOW_BASE_X,
	WINDOW_BASE_Y,
	WINDOW_CASCADE_STEP,
	WINDOW_CASCADE_WRAP,
	Z_INDEX_BASE,
	Z_INDEX_NORMALIZE_THRESHOLD
} from '$lib/constants/desktop';
import { wiraSave, type WiraSaveStore } from '$lib/stores/wiraSave.svelte';
import { animationStore } from './animation.svelte';
import type { AppDefinition, WindowBounds, WindowInstance, WorkspaceBounds } from '$lib/types/os';

export const WINDOW_OPEN_DURATION_MS = 160;
export const WINDOW_CLOSE_DURATION_MS = 130;
export const WINDOW_MINIMIZE_DURATION_MS = 180;
export const WINDOW_RESTORE_DURATION_MS = 180;
import { clampWindowPosition } from '$lib/utils/geometry';

export class WindowManagerStore {
	windows = $state<WindowInstance[]>([]);
	activeWindowId = $state<string | null>(null);
	topZIndex = $state<number>(Z_INDEX_BASE);
	workspaceBounds = $state<WorkspaceBounds>({ width: 1280, height: 680 });

	private readonly saveStore: WiraSaveStore;
	private fallbackIdCounter = 0;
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

	private finalizeCloseWindow(id: string): void {
		this.clearTransitionTimer(id);
		const index = this.windows.findIndex((w) => w.id === id);
		if (index === -1) return;
		this.windows.splice(index, 1);
		if (this.activeWindowId === id) {
			this.focusTopVisibleWindow();
		}
	}


	constructor(saveStore: WiraSaveStore = wiraSave) {
		this.saveStore = saveStore;
	}

	setWorkspaceBounds(width: number, height: number): void {
		if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
			return;
		}
		if (this.workspaceBounds.width === width && this.workspaceBounds.height === height) {
			return;
		}
		this.workspaceBounds = { width, height };
		this.clampAllToWorkspace();
	}

	openWindow(appConfig: AppDefinition): string {
		// singleton handle
		if (appConfig.singleton) {
			const existing = this.windows.find((w) => w.appId === appConfig.appId);
			if (existing) {
				if (existing.isMinimized) {
					this.focusWindow(existing.id);
				} else {
					existing.isMinimized = false;
					this.focusWindow(existing.id);
				}
				return existing.id;
			}
		}



		const hasOpenInstance = this.windows.some((w) => w.appId === appConfig.appId);
		const savedBounds = !hasOpenInstance
			? this.saveStore.getAppWindowBounds(appConfig.appId)
			: undefined;

		let width: number;
		let height: number;
		let rawX: number;
		let rawY: number;

		if (savedBounds) {
			width = savedBounds.width;
			height = savedBounds.height;
			rawX = savedBounds.x;
			rawY = savedBounds.y;
		} else {
			width = appConfig.defaultWidth;
			height = appConfig.defaultHeight;
			const step = this.windows.length % WINDOW_CASCADE_WRAP;
			rawX = WINDOW_BASE_X + step * WINDOW_CASCADE_STEP;
			rawY = WINDOW_BASE_Y + step * WINDOW_CASCADE_STEP;
		}

		const clamped = clampWindowPosition(rawX, rawY, width, height, this.workspaceBounds);
		const zIndex = this.allocateNextZIndex();
		const id = this.generateWindowId();

		this.windows.push({
			id,
			appId: appConfig.appId,
			title: appConfig.title,
			x: clamped.x,
			y: clamped.y,
			width,
			height,
			minWidth: appConfig.minWidth ?? DEFAULT_MIN_WINDOW_WIDTH,
			minHeight: appConfig.minHeight ?? DEFAULT_MIN_WINDOW_HEIGHT,
			zIndex,
			isMinimized: false,
			isMaximized: false,
			prevBounds: null,
			transitionState: null
		});

		this.activeWindowId = id;

		this.scheduleTransition(id, 'opening', WINDOW_OPEN_DURATION_MS, () => {
			const w = this.windows.find((item) => item.id === id);
			if (w && w.transitionState === 'opening') {
				w.transitionState = null;
			}
		});

		return id;
	}

	closeWindow(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win || win.transitionState === 'closing') return;

		this.scheduleTransition(id, 'closing', WINDOW_CLOSE_DURATION_MS, () => {
			this.finalizeCloseWindow(id);
		});
	}

	focusWindow(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win) return;

		const wasMinimized = win.isMinimized;
		win.isMinimized = false;
		if (win.zIndex !== this.topZIndex || this.activeWindowId !== id) {
			win.zIndex = this.allocateNextZIndex();
			this.activeWindowId = id;
		}

		if (wasMinimized) {
			this.scheduleTransition(id, 'restoring', WINDOW_RESTORE_DURATION_MS, () => {
				const w = this.windows.find((item) => item.id === id);
				if (w && w.transitionState === 'restoring') {
					w.transitionState = null;
				}
			});
		}
	}

	toggleMinimize(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win) return;

		if (win.isMinimized) {
			win.isMinimized = false;
			this.focusWindow(id);
		} else {
			this.minimizeWindow(id);
		}
	}

	minimizeWindow(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win || win.isMinimized || win.transitionState === 'closing' || win.transitionState === 'minimizing') return;

		this.scheduleTransition(id, 'minimizing', WINDOW_MINIMIZE_DURATION_MS, () => {
			const w = this.windows.find((item) => item.id === id);
			if (!w) return;
			w.isMinimized = true;
			w.transitionState = null;
			if (this.activeWindowId === id) {
				this.focusTopVisibleWindow();
			}
		});
	}

	activateOrMinimizeFromTaskbar(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win) return;

		if (win.isMinimized || this.activeWindowId !== id) {
			win.isMinimized = false;
			this.focusWindow(id);
		} else {
			this.toggleMinimize(id);
		}
	}


	toggleMaximize(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win) return;

		if (!win.isMaximized) {
			win.prevBounds = {
				x: win.x,
				y: win.y,
				width: win.width,
				height: win.height
			};
			win.isMaximized = true;
			win.isMinimized = false;
			this.focusWindow(id);
		} else {
			if (win.prevBounds) {
				const clamped = clampWindowPosition(
					win.prevBounds.x,
					win.prevBounds.y,
					win.prevBounds.width,
					win.prevBounds.height,
					this.workspaceBounds
				);
				win.x = clamped.x;
				win.y = clamped.y;
				win.width = win.prevBounds.width;
				win.height = win.prevBounds.height;
			}
			win.prevBounds = null;
			win.isMaximized = false;
			this.focusWindow(id);
		}
	}

	updatePosition(id: string, x: number, y: number): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win || win.isMaximized) return;

		const clamped = clampWindowPosition(x, y, win.width, win.height, this.workspaceBounds);
		win.x = clamped.x;
		win.y = clamped.y;
	}

	updateBounds(id: string, bounds: WindowBounds): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win || win.isMaximized) return;

		const minWidth = win.minWidth ?? DEFAULT_MIN_WINDOW_WIDTH;
		const minHeight = win.minHeight ?? DEFAULT_MIN_WINDOW_HEIGHT;
		const width = Math.max(minWidth, bounds.width);
		const height = Math.max(minHeight, bounds.height);
		const clamped = clampWindowPosition(bounds.x, bounds.y, width, height, this.workspaceBounds);

		win.x = clamped.x;
		win.y = clamped.y;
		win.width = width;
		win.height = height;
	}

	commitPosition(id: string): void {
		this.commitBounds(id);
	}

	commitBounds(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win || win.isMaximized) return;

		this.saveStore.setAppWindowBounds(win.appId, {
			x: win.x,
			y: win.y,
			width: win.width,
			height: win.height
		});
	}

	closeAllWindows(): void {
		this.windows = [];
		this.activeWindowId = null;
		this.topZIndex = Z_INDEX_BASE;
	}

	clampAllToWorkspace(): void {
		for (const win of this.windows) {
			if (win.isMaximized) continue;
			const clamped = clampWindowPosition(
				win.x,
				win.y,
				win.width,
				win.height,
				this.workspaceBounds
			);
			win.x = clamped.x;
			win.y = clamped.y;
		}
	}

	private allocateNextZIndex(): number {
		this.topZIndex += 1;
		if (this.topZIndex >= Z_INDEX_NORMALIZE_THRESHOLD) {
			this.normalizeZIndices();
			this.topZIndex += 1;
		}
		return this.topZIndex;
	}

	private normalizeZIndices(): void {
		const sorted = [...this.windows].sort((a, b) => a.zIndex - b.zIndex);
		sorted.forEach((win, index) => {
			win.zIndex = Z_INDEX_BASE + index;
		});
		this.topZIndex = Z_INDEX_BASE + Math.max(0, this.windows.length - 1);
	}

	private focusTopVisibleWindow(): void {
		let topWin: WindowInstance | null = null;
		for (const win of this.windows) {
			if (win.isMinimized) continue;
			if (!topWin || win.zIndex > topWin.zIndex) {
				topWin = win;
			}
		}
		this.activeWindowId = topWin ? topWin.id : null;
	}

	private generateWindowId(): string {
		if (typeof globalThis.crypto?.randomUUID === 'function') {
			return globalThis.crypto.randomUUID();
		}
		this.fallbackIdCounter += 1;
		return `win-${Date.now()}-${this.fallbackIdCounter}`;
	}
}

export function createWindowManagerStore(saveStore: WiraSaveStore = wiraSave): WindowManagerStore {
	return new WindowManagerStore(saveStore);
}

export const windowManager = createWindowManagerStore(wiraSave);
