export const STORAGE_KEY = 'wira_one_save';
export const POWER_STATE_SESSION_KEY = 'wira_one_power_state';
export const SAVE_SCHEMA_VERSION = 1 as const;
export const AUTO_SAVE_DEBOUNCE_MS = 250;
export const TOAST_DURATION_MS = 2500;
export const USER_NAME_STORAGE_KEY = 'userName';
export const DEFAULT_USER_NAME = 'User';

export const TASKBAR_HEIGHT = 40;
export const TITLEBAR_HEIGHT = 32;
export const MIN_VISIBLE_WINDOW_X = 100;
export const DEFAULT_MIN_WINDOW_WIDTH = 240;
export const DEFAULT_MIN_WINDOW_HEIGHT = 160;

export const WINDOW_BASE_X = 80;
export const WINDOW_BASE_Y = 48;
export const WINDOW_CASCADE_STEP = 28;
export const WINDOW_CASCADE_WRAP = 8;

export const Z_INDEX_BASE = 10;
export const Z_INDEX_NORMALIZE_THRESHOLD = 900;

export const ICON_START_X = 16;
export const ICON_START_Y = 16;
export const ICON_STEP_Y = 96;
export const ICON_WIDTH = 88;
export const ICON_HEIGHT = 80;
export const DRAG_THRESHOLD_PX = 4;

export const DESKTOP_ICON_SIZE_METRICS = {
	small: { width: 72, height: 68, stepY: 76 },
	medium: { width: ICON_WIDTH, height: ICON_HEIGHT, stepY: ICON_STEP_Y },
	large: { width: 108, height: 100, stepY: 112 }
} as const;
