import { getDefaultIconPositions, getRegisteredApps } from '$lib/apps/registry';
import { POWER_STATE_SESSION_KEY } from '$lib/constants/desktop';
import { windowManager, type WindowManagerStore } from '$lib/stores/windowManager.svelte';
import { wiraSave, type StorageAdapter, type WiraSaveStore } from '$lib/stores/wiraSave.svelte';
import type { DesktopIconPosition, SystemPowerState } from '$lib/types/os';

export interface SystemStateDependencies {
	saveStore?: WiraSaveStore;
	winManager?: WindowManagerStore;
	sessionStorage?: StorageAdapter | null;
	getKnownAppIds?: () => string[];
	getDefaultIcons?: (workspaceHeight?: number) => Record<string, DesktopIconPosition>;
}

function getDefaultSessionStorage(): StorageAdapter | null {
	try {
		return typeof globalThis.sessionStorage !== 'undefined' ? globalThis.sessionStorage : null;
	} catch {
		return null;
	}
}

function isValidPowerState(value: unknown): value is SystemPowerState {
	return value === 'locked' || value === 'running';
}

function readPersistedPowerState(storage: StorageAdapter | null): SystemPowerState {
	if (!storage) return 'locked';
	try {
		const raw = storage.getItem(POWER_STATE_SESSION_KEY);
		return isValidPowerState(raw) ? raw : 'locked';
	} catch {
		return 'locked';
	}
}

export class SystemStateStore {
	powerState = $state<SystemPowerState>('locked');
	isStartMenuOpen = $state<boolean>(false);

	private readonly saveStore: WiraSaveStore;
	private readonly winManager: WindowManagerStore;
	private readonly sessionStorage: StorageAdapter | null;
	private readonly getKnownAppIds: () => string[];
	private readonly getDefaultIcons: (workspaceHeight?: number) => Record<string, DesktopIconPosition>;

	constructor(deps: SystemStateDependencies = {}) {
		this.saveStore = deps.saveStore ?? wiraSave;
		this.winManager = deps.winManager ?? windowManager;
		this.sessionStorage =
			deps.sessionStorage === undefined ? getDefaultSessionStorage() : deps.sessionStorage;
		this.getKnownAppIds = deps.getKnownAppIds ?? (() => getRegisteredApps().map((a) => a.appId));
		this.getDefaultIcons =
			deps.getDefaultIcons ?? ((workspaceHeight) => getDefaultIconPositions(workspaceHeight));
		this.powerState = readPersistedPowerState(this.sessionStorage);
	}

	private setPowerState(next: SystemPowerState): void {
		this.powerState = next;
		if (!this.sessionStorage) return;
		try {
			this.sessionStorage.setItem(POWER_STATE_SESSION_KEY, next);
		} catch {
			// Ignore sessionStorage write failures (e.g. private browsing restrictions)
		}
	}

	toggleStartMenu(): void {
		this.isStartMenuOpen = !this.isStartMenuOpen;
	}

	closeStartMenu(): void {
		this.isStartMenuOpen = false;
	}

	unlock(): void {
		this.isStartMenuOpen = false;
		this.setPowerState('running');
	}

	lock(): void {
		this.isStartMenuOpen = false;
		this.saveStore.flushNow();
		this.setPowerState('locked');
	}

	logOut(): void {
		this.isStartMenuOpen = false;
		this.saveStore.flushNow();
		this.winManager.closeAllWindows();
		this.setPowerState('locked');
	}
}

export function createSystemStateStore(deps?: SystemStateDependencies): SystemStateStore {
	return new SystemStateStore(deps);
}

export const systemState = createSystemStateStore();
