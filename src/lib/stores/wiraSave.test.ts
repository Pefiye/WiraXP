import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	AUTO_SAVE_DEBOUNCE_MS,
	SAVE_SCHEMA_VERSION,
	STORAGE_KEY,
	TOAST_DURATION_MS
} from '$lib/constants/desktop';
import { createWiraSaveStore, type StorageAdapter } from '$lib/stores/wiraSave.svelte';

function createMemoryStorage(initial: Record<string, string> = {}): StorageAdapter {
	const data = new Map<string, string>(Object.entries(initial));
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

describe('wiraSave store', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('debounces auto-save on mutations without showing a toast', () => {
		const storage = createMemoryStorage();
		const store = createWiraSaveStore(storage);

		store.setIconPosition('notes', 120, 240);
		expect(store.isDirty).toBe(true);
		expect(storage.getItem(STORAGE_KEY)).toBeNull();

		vi.advanceTimersByTime(AUTO_SAVE_DEBOUNCE_MS - 1);
		expect(storage.getItem(STORAGE_KEY)).toBeNull();

		vi.advanceTimersByTime(1);
		expect(store.isDirty).toBe(false);
		expect(store.toastMessage).toBeNull();

		const raw = storage.getItem(STORAGE_KEY);
		expect(raw).not.toBeNull();
		const parsed = JSON.parse(raw!);
		expect(parsed.iconPositions.notes).toEqual({ x: 120, y: 240 });
		expect(parsed.windows).toBeUndefined();
	});

	it('saveNow writes immediately, clears pending debounce, and shows/clears toast', () => {
		const storage = createMemoryStorage();
		const store = createWiraSaveStore(storage);

		store.setIconPosition('empty', 50, 60);
		const ok = store.saveNow('Saved!');

		expect(ok).toBe(true);
		expect(store.isDirty).toBe(false);
		expect(store.lastSavedAt).not.toBeNull();
		expect(store.toastMessage).toBe('Saved!');
		expect(storage.getItem(STORAGE_KEY)).not.toBeNull();

		vi.advanceTimersByTime(TOAST_DURATION_MS);
		expect(store.toastMessage).toBeNull();
	});

	it('flushNow writes when dirty and skips when clean after resetStorage', () => {
		const storage = createMemoryStorage();
		const store = createWiraSaveStore(storage);

		expect(store.flushNow()).toBe(false);
		expect(storage.getItem(STORAGE_KEY)).toBeNull();

		store.setAppWindowBounds('empty', { x: 10, y: 20, width: 400, height: 300 });
		expect(store.flushNow()).toBe(true);
		expect(store.isDirty).toBe(false);
		expect(store.toastMessage).toBeNull();
		expect(storage.getItem(STORAGE_KEY)).not.toBeNull();

		store.resetStorage({ empty: { x: 16, y: 16 } });
		expect(storage.getItem(STORAGE_KEY)).toBeNull();
		expect(store.isDirty).toBe(false);
		expect(store.toastMessage).toBe('Storage reset');

		// Clean state must not re-write storage on unload flush
		expect(store.flushNow()).toBe(false);
		expect(storage.getItem(STORAGE_KEY)).toBeNull();

		// Force flag writes even when clean
		expect(store.flushNow(true)).toBe(true);
		expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
	});

	it('falls back gracefully on corrupt JSON or mismatched schemaVersion', () => {
		const defaults = { empty: { x: 16, y: 16 } };

		const corruptStore = createWiraSaveStore(
			createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' })
		);
		corruptStore.load(['empty'], defaults);
		expect(corruptStore.iconPositions).toEqual(defaults);
		expect(corruptStore.appWindowBounds).toEqual({});
		expect(corruptStore.preferences).toEqual({});
		expect(corruptStore.isDirty).toBe(false);

		const oldSchemaStore = createWiraSaveStore(
			createMemoryStorage({
				[STORAGE_KEY]: JSON.stringify({
					schemaVersion: 999,
					iconPositions: { empty: { x: 200, y: 200 } }
				})
			})
		);
		oldSchemaStore.load(['empty'], defaults);
		expect(oldSchemaStore.iconPositions).toEqual(defaults);
	});

	it('filters unknown appIds, merges new default icons, and persists preferences', () => {
		const storage = createMemoryStorage({
			[STORAGE_KEY]: JSON.stringify({
				schemaVersion: SAVE_SCHEMA_VERSION,
				savedAt: '2026-11-26T00:00:00.000Z',
				iconPositions: {
					empty: { x: 300, y: 150 },
					removedApp: { x: 99, y: 99 }
				},
				appWindowBounds: {
					empty: { x: 40, y: 50, width: 500, height: 350 },
					removedApp: { x: 10, y: 10, width: 300, height: 200 }
				},
				preferences: {
					theme: 'wireframe',
					clock24h: true
				}
			})
		});

		const store = createWiraSaveStore(storage);
		store.load(['empty', 'newApp'], {
			empty: { x: 16, y: 16 },
			newApp: { x: 16, y: 112 }
		});

		expect(store.iconPositions).toEqual({
			empty: { x: 300, y: 150 },
			newApp: { x: 16, y: 112 }
		});
		expect(store.appWindowBounds).toEqual({
			empty: { x: 40, y: 50, width: 500, height: 350 }
		});
		expect(store.getPreference('theme', 'default')).toBe('wireframe');
		expect(store.getPreference('missing', 'fallback')).toBe('fallback');

		store.setPreference('wallpaper', 'none');
		store.saveNow();

		const savedPayload = JSON.parse(storage.getItem(STORAGE_KEY)!);
		expect(savedPayload.preferences.wallpaper).toBe('none');
		expect('windows' in savedPayload).toBe(false);
	});
});
