import {
	ICON_HEIGHT,
	ICON_START_X,
	ICON_START_Y,
	ICON_STEP_Y,
	ICON_WIDTH,
	MIN_VISIBLE_WINDOW_X,
	TITLEBAR_HEIGHT
} from '$lib/constants/desktop';
import type { DesktopIconPosition, WorkspaceBounds } from '$lib/types/os';

/**
 * Clamps a window's top-left coordinates so its title bar stays reachable
 * horizontally (at least MIN_VISIBLE_WINDOW_X) and vertically inside the workspace.
 */
export function clampWindowPosition(
	x: number,
	y: number,
	width: number,
	_height: number,
	workspace: WorkspaceBounds
): { x: number; y: number } {
	const visibleX = Math.min(MIN_VISIBLE_WINDOW_X, Math.max(0, width));
	const minX = -(width - visibleX);
	const maxX = Math.max(minX, workspace.width - visibleX);
	const clampedX = Math.min(Math.max(x, minX), maxX);

	const minY = 0;
	const maxY = Math.max(0, workspace.height - TITLEBAR_HEIGHT);
	const clampedY = Math.min(Math.max(y, minY), maxY);

	return { x: clampedX, y: clampedY };
}

/**
 * Clamps a desktop icon's top-left coordinates completely inside the workspace.
 */
export function clampIconPosition(
	x: number,
	y: number,
	workspace: WorkspaceBounds
): DesktopIconPosition {
	const maxX = Math.max(0, workspace.width - ICON_WIDTH);
	const maxY = Math.max(0, workspace.height - ICON_HEIGHT);

	return {
		x: Math.min(Math.max(x, 0), maxX),
		y: Math.min(Math.max(y, 0), maxY)
	};
}

/**
 * Clamps a floating context menu's top-left coordinates so the full menu remains visible.
 */
export function clampContextMenuPosition(
	x: number,
	y: number,
	menuWidth: number,
	menuHeight: number,
	workspace: WorkspaceBounds
): { x: number; y: number } {
	const maxX = Math.max(0, workspace.width - menuWidth);
	const maxY = Math.max(0, workspace.height - menuHeight);

	return {
		x: Math.min(Math.max(x, 0), maxX),
		y: Math.min(Math.max(y, 0), maxY)
	};
}

/**
 * Arranges desktop icons in vertical columns starting at (ICON_START_X, ICON_START_Y),
 * wrapping to the next column when exceeding workspaceHeight - ICON_HEIGHT.
 */
export function computeDefaultIconPositions(
	appIds: string[],
	workspaceHeight = 680
): Record<string, DesktopIconPosition> {
	const positions: Record<string, DesktopIconPosition> = {};
	const columnStepX = ICON_WIDTH + 16;
	const maxY = workspaceHeight - ICON_HEIGHT;

	let col = 0;
	let y = ICON_START_Y;

	for (const appId of appIds) {
		if (y > ICON_START_Y && y > maxY) {
			col += 1;
			y = ICON_START_Y;
		}

		positions[appId] = {
			x: ICON_START_X + col * columnStepX,
			y
		};

		y += ICON_STEP_Y;
	}

	return positions;
}
