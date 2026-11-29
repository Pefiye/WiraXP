import EmptyApp from '$lib/apps/EmptyApp.svelte';
import EmptyAppMenuBar from '$lib/apps/EmptyAppMenuBar.svelte';
import EmptyAppStatusBar from '$lib/apps/EmptyAppStatusBar.svelte';
import type { AppDefinition, DesktopIconPosition } from '$lib/types/os';
import { computeDefaultIconPositions } from '$lib/utils/geometry';

const SEEDED_APPS: AppDefinition[] = [
	{
		appId: 'test-window',
		title: 'Test Window',
		desktopLabel: 'TestWindow.exe',
		iconText: 'TST',
		iconName: 'window-stack',
		component: EmptyApp,
		defaultWidth: 420,
		defaultHeight: 280,
		singleton: false,
		defaultProps: {
			description: 'Multi-instance wireframe window without menu or status bars.'
		}
	},
	{
		appId: 'notepad',
		title: 'Untitled - Notepad',
		desktopLabel: 'Notepad.exe',
		iconText: 'TXT',
		iconName: 'file-earmark-text-fill',
		component: EmptyApp,
		menuBarComponent: EmptyAppMenuBar,
		statusBarComponent: EmptyAppStatusBar,
		defaultWidth: 460,
		defaultHeight: 320,
		singleton: false,
		defaultProps: {
			description: 'Wireframe window demonstrating optional menuBar and statusBar snippets.'
		}
	},
	{
		appId: 'system-info',
		title: 'System Info',
		desktopLabel: 'SystemInfo.exe',
		iconText: 'SYS',
		iconName: 'pc-display',
		component: EmptyApp,
		defaultWidth: 380,
		defaultHeight: 240,
		singleton: true,
		defaultProps: {
			description: 'Singleton wireframe window (re-focuses & un-minimizes existing instance).'
		}
	}
];

let registeredApps: AppDefinition[] = [...SEEDED_APPS];

/**
 * Registers the active set of OS applications (replaces existing registry).
 */
export function registerApps(apps: AppDefinition[]): void {
	registeredApps = [...apps];
}

export function getRegisteredApps(): AppDefinition[] {
	return registeredApps;
}

export function getDesktopApps(): AppDefinition[] {
	return registeredApps.filter((app) => app.showOnDesktop !== false);
}

export function getStartMenuApps(): AppDefinition[] {
	return registeredApps.filter((app) => app.showInStartMenu !== false);
}

export function getAppById(appId: string): AppDefinition | undefined {
	return registeredApps.find((app) => app.appId === appId);
}

export function getDefaultIconPositions(
	workspaceHeight?: number
): Record<string, DesktopIconPosition> {
	return computeDefaultIconPositions(
		getDesktopApps().map((app) => app.appId),
		workspaceHeight
	);
}
