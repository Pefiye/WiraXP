import {
	WINDOW_BASE_X,
	WINDOW_BASE_Y,
	WINDOW_CASCADE_STEP,
	WINDOW_CASCADE_WRAP,
	Z_INDEX_BASE,
	Z_INDEX_NORMALIZE_THRESHOLD
} from '$lib/constants/desktop';
import { wiraSave, type WiraSaveStore } from '$lib/stores/wiraSave.svelte';
import type { AppDefinition, WindowInstance, WorkspaceBounds } from '$lib/types/os';
import { clampWindowPosition } from '$lib/utils/geometry';

export class WindowManagerStore {
	windows = $state<WindowInstance[]>([]);
	activeWindowId = $state<string | null>(null);
	topZIndex = $state<number>(Z_INDEX_BASE);
	workspaceBounds = $state<WorkspaceBounds>({ width: 1280, height: 680 });

	private readonly saveStore: WiraSaveStore;
	private fallbackIdCounter = 0;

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
		if (appConfig.singleton) {
			const existing = this.windows.find((w) => w.appId === appConfig.appId);
			if (existing) {
				existing.isMinimized = false;
				this.focusWindow(existing.id);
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
			zIndex,
			isMinimized: false,
			isMaximized: false,
			prevBounds: null
		});

		this.activeWindowId = id;
		return id;
	}

	closeWindow(id: string): void {
		const index = this.windows.findIndex((w) => w.id === id);
		if (index === -1) return;

		this.windows.splice(index, 1);
		if (this.activeWindowId === id) {
			this.focusTopVisibleWindow();
		}
	}

	focusWindow(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win) return;

		win.isMinimized = false;
		if (win.zIndex !== this.topZIndex || this.activeWindowId !== id) {
			win.zIndex = this.allocateNextZIndex();
			this.activeWindowId = id;
		}
	}

	toggleMinimize(id: string): void {
		const win = this.windows.find((w) => w.id === id);
		if (!win) return;

		if (win.isMinimized) {
			win.isMinimized = false;
			this.focusWindow(id);
		} else {
			win.isMinimized = true;
			if (this.activeWindowId === id) {
				this.focusTopVisibleWindow();
			}
		}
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

	commitPosition(id: string): void {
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
