import ConveyorAiApp from '$lib/apps/conveyor-ai/ConveyorAiApp.svelte';
import ConveyorAiMenuBar from '$lib/apps/conveyor-ai/ConveyorAiMenuBar.svelte';
import EmptyApp from '$lib/apps/EmptyApp.svelte';
import NotepadApp from '$lib/apps/notepad/NotepadApp.svelte';
import NotepadMenuBar from '$lib/apps/notepad/NotepadMenuBar.svelte';
import NotepadStatusBar from '$lib/apps/notepad/NotepadStatusBar.svelte';
import RegexDetectiveApp from '$lib/apps/regex-detective/RegexDetectiveApp.svelte';
import RegexDetectiveMenuBar from '$lib/apps/regex-detective/RegexDetectiveMenuBar.svelte';
import type { AppDefinition, DesktopIconPosition, DesktopIconSize } from '$lib/types/os';
import { computeDefaultIconPositions } from '$lib/utils/geometry';
import LogicLabApp from './logic-lab/LogicLabApp.svelte';
import LogicLabMenuBar from './logic-lab/LogicLabMenuBar.svelte';
import RoadmapQuestApp from './roadmap-quest/RoadmapQuestApp.svelte';
import RoadmapQuestMenuBar from './roadmap-quest/RoadmapQuestMenuBar.svelte';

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
		component: NotepadApp,
		menuBarComponent: NotepadMenuBar,
		statusBarComponent: NotepadStatusBar,
		defaultWidth: 480,
		defaultHeight: 340,
		singleton: false,
		contentClass: 'p-0 flex flex-col overflow-hidden'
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
	},
	{
		appId: 'conveyor-ai',
		title: 'ConveyorAI.exe',
		desktopLabel: 'ConveyorAI.exe',
		iconText: 'CAI',
		iconName: 'cpu-fill',
		component: ConveyorAiApp,
		menuBarComponent: ConveyorAiMenuBar,
		defaultWidth: 760,
		defaultHeight: 500,
		minWidth: 640,
		minHeight: 440,
		singleton: true
	},
	{
		appId: 'settings',
		title: 'Settings',
		desktopLabel: 'Settings',
		iconText: 'SET',
		iconName: 'gear-fill',
		component: EmptyApp,
		defaultWidth: 420,
		defaultHeight: 300,
		singleton: true,
		showOnDesktop: false,
		showInStartMenu: false,
		defaultProps: {
			description: 'System and appearance settings placeholder window.'
		}
	},
	{
		appId: 'leaderboard',
		title: 'Leaderboard',
		desktopLabel: 'Leaderboard',
		iconText: 'LDR',
		iconName: 'trophy-fill',
		component: EmptyApp,
		defaultWidth: 420,
		defaultHeight: 300,
		singleton: true,
		showOnDesktop: false,
		showInStartMenu: false,
		defaultProps: {
			description: 'Leaderboard placeholder window.'
		}
	},
	{
		appId: 'regex-detective',
		title: 'RegexDetective.exe',
		desktopLabel: 'RegexDetective.exe',
		iconText: 'RGX',
		iconName: 'search',
		component: RegexDetectiveApp,
		menuBarComponent: RegexDetectiveMenuBar,
		defaultWidth: 920,
		defaultHeight: 640,
		minWidth: 720,
		minHeight: 520,
		singleton: true,
		showOnDesktop: true,
		showInStartMenu: true
	},
	{
		appId: 'logic-lab',
		title: 'LogicLab.exe',
		desktopLabel: 'LogicLab.exe',
		iconText: 'LGC',
		iconName: 'cpu-fill',
		component: LogicLabApp,
		menuBarComponent: LogicLabMenuBar,
		defaultWidth: 880,
		defaultHeight: 560,
		minWidth: 680,
		minHeight: 460,
		singleton: true,
		showOnDesktop: true,
		showInStartMenu: true
	},
	{
		appId: 'roadmap-quest',
		title: 'RoadmapQuest.exe - Web Developer Skill Tree Adventure',
		desktopLabel: 'RoadmapQuest.exe',
		iconText: 'RMP',
		iconName: 'compass', // Pastikan static/icons/compass.svg tersedia (atau sesuaikan nama ikon SVG di static/icons/)
		component: RoadmapQuestApp,
		menuBarComponent: RoadmapQuestMenuBar,
		defaultWidth: 960,
		defaultHeight: 620,
		minWidth: 740,
		minHeight: 500,
		singleton: true,
		showOnDesktop: true,
		showInStartMenu: true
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
	workspaceHeight?: number,
	iconSize: DesktopIconSize = 'medium'
): Record<string, DesktopIconPosition> {
	return computeDefaultIconPositions(
		getDesktopApps().map((app) => app.appId),
		workspaceHeight,
		iconSize
	);
}