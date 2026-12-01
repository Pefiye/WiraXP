import {
	AUTO_SAVE_DEBOUNCE_MS,
	SAVE_SCHEMA_VERSION,
	STORAGE_KEY,
	TOAST_DURATION_MS
} from '$lib/constants/desktop';
import type {
	DesktopIconPosition,
	WindowBounds,
	WiraSaveState,
	WiraUserPreferences
} from '$lib/types/os';

export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
	return typeof value === 'number' && Number.isFinite(value);
}

function isValidIconPosition(value: unknown): value is DesktopIconPosition {
	return isPlainObject(value) && isFiniteNumber(value.x) && isFiniteNumber(value.y);
}

function isValidWindowBounds(value: unknown): value is WindowBounds {
	return (
		isPlainObject(value) &&
		isFiniteNumber(value.x) &&
		isFiniteNumber(value.y) &&
		isFiniteNumber(value.width) &&
		isFiniteNumber(value.height) &&
		value.width > 0 &&
		value.height > 0
	);
}

function cloneIconPositions(
	source: Record<string, DesktopIconPosition>
): Record<string, DesktopIconPosition> {
	const cloned: Record<string, DesktopIconPosition> = {};
	for (const [appId, pos] of Object.entries(source)) {
		cloned[appId] = { x: pos.x, y: pos.y };
	}
	return cloned;
}

function cloneWindowBoundsMap(
	source: Record<string, WindowBounds>
): Record<string, WindowBounds> {
	const cloned: Record<string, WindowBounds> = {};
	for (const [appId, bounds] of Object.entries(source)) {
		cloned[appId] = {
			x: bounds.x,
			y: bounds.y,
			width: bounds.width,
			height: bounds.height
		};
	}
	return cloned;
}

function getDefaultStorage(): StorageAdapter | null {
	try {
		return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null;
	} catch {
		return null;
	}
}

export class WiraSaveStore {
	iconPositions = $state<Record<string, DesktopIconPosition>>({});
	appWindowBounds = $state<Record<string, WindowBounds>>({});
	preferences = $state<WiraUserPreferences>({});
	lastSavedAt = $state<string | null>(null);
	toastMessage = $state<string | null>(null);
	isDirty = $state<boolean>(false);

	private readonly storage: StorageAdapter | null;
	private autoSaveTimer: ReturnType<typeof setTimeout> | null = null;
	private toastTimer: ReturnType<typeof setTimeout> | null = null;

	constructor(storage?: StorageAdapter | null) {
		this.storage = storage === undefined ? getDefaultStorage() : storage;
	}

	/**
	 * Hydrates persisted customizations from storage, merging default icon positions
	 * for newly added apps and discarding unknown appIds or malformed entries.
	 */
	load(
		knownAppIds?: string[],
		defaultIcons: Record<string, DesktopIconPosition> = {}
	): void {
		const fallbackIcons = cloneIconPositions(defaultIcons);

		if (!this.storage) {
			this.applyResetState(fallbackIcons);
			return;
		}

		let raw: string | null = null;
		try {
			raw = this.storage.getItem(STORAGE_KEY);
		} catch {
			this.applyResetState(fallbackIcons);
			return;
		}

		if (!raw) {
			this.applyResetState(fallbackIcons);
			return;
		}

		let parsed: unknown;
		try {
			parsed = JSON.parse(raw);
		} catch {
			this.applyResetState(fallbackIcons);
			return;
		}

		if (!isPlainObject(parsed) || parsed.schemaVersion !== SAVE_SCHEMA_VERSION) {
			this.applyResetState(fallbackIcons);
			return;
		}

		const knownSet = knownAppIds ? new Set(knownAppIds) : null;

		const nextIcons = cloneIconPositions(defaultIcons);
		if (isPlainObject(parsed.iconPositions)) {
			for (const [appId, pos] of Object.entries(parsed.iconPositions)) {
				if (knownSet && !knownSet.has(appId)) continue;
				if (isValidIconPosition(pos)) {
					nextIcons[appId] = { x: pos.x, y: pos.y };
				}
			}
		}

		const nextBounds: Record<string, WindowBounds> = {};
		if (isPlainObject(parsed.appWindowBounds)) {
			for (const [appId, bounds] of Object.entries(parsed.appWindowBounds)) {
				if (knownSet && !knownSet.has(appId)) continue;
				if (isValidWindowBounds(bounds)) {
					nextBounds[appId] = {
						x: bounds.x,
						y: bounds.y,
						width: bounds.width,
						height: bounds.height
					};
				}
			}
		}

		this.iconPositions = nextIcons;
		this.appWindowBounds = nextBounds;
		this.preferences = isPlainObject(parsed.preferences) ? { ...parsed.preferences } : {};
		this.lastSavedAt = typeof parsed.savedAt === 'string' ? parsed.savedAt : null;
		this.isDirty = false;
	}

