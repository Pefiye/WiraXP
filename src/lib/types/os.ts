import type { Component } from 'svelte';
import type { TranslationSchema } from '$lib/i18n/types';

export interface WindowBounds {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface DesktopIconPosition {
	x: number;
	y: number;
}

export interface WorkspaceBounds {
	width: number;
	height: number;
}

export interface AppComponentProps {
	windowId: string;
	appId: string;
	[key: string]: unknown;
}

export interface AppDefinition {
	appId: string;
	title: string;
	titleKey?: keyof TranslationSchema['apps'];
	desktopLabel: string;
	/** 2-4 char wireframe placeholder badge, e.g. 'TST', 'TXT', 'SYS' */
	iconText: string;
	/** Optional Bootstrap icon name from /static/icons (without .svg) */
	iconName?: string;
	component: Component<AppComponentProps>;
	/** Optional custom wireframe menu bar rendered into <Window>'s menuBar snippet */
	menuBarComponent?: Component<AppComponentProps>;
	/** Optional custom wireframe status bar rendered into <Window>'s statusBar snippet */
	statusBarComponent?: Component<AppComponentProps>;
	defaultWidth: number;
	defaultHeight: number;
	minWidth?: number;
	minHeight?: number;
	singleton?: boolean;
	showOnDesktop?: boolean;
	showInStartMenu?: boolean;
	contentClass?: string;
	defaultProps?: Record<string, unknown>;
}

/** Serializable runtime window instance (never holds Component references) */
export type WindowTransitionState = 'opening' | 'closing' | 'minimizing' | 'restoring' | null;

export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface WindowInstance {
	id: string;
	appId: string;
	title: string;
	x: number;
	y: number;
	width: number;
	height: number;
	minWidth?: number;
	minHeight?: number;
	zIndex: number;
	isMinimized: boolean;
	isMaximized: boolean;
	prevBounds: WindowBounds | null;
	transitionState?: WindowTransitionState;
}

/** Extensible user customization bag (future XP themes, wallpaper, settings, etc.) */
export type WiraUserPreferences = Record<string, unknown>;

/**
 * Persisted to localStorage under 'wira_one_save'.
 * Stores ONLY user customizations — open windows are intentionally excluded so
 * logging/booting back in restores customizations cleanly without re-opening windows.
 */
export interface WiraSaveState {
	schemaVersion: 1;
	savedAt: string;
	iconPositions: Record<string, DesktopIconPosition>;
	appWindowBounds: Record<string, WindowBounds>;
	preferences: WiraUserPreferences;
}

export type SystemPowerState = 'locked' | 'running';

export type DesktopIconSize = 'small' | 'medium' | 'large';

export interface ContextMenuItem {
	id: string;
	label: string;
	iconName?: string;
	shortcut?: string;
	checked?: boolean;
	disabled?: boolean;
	dividerAfter?: boolean;
	children?: ContextMenuItem[];
	action?: () => void;
}
