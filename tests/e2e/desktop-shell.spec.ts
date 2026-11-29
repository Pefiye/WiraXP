import { expect, test, type Locator, type Page } from '@playwright/test';

async function dragBy(locator: Locator, page: Page, dx: number, dy: number, steps = 10) {
	const box = await locator.boundingBox();
	if (!box) throw new Error('Expected element to have a bounding box');
	const startX = box.x + box.width / 2;
	const startY = box.y + box.height / 2;
	await page.mouse.move(startX, startY);
	await page.mouse.down();
	await page.mouse.move(startX + dx, startY + dy, { steps });
	await page.mouse.up();
}

test.describe('Wira One Desktop Shell', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
	});

	test('1. Multi-window launch, dragging, and viewport clamping', async ({ page }) => {
		const testIcon = page.getByTestId('desktop-icon-test-window');
		await testIcon.dblclick();
		await testIcon.dblclick();

		const windows = page.locator('[data-app-id="test-window"]');
		await expect(windows).toHaveCount(2);

		const win1 = windows.nth(0);
		const win2 = windows.nth(1);
		const win1Id = await win1.getAttribute('data-testid');
		const id1 = win1Id!.replace('window-', '');

		const box1Before = (await win1.boundingBox())!;
		const box2Before = (await win2.boundingBox())!;
		expect(box2Before.x).toBeGreaterThan(box1Before.x);
		expect(box2Before.y).toBeGreaterThan(box1Before.y);

		// Drag first window title bar by (+120, +80)
		const titleBar1 = page.getByTestId(`window-titlebar-${id1}`);
		await dragBy(titleBar1, page, 120, 80);

		const box1AfterDrag = (await win1.boundingBox())!;
		expect(Math.round(box1AfterDrag.x - box1Before.x)).toBeCloseTo(120, 0);
		expect(Math.round(box1AfterDrag.y - box1Before.y)).toBeCloseTo(80, 0);

		const taskbarBox = (await page.getByTestId('taskbar').boundingBox())!;
		const desktopBox = (await page.getByTestId('desktop-canvas').boundingBox())!;

		// Clamp far past top (y = -500)
		await dragBy(titleBar1, page, 0, -500);
		let tbBox = (await titleBar1.boundingBox())!;
		expect(tbBox.y).toBeGreaterThanOrEqual(0);

		// Clamp far past taskbar (y = 5000)
		await dragBy(titleBar1, page, 0, 5000);
		tbBox = (await titleBar1.boundingBox())!;
		expect(tbBox.y + tbBox.height).toBeLessThanOrEqual(taskbarBox.y + 1);

		// Clamp far left (x = -5000)
		await dragBy(titleBar1, page, -5000, 0);
		tbBox = (await titleBar1.boundingBox())!;
		expect(tbBox.x + tbBox.width).toBeGreaterThanOrEqual(99);

		// Clamp far right (x = 5000)
		await dragBy(titleBar1, page, 5000, 0);
		tbBox = (await titleBar1.boundingBox())!;
		expect(tbBox.x).toBeLessThanOrEqual(desktopBox.width - 99);
	});

	test('2. Overlapping z-index, content stopPropagation, and minimize state preservation', async ({
		page
	}) => {
		await page.getByTestId('desktop-icon-test-window').dblclick();
		await page.getByTestId('desktop-icon-notepad').dblclick();

		const testWin = page.locator('[data-app-id="test-window"]').first();
		const notepadWin = page.locator('[data-app-id="notepad"]').first();

		const testId = (await testWin.getAttribute('data-testid'))!.replace('window-', '');
		const notepadId = (await notepadWin.getAttribute('data-testid'))!.replace('window-', '');

		// Verify Notepad has menuBar and statusBar while TestWindow does not
		await expect(page.getByTestId(`window-menubar-${notepadId}`)).toBeVisible();
		await expect(page.getByTestId(`window-statusbar-${notepadId}`)).toBeVisible();
		await expect(page.getByTestId(`window-menubar-${testId}`)).toHaveCount(0);
		await expect(page.getByTestId(`window-statusbar-${testId}`)).toHaveCount(0);

		// Move Notepad slightly right/down so TestWindow's input left side is exposed while windows still overlap
		await dragBy(page.getByTestId(`window-titlebar-${notepadId}`), page, 260, 140);

		const getZ = async (loc: Locator) =>
			Number(await loc.evaluate((el) => getComputedStyle(el).zIndex));

		expect(await getZ(notepadWin)).toBeGreaterThan(await getZ(testWin));

		// Click input inside lower window -> focuses it above Notepad
		const testInput = page.getByTestId(`empty-app-input-${testId}`);
		await testInput.click({ position: { x: 20, y: 10 } });
		expect(await getZ(testWin)).toBeGreaterThan(await getZ(notepadWin));

		// Drag across content input area -> window coordinates must NOT move
		const boxBefore = (await testWin.boundingBox())!;
		await dragBy(testInput, page, 80, 60);
		const boxAfter = (await testWin.boundingBox())!;
		expect(boxAfter.x).toBe(boxBefore.x);
		expect(boxAfter.y).toBe(boxBefore.y);

		// Type text, minimize, restore via taskbar -> text preserved
		await testInput.fill('hello wira');
		await page.getByTestId(`window-minimize-${testId}`).click();
		await expect(testWin).toBeHidden();

		const testTab = page.getByTestId(`taskbar-tab-${testId}`);
		await testTab.click();
		await expect(testWin).toBeVisible();
		await expect(testWin).toHaveAttribute('data-focused', 'true');
		await expect(testInput).toHaveValue('hello wira');

		// Click active window's taskbar tab again -> minimizes
		await testTab.click();
		await expect(testWin).toBeHidden();
	});

	test('3. Singleton enforcement for SystemInfo.exe', async ({ page }) => {
		const sysIcon = page.getByTestId('desktop-icon-system-info');
		await sysIcon.dblclick();

		const sysWindows = page.locator('[data-app-id="system-info"]');
		await expect(sysWindows).toHaveCount(1);

		const sysWin = sysWindows.first();
		const sysId = (await sysWin.getAttribute('data-testid'))!.replace('window-', '');

		await page.getByTestId(`window-minimize-${sysId}`).click();
		await expect(sysWin).toBeHidden();

		// Double-clicking again re-focuses and un-minimizes the single instance
		await sysIcon.dblclick();
		await expect(sysWindows).toHaveCount(1);
		await expect(sysWin).toBeVisible();
		await expect(sysWin).toHaveAttribute('data-focused', 'true');
	});

	test('4. Maximize / Restore & double-click title bar', async ({ page }) => {
		await page.getByTestId('desktop-icon-test-window').dblclick();

		const win = page.locator('[data-app-id="test-window"]').first();
		const id = (await win.getAttribute('data-testid'))!.replace('window-', '');
		const titleBar = page.getByTestId(`window-titlebar-${id}`);

		await dragBy(titleBar, page, 90, 50);
		const prevBox = (await win.boundingBox())!;

		await titleBar.dblclick();
		await expect(win).toHaveAttribute('data-maximized', 'true');

		const desktopBox = (await page.getByTestId('desktop-canvas').boundingBox())!;
		const taskbarBox = (await page.getByTestId('taskbar').boundingBox())!;
		const maxBox = (await win.boundingBox())!;
		expect(maxBox.width).toBeCloseTo(desktopBox.width, 0);
		expect(maxBox.height).toBeCloseTo(desktopBox.height, 0);
		expect(maxBox.y + maxBox.height).toBeLessThanOrEqual(taskbarBox.y + 1);

		await page.getByTestId(`window-maximize-${id}`).click();
		await expect(win).toHaveAttribute('data-maximized', 'false');

		const restoredBox = (await win.boundingBox())!;
		expect(restoredBox.x).toBeCloseTo(prevBox.x, 0);
		expect(restoredBox.y).toBeCloseTo(prevBox.y, 0);
		expect(restoredBox.width).toBeCloseTo(prevBox.width, 0);
		expect(restoredBox.height).toBeCloseTo(prevBox.height, 0);
	});

	test('5. Desktop icons drag and right-click context menu', async ({ page }) => {
		const testIcon = page.getByTestId('desktop-icon-test-window');
		const initialX = Number(await testIcon.getAttribute('data-x'));
		const initialY = Number(await testIcon.getAttribute('data-y'));

		await dragBy(testIcon, page, 150, 100);
		await expect(page.locator('[role="dialog"]')).toHaveCount(0);

		const movedX = Number(await testIcon.getAttribute('data-x'));
		const movedY = Number(await testIcon.getAttribute('data-y'));
		expect(movedX).toBeCloseTo(initialX + 150, 0);
		expect(movedY).toBeCloseTo(initialY + 100, 0);

		// Right-click empty desktop -> open New Empty Window
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 700, y: 300 } });
		const menu = page.getByTestId('desktop-context-menu');
		await expect(menu).toBeVisible();

		await page.getByTestId('context-menu-item-new-empty-window').click();
		await expect(menu).toHaveCount(0);
		await expect(page.locator('[role="dialog"]')).toHaveCount(1);

		// Right-click inside open window -> desktop context menu must NOT appear
		const openWin = page.locator('[role="dialog"]').first();
		await openWin.click({ button: 'right' });
		await expect(menu).toHaveCount(0);

		// Close All Windows via context menu
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-close-all-windows').click();
		await expect(page.locator('[role="dialog"]')).toHaveCount(0);

		// Arrange Icons / Reset Positions
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-arrange-icons').click();
		expect(Number(await testIcon.getAttribute('data-x'))).toBe(initialX);
		expect(Number(await testIcon.getAttribute('data-y'))).toBe(initialY);

		// Refresh Desktop
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-refresh-desktop').click();
		await expect(menu).toHaveCount(0);
		await expect(page.getByTestId('save-toast')).toContainText('Desktop refreshed');

		// Dismiss with Escape and outside click
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await expect(menu).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(menu).toHaveCount(0);

		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await expect(menu).toBeVisible();
		await page.getByTestId('desktop-canvas').click({ position: { x: 500, y: 200 } });
		await expect(menu).toHaveCount(0);
	});

	test('6. Start Menu, clock, persistence across Shut Down/Boot and reload, and Reset Storage', async ({
		page
	}) => {
		// Live clock HH:MM
		await expect(page.getByTestId('system-clock')).toHaveText(/^\d{2}:\d{2}$/);

		// Drag TestWindow.exe icon to custom coordinates (240, 180)
		const testIcon = page.getByTestId('desktop-icon-test-window');
		await dragBy(testIcon, page, 240 - 16, 180 - 16);
		expect(Number(await testIcon.getAttribute('data-x'))).toBe(240);
		expect(Number(await testIcon.getAttribute('data-y'))).toBe(180);

		// Open Notepad from Start Menu, drag it, toggle preference ON
		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-menu')).toBeVisible();
		await page.getByTestId('start-app-notepad').click();

		const notepadWin = page.locator('[data-app-id="notepad"]').first();
		const notepadId = (await notepadWin.getAttribute('data-testid'))!.replace('window-', '');
		await dragBy(page.getByTestId(`window-titlebar-${notepadId}`), page, 110, 70);
		const rememberedBox = (await notepadWin.boundingBox())!;

		const prefBtn = page.getByTestId(`empty-app-pref-toggle-${notepadId}`);
		await expect(prefBtn).toContainText('OFF');
		await prefBtn.click();
		await expect(prefBtn).toContainText('ON');

		// Save Session toast
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-save-session').click();
		await expect(page.getByTestId('save-toast')).toContainText('Session saved');

		// Shut Down -> ShutdownScreen
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-shutdown').click();

		await expect(page.getByTestId('shutdown-screen')).toBeVisible();
		await expect(page.getByTestId('shutdown-screen')).toContainText(
			'It is now safe to turn off Wira One.'
		);
		await expect(page.getByTestId('desktop-canvas')).toHaveCount(0);
		await expect(page.getByTestId('taskbar')).toHaveCount(0);

		// Boot / Restart System -> Lock Screen -> Unlock -> 0 open windows, customizations preserved
		await page.getByTestId('boot-button').click();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
		await expect(page.locator('[role="dialog"]')).toHaveCount(0);

		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-x'))).toBe(
			240
		);
		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-y'))).toBe(
			180
		);

		// Launch Notepad -> opens at remembered bounds & Saved Custom Pref: ON
		await page.getByTestId('desktop-icon-notepad').dblclick();
		const relaunchedNotepad = page.locator('[data-app-id="notepad"]').first();
		const relaunchedId = (await relaunchedNotepad.getAttribute('data-testid'))!.replace(
			'window-',
			''
		);
		const relaunchedBox = (await relaunchedNotepad.boundingBox())!;
		expect(relaunchedBox.x).toBeCloseTo(rememberedBox.x, 0);
		expect(relaunchedBox.y).toBeCloseTo(rememberedBox.y, 0);
		await expect(page.getByTestId(`empty-app-pref-toggle-${relaunchedId}`)).toContainText('ON');

		// Drag SystemInfo.exe icon and immediately reload (tests pagehide/beforeunload flush)
		const sysIcon = page.getByTestId('desktop-icon-system-info');
		const sysInitX = Number(await sysIcon.getAttribute('data-x'));
		const sysInitY = Number(await sysIcon.getAttribute('data-y'));
		await dragBy(sysIcon, page, 300, 40);
		const sysCustomX = Number(await sysIcon.getAttribute('data-x'));
		const sysCustomY = Number(await sysIcon.getAttribute('data-y'));
		expect(sysCustomX).toBeCloseTo(sysInitX + 300, 0);

		await page.reload();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
		await expect(page.locator('[role="dialog"]')).toHaveCount(0);

		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-x'))).toBe(
			240
		);
		expect(Number(await page.getByTestId('desktop-icon-system-info').getAttribute('data-x'))).toBe(
			sysCustomX
		);
		expect(Number(await page.getByTestId('desktop-icon-system-info').getAttribute('data-y'))).toBe(
			sysCustomY
		);

		// Reset Storage
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-reset-storage').click();

		const stored = await page.evaluate(() => localStorage.getItem('wira_one_save'));
		expect(stored).toBeNull();
		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-x'))).toBe(
			16
		);
		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-y'))).toBe(
			16
		);
	});

	test('7. Windows XP lock screen: no password, Start Menu Lock, and Turn off computer', async ({
		page
	}) => {
		// Open a window before locking so we can verify session state is preserved
		await page.getByTestId('desktop-icon-test-window').dblclick();
		await expect(page.locator('[data-app-id="test-window"]')).toHaveCount(1);

		// Lock from Start Menu
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-lock').click();

		const lockScreen = page.getByTestId('lock-screen');
		await expect(lockScreen).toBeVisible();
		await expect(page.getByTestId('desktop-canvas')).toHaveCount(0);
		await expect(lockScreen.locator('input[type="password"]')).toHaveCount(0);
		await expect(page.getByTestId('lock-user-tile')).toContainText('Wira');

		// Click user tile to unlock without password -> window still open
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
		await expect(page.locator('[data-app-id="test-window"]')).toHaveCount(1);

		// Lock again and shut down from lock screen
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-lock').click();
		await expect(lockScreen).toBeVisible();

		await page.getByTestId('lock-shutdown-button').click();
		await expect(page.getByTestId('shutdown-screen')).toBeVisible();
	});
});