	setIconPosition(appId: string, x: number, y: number): void {
		this.iconPositions[appId] = { x, y };
		this.markDirtyAndSchedule();
	}

	resetIconPositions(defaults: Record<string, DesktopIconPosition>): void {
		this.iconPositions = cloneIconPositions(defaults);
		this.markDirtyAndSchedule();
	}

	setAppWindowBounds(appId: string, bounds: WindowBounds): void {
		this.appWindowBounds[appId] = {
			x: bounds.x,
			y: bounds.y,
			width: bounds.width,
			height: bounds.height
		};
		this.markDirtyAndSchedule();
	}

	getAppWindowBounds(appId: string): WindowBounds | undefined {
		const bounds = this.appWindowBounds[appId];
		if (!bounds) return undefined;
		return {
			x: bounds.x,
			y: bounds.y,
			width: bounds.width,
			height: bounds.height
		};
	}

	setPreference(key: string, value: unknown): void {
		this.preferences[key] = value;
		this.markDirtyAndSchedule();
	}

	getPreference<T>(key: string, fallback: T): T {
		return key in this.preferences ? (this.preferences[key] as T) : fallback;
	}

	/**
	 * Immediately persists current customizations and displays a feedback toast.
	 */
	saveNow(feedbackText = 'Session saved'): boolean {
		this.clearAutoSaveTimer();
		const result = this.writeToStorage();
		if (!result.ok) return false;

		this.isDirty = false;
		this.lastSavedAt = result.savedAt;
		if (feedbackText) {
			this.showToast(feedbackText);
		}
		return true;
	}

	/**
	 * Synchronously flushes pending dirty state to storage without showing a toast.
	 * Skips writing if clean unless force=true so resetStorage() isn't overwritten on unload.
	 */
	flushNow(force = false): boolean {
		this.clearAutoSaveTimer();
		if (!this.isDirty && !force) return false;

		const result = this.writeToStorage();
		if (!result.ok) return false;

		this.isDirty = false;
		this.lastSavedAt = result.savedAt;
		return true;
	}

	resetStorage(defaultIcons: Record<string, DesktopIconPosition> = {}): void {
		this.clearAutoSaveTimer();
		try {
			this.storage?.removeItem(STORAGE_KEY);
		} catch {
			// Ignore storage errors on reset
		}
		this.applyResetState(cloneIconPositions(defaultIcons));
		this.showToast('Storage reset');
	}

	showToast(message: string): void {
		if (this.toastTimer !== null) {
			clearTimeout(this.toastTimer);
			this.toastTimer = null;
		}
		this.toastMessage = message;
		this.toastTimer = setTimeout(() => {
			this.toastTimer = null;
			this.toastMessage = null;
		}, TOAST_DURATION_MS);
	}

	private applyResetState(defaultIcons: Record<string, DesktopIconPosition>): void {
		this.iconPositions = defaultIcons;
		this.appWindowBounds = {};
		this.preferences = {};
		this.lastSavedAt = null;
		this.isDirty = false;
	}

	private markDirtyAndSchedule(): void {
		this.isDirty = true;
		this.scheduleAutoSave();
	}

	private scheduleAutoSave(): void {
		this.clearAutoSaveTimer();
		this.autoSaveTimer = setTimeout(() => {
			this.autoSaveTimer = null;
			this.flushNow();
		}, AUTO_SAVE_DEBOUNCE_MS);
	}

	private clearAutoSaveTimer(): void {
		if (this.autoSaveTimer !== null) {
			clearTimeout(this.autoSaveTimer);
			this.autoSaveTimer = null;
		}
	}

	private writeToStorage(): { ok: boolean; savedAt: string | null } {
		if (!this.storage) {
			return { ok: false, savedAt: null };
		}

		let existingPreferences: WiraUserPreferences = {};
		try {
			const existingRaw = this.storage.getItem(STORAGE_KEY);
			if (existingRaw) {
				const existingParsed = JSON.parse(existingRaw);
				if (isPlainObject(existingParsed?.preferences)) {
					existingPreferences = existingParsed.preferences;
				}
			}
		} catch {
			// ignore
		}

		this.preferences = { ...existingPreferences, ...this.preferences };

		const savedAt = new Date().toISOString();
		const payload: WiraSaveState = {
			schemaVersion: SAVE_SCHEMA_VERSION,
			savedAt,
			iconPositions: cloneIconPositions(this.iconPositions),
			appWindowBounds: cloneWindowBoundsMap(this.appWindowBounds),
			preferences: { ...this.preferences }
		};

		try {
			this.storage.setItem(STORAGE_KEY, JSON.stringify(payload));
			return { ok: true, savedAt };
		} catch {
			return { ok: false, savedAt: null };
		}
	}
}

export function createWiraSaveStore(storage?: StorageAdapter | null): WiraSaveStore {
	return new WiraSaveStore(storage);
}

export const wiraSave = createWiraSaveStore();
