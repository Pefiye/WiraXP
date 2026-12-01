import CodeTyperApp from '$lib/apps/code-typer/CodeTyperApp.svelte';
import CodeTyperMenuBar from '$lib/apps/code-typer/CodeTyperMenuBar.svelte';
import ConveyorAiApp from '$lib/apps/conveyor-ai/ConveyorAiApp.svelte';
import ConveyorAiMenuBar from '$lib/apps/conveyor-ai/ConveyorAiMenuBar.svelte';
import EmptyApp from '$lib/apps/EmptyApp.svelte';
import NotepadApp from '$lib/apps/notepad/NotepadApp.svelte';
import SettingsApp from '$lib/apps/settings/SettingsApp.svelte';
import WelcomeApp from '$lib/apps/welcome/WelcomeApp.svelte';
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
import ScoreboardApp from './scoreboard/ScoreboardApp.svelte';
import WiraTunesApp from './wira-tunes/WiraTunesApp.svelte';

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
		titleKey: 'notepad',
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
		title: 'Welcome to WiraXP',
		titleKey: 'systemInfo',
		desktopLabel: 'SystemInfo.exe',
		iconText: 'SYS',
		iconName: 'pc-display',
		component: WelcomeApp,
		defaultWidth: 560,
		defaultHeight: 730,
		minWidth: 480,
		minHeight: 450,
		singleton: true,
		contentClass: 'p-0 flex flex-col overflow-hidden',
		defaultProps: {
			description: 'Welcome and tutorial window shown on first boot.'
		}
	},
	{
		appId: 'code-typer',
		title: 'CodeTyper.exe',
		titleKey: 'codeTyper',
		desktopLabel: 'CodeTyper.exe',
		iconText: 'CTY',
		iconName: 'code-slash',
		component: CodeTyperApp,
		menuBarComponent: CodeTyperMenuBar,
		defaultWidth: 860,
		defaultHeight: 560,
		minWidth: 700,
		minHeight: 460,
		singleton: true
	},
	{
		appId: 'conveyor-ai',
		title: 'ConveyorAI.exe',
		titleKey: 'conveyorAi',
		desktopLabel: 'ConveyorAI.exe',
		iconText: 'CAI',
		iconName: 'cpu-fill',
		component: ConveyorAiApp,
		menuBarComponent: ConveyorAiMenuBar,
		defaultWidth: 760,
		defaultHeight: 500,
		minWidth: 320,
		minHeight: 380,
		singleton: true
	},
	{
		appId: 'settings',
		title: 'Settings',
		titleKey: 'settings',
		desktopLabel: 'Settings',
		iconText: 'SET',
		iconName: 'gear-fill',
		component: SettingsApp,
		defaultWidth: 420,
		defaultHeight: 340,
		singleton: true,
		showOnDesktop: false,
		showInStartMenu: false,
		defaultProps: {
			description: 'System and appearance settings.'
		}
	},
		{
		appId: 'leaderboard',
		title: 'Scoreboard.exe - Hall of Fame',
		titleKey: 'leaderboard',
		desktopLabel: 'Scoreboard.exe',
		iconText: 'LDR',
		iconName: 'trophy-fill',
		component: ScoreboardApp,
		defaultWidth: 860,
		defaultHeight: 580,
		minWidth: 680,
		minHeight: 460,
		singleton: true,
		showOnDesktop: true,
		showInStartMenu: true
},
	{
		appId: 'regex-detective',
		title: 'RegexDetective.exe',
		titleKey: 'regexDetective',
		desktopLabel: 'RegexDetective.exe',
		iconText: 'RGX',
		iconName: 'search',
		component: RegexDetectiveApp,
		menuBarComponent: RegexDetectiveMenuBar,
		defaultWidth: 920,
		defaultHeight: 640,
		minWidth: 320,
		minHeight: 380,
		singleton: true,
		showOnDesktop: true,
		showInStartMenu: true,
		contentClass: 'p-0 flex flex-col overflow-hidden'
	},
	{
		appId: 'logic-lab',
		title: 'LogicLab.exe',
		titleKey: 'logicLab',
		desktopLabel: 'LogicLab.exe',
		iconText: 'LGC',
		iconName: 'motherboard-fill',
		component: LogicLabApp,
		menuBarComponent: LogicLabMenuBar,
		defaultWidth: 880,
		defaultHeight: 560,
		minWidth: 320,
		minHeight: 380,
		singleton: true,
		showOnDesktop: true,
		showInStartMenu: true
	},
	{
		appId: 'roadmap-quest',
		title: 'RoadmapQuest.exe - Web Developer Skill Tree Adventure',
		titleKey: 'roadmapQuest',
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
	},
{
	appId: 'wira-tunes',
	title: 'WiraTunes.exe',
	titleKey: 'wiraTunes',
	desktopLabel: 'WiraTunes.exe',
	iconText: 'WTN',
	iconName: 'music-note-beamed',
	component: WiraTunesApp,
	defaultWidth: 500,
	defaultHeight: 460,
	minWidth: 340,
	minHeight: 360,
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