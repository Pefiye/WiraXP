import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '$lib/constants/desktop';
import { createSoundStore, SOUND_EFFECTS_KEY, soundStore } from '$lib/stores/sound.svelte';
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

describe('soundStore', () => {
	it('defaults soundEffectsEnabled to true when no preference exists', () => {
		const storage = createMemoryStorage();
		const saveStore = createWiraSaveStore(storage);
		const store = createSoundStore(saveStore);

		expect(store.soundEffectsEnabled).toBe(true);
	});

	it('updates preference, flushes to storage, and updates soundEffectsEnabled via setter', () => {
		const storage = createMemoryStorage();
		const saveStore = createWiraSaveStore(storage);
		const store = createSoundStore(saveStore);

		store.soundEffectsEnabled = false;

		expect(store.soundEffectsEnabled).toBe(false);
		expect(saveStore.getPreference(SOUND_EFFECTS_KEY, true)).toBe(false);

		// Verify immediate flush to storage
		const raw = storage.getItem(STORAGE_KEY);
		expect(raw).not.toBeNull();
		const parsed = JSON.parse(raw!);
		expect(parsed.preferences[SOUND_EFFECTS_KEY]).toBe(false);

		// Re-enable
		store.soundEffectsEnabled = true;
		expect(store.soundEffectsEnabled).toBe(true);
		const updatedRaw = storage.getItem(STORAGE_KEY);
		const updatedParsed = JSON.parse(updatedRaw!);
		expect(updatedParsed.preferences[SOUND_EFFECTS_KEY]).toBe(true);
	});

	it('setSoundEffects method updates soundEffectsEnabled correctly', () => {
		const storage = createMemoryStorage();
		const saveStore = createWiraSaveStore(storage);
		const store = createSoundStore(saveStore);

		store.setSoundEffects(false);
		expect(store.soundEffectsEnabled).toBe(false);

		store.setSoundEffects(true);
		expect(store.soundEffectsEnabled).toBe(true);
	});

	it('singleton soundStore works with default saveStore', () => {
		const initial = soundStore.soundEffectsEnabled;
		soundStore.soundEffectsEnabled = !initial;
		expect(soundStore.soundEffectsEnabled).toBe(!initial);
		soundStore.soundEffectsEnabled = initial;
		expect(soundStore.soundEffectsEnabled).toBe(initial);
	});
});
