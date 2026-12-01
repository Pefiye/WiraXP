import { describe, expect, it } from 'vitest';
import {
	ICON_HEIGHT,
	ICON_START_X,
	ICON_START_Y,
	ICON_STEP_Y,
	ICON_WIDTH,
	MIN_VISIBLE_WINDOW_X,
	TITLEBAR_HEIGHT
} from '$lib/constants/desktop';
import {
	clampContextMenuPosition,
	clampIconPosition,
	clampWindowPosition,
	computeDefaultIconPositions,
	computeResizedWindowBounds
} from './geometry';

describe('clampWindowPosition', () => {
	const workspace = { width: 1280, height: 680 };

	it('keeps a normal in-bounds position unchanged', () => {
		expect(clampWindowPosition(100, 80, 420, 280, workspace)).toEqual({ x: 100, y: 80 });
	});

	it('clamps left and right edges while keeping MIN_VISIBLE_WINDOW_X reachable', () => {
		const width = 420;
		const height = 280;
		const minX = -(width - MIN_VISIBLE_WINDOW_X);
		const maxX = workspace.width - MIN_VISIBLE_WINDOW_X;

		expect(clampWindowPosition(-5000, 50, width, height, workspace).x).toBe(minX);
		expect(clampWindowPosition(5000, 50, width, height, workspace).x).toBe(maxX);
	});

	it('clamps top and bottom edges so titlebar remains inside vertical workspace bounds', () => {
		expect(clampWindowPosition(100, -500, 420, 280, workspace).y).toBe(0);
		expect(clampWindowPosition(100, 5000, 420, 280, workspace).y).toBe(
			workspace.height - TITLEBAR_HEIGHT
		);
	});

	it('handles tiny viewports smaller than MIN_VISIBLE_WINDOW_X and TITLEBAR_HEIGHT', () => {
		const tiny = { width: 60, height: 20 };
		const pos = clampWindowPosition(-100, 100, 200, 150, tiny);
		expect(pos.y).toBe(0);
		expect(Number.isFinite(pos.x)).toBe(true);

		const narrowWin = clampWindowPosition(500, 10, 40, 40, tiny);
		expect(narrowWin.x).toBe(20);
		expect(narrowWin.y).toBe(0);
	});
});

describe('clampIconPosition', () => {
	const workspace = { width: 1280, height: 680 };

	it('clamps negative and overflowing icon coordinates', () => {
		expect(clampIconPosition(-40, -10, workspace)).toEqual({ x: 0, y: 0 });
		expect(clampIconPosition(5000, 5000, workspace)).toEqual({
			x: workspace.width - ICON_WIDTH,
			y: workspace.height - ICON_HEIGHT
		});
	});

	it('handles tiny viewports gracefully', () => {
		expect(clampIconPosition(50, 50, { width: 40, height: 40 })).toEqual({ x: 0, y: 0 });
	});
});

describe('clampContextMenuPosition', () => {
	const workspace = { width: 1280, height: 680 };

	it('keeps menu inside workspace when opened near bottom-right corner', () => {
		expect(clampContextMenuPosition(1250, 660, 210, 140, workspace)).toEqual({
			x: 1070,
			y: 540
		});
	});

	it('clamps negative coordinates to 0', () => {
		expect(clampContextMenuPosition(-20, -10, 210, 140, workspace)).toEqual({ x: 0, y: 0 });
	});
});

describe('computeDefaultIconPositions', () => {
	it('stacks icons vertically and wraps to next column when exceeding workspaceHeight', () => {
		// With height=280 and ICON_HEIGHT=80, maxY=200:
		// icon 0 -> y=16, icon 1 -> y=112, icon 2 -> y=208 (> 200) -> wraps to col 1 at y=16
		const positions = computeDefaultIconPositions(['a', 'b', 'c'], 280);
		expect(positions).toEqual({
			a: { x: ICON_START_X, y: ICON_START_Y },
			b: { x: ICON_START_X, y: ICON_START_Y + ICON_STEP_Y },
			c: { x: ICON_START_X + ICON_WIDTH + 16, y: ICON_START_Y }
		});
	});
});

describe('computeResizedWindowBounds', () => {
	const workspace = { width: 1280, height: 680 };
	const start = { x: 100, y: 80, width: 400, height: 300 };

	it('resizes from se corner and clamps to workspace bounds', () => {
		expect(computeResizedWindowBounds(start, 'se', 150, 100, 240, 160, workspace)).toEqual({
			x: 100,
			y: 80,
			width: 550,
			height: 400
		});

		expect(computeResizedWindowBounds(start, 'se', 2000, 2000, 240, 160, workspace)).toEqual({
			x: 100,
			y: 80,
			width: 1180,
			height: 600
		});
	});

	it('anchors opposite edges when resizing from nw and enforces minWidth/minHeight', () => {
		expect(computeResizedWindowBounds(start, 'nw', 300, 300, 240, 160, workspace)).toEqual({
			x: 260,
			y: 220,
			width: 240,
			height: 160
		});

		expect(computeResizedWindowBounds(start, 'nw', -500, -500, 240, 160, workspace)).toEqual({
			x: 0,
			y: 0,
			width: 500,
			height: 380
		});
	});
});
