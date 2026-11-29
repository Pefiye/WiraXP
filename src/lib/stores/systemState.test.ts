import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '$lib/constants/desktop';
import { createSystemStateStore } from '$lib/stores/systemState.svelte';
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

const testApp: AppDefinition = {
	appId: 'test-window',
	title: 'Empty Test Window',
	desktopLabel: 'Test Window',
	iconText: 'TST',
	component: DummyComponent,
	defaultWidth: 420,
	defaultHeight: 300
};

describe('systemState store', () => {
	it('starts locked, unlocks to running, locks back, and toggles Start Menu', () => {
		const storage = createMemoryStorage();
		const saveStore = createWiraSaveStore(storage);
		const wm = createWindowManagerStore(saveStore);
		const sys = createSystemStateStore({ saveStore, winManager: wm });

		expect(sys.powerState).toBe('locked');
		expect(sys.isStartMenuOpen).toBe(false);

		sys.unlock();
		expect(sys.powerState).toBe('running');

		sys.toggleStartMenu();
		expect(sys.isStartMenuOpen).toBe(true);

		sys.toggleStartMenu();
		expect(sys.isStartMenuOpen).toBe(false);

		sys.toggleStartMenu();
		sys.closeStartMenu();
		expect(sys.isStartMenuOpen).toBe(false);

		sys.toggleStartMenu();
		sys.lock();
		expect(sys.powerState).toBe('locked');
		expect(sys.isStartMenuOpen).toBe(false);
	});

	it('flushes customizations, closes windows, and boots to lock screen with 0 windows', () => {
		const storage = createMemoryStorage();
		const saveStore = createWiraSaveStore(storage);
		const wm = createWindowManagerStore(saveStore);
		const sys = createSystemStateStore({
			saveStore,
			winManager: wm,
			getKnownAppIds: () => ['test-window'],
			getDefaultIcons: () => ({ 'test-window': { x: 16, y: 16 } })
		});

		saveStore.load(['test-window'], { 'test-window': { x: 16, y: 16 } });
		sys.unlock();
		wm.openWindow(testApp);
		saveStore.setIconPosition('test-window', 240, 180);
		sys.toggleStartMenu();

		expect(wm.windows).toHaveLength(1);
		expect(saveStore.isDirty).toBe(true);

		sys.shutdown();

		expect(sys.powerState).toBe('off');
		expect(sys.isStartMenuOpen).toBe(false);
		expect(wm.windows).toHaveLength(0);
		expect(saveStore.isDirty).toBe(false);
		expect(storage.getItem(STORAGE_KEY)).not.toBeNull();

		// Mutate in-memory state to ensure boot re-hydrates from storage
		saveStore.iconPositions = {};
		sys.boot();

		expect(sys.powerState).toBe('locked');
		expect(sys.isStartMenuOpen).toBe(false);
		expect(wm.windows).toHaveLength(0);
		expect(saveStore.iconPositions['test-window']).toEqual({ x: 240, y: 180 });

		sys.unlock();
		expect(sys.powerState).toBe('running');
	});
});
