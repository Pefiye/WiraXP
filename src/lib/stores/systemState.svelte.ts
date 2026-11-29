import { getDefaultIconPositions, getRegisteredApps } from '$lib/apps/registry';
import { windowManager, type WindowManagerStore } from '$lib/stores/windowManager.svelte';
import { wiraSave, type WiraSaveStore } from '$lib/stores/wiraSave.svelte';
import type { DesktopIconPosition, SystemPowerState } from '$lib/types/os';

export interface SystemStateDependencies {
	saveStore?: WiraSaveStore;
	winManager?: WindowManagerStore;
	getKnownAppIds?: () => string[];
	getDefaultIcons?: (workspaceHeight?: number) => Record<string, DesktopIconPosition>;
}

export class SystemStateStore {
	powerState = $state<SystemPowerState>('locked');
	isStartMenuOpen = $state<boolean>(false);

	private readonly saveStore: WiraSaveStore;
	private readonly winManager: WindowManagerStore;
	private readonly getKnownAppIds: () => string[];
	private readonly getDefaultIcons: (workspaceHeight?: number) => Record<string, DesktopIconPosition>;

	constructor(deps: SystemStateDependencies = {}) {
		this.saveStore = deps.saveStore ?? wiraSave;
		this.winManager = deps.winManager ?? windowManager;
		this.getKnownAppIds = deps.getKnownAppIds ?? (() => getRegisteredApps().map((a) => a.appId));
		this.getDefaultIcons =
			deps.getDefaultIcons ?? ((workspaceHeight) => getDefaultIconPositions(workspaceHeight));
	}

	toggleStartMenu(): void {
		this.isStartMenuOpen = !this.isStartMenuOpen;
	}

	closeStartMenu(): void {
		this.isStartMenuOpen = false;
	}

	unlock(): void {
		this.isStartMenuOpen = false;
		this.powerState = 'running';
	}

	lock(): void {
		this.isStartMenuOpen = false;
		this.saveStore.flushNow();
		this.powerState = 'locked';
	}

	shutdown(): void {
		this.isStartMenuOpen = false;
		this.saveStore.flushNow();
		this.winManager.closeAllWindows();
		this.powerState = 'off';
	}

	boot(): void {
		this.saveStore.load(
			this.getKnownAppIds(),
			this.getDefaultIcons(this.winManager.workspaceBounds.height)
		);
		this.winManager.closeAllWindows();
		this.isStartMenuOpen = false;
		this.powerState = 'locked';
	}
}

export function createSystemStateStore(deps?: SystemStateDependencies): SystemStateStore {
	return new SystemStateStore(deps);
}

export const systemState = createSystemStateStore();
