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

		// Right-click inside open window, on desktop icon, and on taskbar ->
		// desktop context menu must NOT appear and browser context menu must be prevented
		await page.evaluate(() => {
			(window as unknown as { __ctxResults: boolean[] }).__ctxResults = [];
			window.addEventListener(
				'contextmenu',
				(e) => {
					setTimeout(() => {
						(window as unknown as { __ctxResults: boolean[] }).__ctxResults.push(e.defaultPrevented);
					}, 0);
				},
				true
			);
		});
		const openWin = page.locator('[role="dialog"]').first();
		await openWin.click({ button: 'right' });
		await expect(menu).toHaveCount(0);
		await page.getByTestId('taskbar').click({ button: 'right' });
		await expect(menu).toHaveCount(0);

		// Close All Windows via context menu
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-close-all-windows').click();
		await expect(page.locator('[role="dialog"]')).toHaveCount(0);

		// Right-click desktop icon -> desktop context menu must NOT appear and browser menu must be prevented
		await testIcon.click({ button: 'right' });
		await expect(menu).toHaveCount(0);
		await expect
			.poll(() =>
				page.evaluate(() => (window as unknown as { __ctxResults: boolean[] }).__ctxResults)
			)
			.toEqual([true, true, true, true]);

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

		// Change desktop icon size: default medium -> small -> large -> medium
		await expect(testIcon).toHaveAttribute('data-size', 'medium');
		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-icon-size').hover();
		await expect(page.getByTestId('desktop-context-submenu-icon-size')).toBeVisible();
		await page.getByTestId('context-menu-item-icon-size-small').click();
		await expect(menu).toHaveCount(0);
		await expect(testIcon).toHaveAttribute('data-size', 'small');

		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-icon-size').click();
		await page.getByTestId('context-menu-item-icon-size-large').click();
		await expect(testIcon).toHaveAttribute('data-size', 'large');

		await page.getByTestId('desktop-canvas').click({ button: 'right', position: { x: 900, y: 400 } });
		await page.getByTestId('context-menu-item-icon-size').hover();
		await page.getByTestId('context-menu-item-icon-size-medium').click();
		await expect(testIcon).toHaveAttribute('data-size', 'medium');
	});

	test('6. Start Menu, clock, and persistence across Log Out/Unlock and reload', async ({
		page
	}) => {
		// Live clock HH:MM
		await expect(page.getByTestId('system-clock')).toHaveText(/^\d{2}:\d{2}$/);

		// Drag TestWindow.exe icon to custom coordinates (240, 180)
		const testIcon = page.getByTestId('desktop-icon-test-window');
		await dragBy(testIcon, page, 240 - 16, 180 - 16);
		expect(Number(await testIcon.getAttribute('data-x'))).toBe(240);
		expect(Number(await testIcon.getAttribute('data-y'))).toBe(180);

		// Open Notepad from Start Menu and drag it
		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-menu')).toBeVisible();
		await page.getByTestId('start-app-notepad').click();

		const notepadWin = page.locator('[data-app-id="notepad"]').first();
		const notepadId = (await notepadWin.getAttribute('data-testid'))!.replace('window-', '');
		await dragBy(page.getByTestId(`window-titlebar-${notepadId}`), page, 110, 70);
		const rememberedBox = (await notepadWin.boundingBox())!;

		// Open SystemInfo and toggle preference ON
		await page.getByTestId('desktop-icon-system-info').dblclick();
		const sysWin = page.locator('[data-app-id="system-info"]').first();
		const sysId = (await sysWin.getAttribute('data-testid'))!.replace('window-', '');
		const prefBtn = page.getByTestId(`empty-app-pref-toggle-${sysId}`);
		await expect(prefBtn).toContainText('OFF');
		await prefBtn.click();
		await expect(prefBtn).toContainText('ON');

		// Log Out -> Lock Screen -> Unlock -> 0 open windows, customizations preserved
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-logout').click();

		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await expect(page.getByTestId('shutdown-screen')).toHaveCount(0);
		await expect(page.getByTestId('desktop-canvas')).toHaveCount(0);
		await expect(page.getByTestId('taskbar')).toHaveCount(0);

		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
		await expect(page.locator('[role="dialog"]')).toHaveCount(0);

		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-x'))).toBe(
			240
		);
		expect(Number(await page.getByTestId('desktop-icon-test-window').getAttribute('data-y'))).toBe(
			180
		);

		// Launch Notepad -> opens at remembered bounds; launch SystemInfo -> Saved Custom Pref: ON
		await page.getByTestId('desktop-icon-notepad').dblclick();
		const relaunchedNotepad = page.locator('[data-app-id="notepad"]').first();
		const relaunchedBox = (await relaunchedNotepad.boundingBox())!;
		expect(relaunchedBox.x).toBeCloseTo(rememberedBox.x, 0);
		expect(relaunchedBox.y).toBeCloseTo(rememberedBox.y, 0);

		await page.getByTestId('desktop-icon-system-info').dblclick();
		const relaunchedSys = page.locator('[data-app-id="system-info"]').first();
		const relaunchedSysId = (await relaunchedSys.getAttribute('data-testid'))!.replace(
			'window-',
			''
		);
		await expect(page.getByTestId(`empty-app-pref-toggle-${relaunchedSysId}`)).toContainText('ON');

		// Drag SystemInfo.exe icon and immediately reload (tests pagehide/beforeunload flush)
		const sysIcon = page.getByTestId('desktop-icon-system-info');
		const sysInitX = Number(await sysIcon.getAttribute('data-x'));
		const sysInitY = Number(await sysIcon.getAttribute('data-y'));
		await dragBy(sysIcon, page, 300, 40);
		const sysCustomX = Number(await sysIcon.getAttribute('data-x'));
		const sysCustomY = Number(await sysIcon.getAttribute('data-y'));
		expect(sysCustomX).toBeCloseTo(sysInitX + 300, 0);

		await page.reload();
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
	});

	test('7. Windows XP lock screen: no password, no power off button, and Start Menu Log Out', async ({
		page
	}) => {
		// Open a window before logging out
		await page.getByTestId('desktop-icon-test-window').dblclick();
		await expect(page.locator('[data-app-id="test-window"]')).toHaveCount(1);

		// Log Out from Start Menu
		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-logout')).toContainText('Log Out');
		await page.getByTestId('start-logout').click();

		const lockScreen = page.getByTestId('lock-screen');
		await expect(lockScreen).toBeVisible();
		await expect(page.getByTestId('desktop-canvas')).toHaveCount(0);
		await expect(lockScreen.locator('input[type="password"]')).toHaveCount(0);
		await expect(page.getByTestId('lock-shutdown-button')).toHaveCount(0);
		await expect(page.getByTestId('shutdown-screen')).toHaveCount(0);
		await expect(page.getByTestId('lock-user-tile')).toContainText('Wira');

		// Click user tile to log back in without password -> windows were closed on log out
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
		await expect(page.locator('[data-app-id="test-window"]')).toHaveCount(0);
	});

	test('8. Taskbar shrinks tabs and shows XP up/down pager arrows without a scrollbar', async ({
		page
	}) => {
		// Open 14 windows via Start Menu so tabs exceed minimum width and trigger pagination
		for (let i = 0; i < 14; i++) {
			await page.getByTestId('start-button').click();
			await page.getByTestId('start-app-test-window').click();
		}

		await expect(page.locator('[data-app-id="test-window"]')).toHaveCount(14);

		const upBtn = page.getByTestId('taskbar-page-up');
		const downBtn = page.getByTestId('taskbar-page-down');
		await expect(upBtn).toBeVisible();
		await expect(downBtn).toBeVisible();

		// Active (14th) window is on the last page -> page down disabled, page up enabled
		await expect(downBtn).toBeDisabled();
		await expect(upBtn).toBeEnabled();

		// Ensure no horizontal overflow/scrollbar in taskbar
		const hasHorizontalOverflow = await page.getByTestId('taskbar').evaluate((el) => {
			return el.scrollWidth > el.clientWidth;
		});
		expect(hasHorizontalOverflow).toBe(false);

		// Page up -> first page becomes reachable and page down becomes enabled
		await upBtn.click();
		await expect(downBtn).toBeEnabled();
	});

	test('9. Notepad preserves text when minimized and starts clear after close and reopen', async ({
		page
	}) => {
		await page.getByTestId('desktop-icon-notepad').dblclick();
		const notepadWin = page.locator('[data-app-id="notepad"]').first();
		await expect(notepadWin).toBeVisible();
		const notepadId = (await notepadWin.getAttribute('data-testid'))!.replace('window-', '');

		const editor = page.getByTestId(`notepad-editor-${notepadId}`);
		await editor.fill('Hello WiraXP\nSecond line');
		await expect(page.getByTestId(`window-statusbar-${notepadId}`)).toContainText('Ln 2, Col 12');

		// Minimize -> restore via taskbar -> text is preserved
		await page.getByTestId(`window-minimize-${notepadId}`).click();
		await expect(notepadWin).toBeHidden();

		await page.getByTestId(`taskbar-tab-${notepadId}`).click();
		await expect(notepadWin).toBeVisible();
		await expect(editor).toHaveValue('Hello WiraXP\nSecond line');

		// Close -> reopen -> starts clear
		await page.getByTestId(`window-close-${notepadId}`).click();
		await expect(page.locator('[data-app-id="notepad"]')).toHaveCount(0);

		await page.getByTestId('desktop-icon-notepad').dblclick();
		const reopenedWin = page.locator('[data-app-id="notepad"]').first();
		const reopenedId = (await reopenedWin.getAttribute('data-testid'))!.replace('window-', '');
		await expect(page.getByTestId(`notepad-editor-${reopenedId}`)).toHaveValue('');
		await expect(page.getByTestId(`window-statusbar-${reopenedId}`)).toContainText('Ln 1, Col 1');
	});

	test('10. Settings sound effects toggle updates preference and persists across reloads', async ({
		page
	}) => {
		// Open Settings from Start Menu
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-settings').click();

		const settingsWin = page.locator('[data-app-id="settings"]').first();
		await expect(settingsWin).toBeVisible();

		// Checkbox should be checked by default
		const checkbox = page.getByTestId('settings-sound-effects');
		await expect(checkbox).toBeChecked();

		// Toggle off
		await checkbox.click();
		await expect(checkbox).not.toBeChecked();

		// Verify localStorage persisted state
		const savedRaw = await page.evaluate(() => localStorage.getItem('wira_one_save'));
		expect(savedRaw).not.toBeNull();
		const saved = JSON.parse(savedRaw!);
		expect(saved.preferences.soundEffects).toBe(false);

		// Reload and verify persistence
		await page.reload();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();

		await page.getByTestId('start-button').click();
		await page.getByTestId('start-settings').click();
		const reloadedCheckbox = page.getByTestId('settings-sound-effects');
		await expect(reloadedCheckbox).not.toBeChecked();

		// Toggle back on
		await reloadedCheckbox.click();
		await expect(reloadedCheckbox).toBeChecked();

		const reloadedSavedRaw = await page.evaluate(() => localStorage.getItem('wira_one_save'));
		const reloadedSaved = JSON.parse(reloadedSavedRaw!);
		expect(reloadedSaved.preferences.soundEffects).toBe(true);
	});

	test('11. Settings user name change updates Start Menu, Lock Screen, and persists', async ({
		page
	}) => {
		// Open Settings from Start Menu
		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-menu-username')).toHaveText('User');
		await page.getByTestId('start-settings').click();

		const settingsWin = page.locator('[data-app-id="settings"]').first();
		await expect(settingsWin).toBeVisible();

		// Check initial user name in input
		const usernameInput = page.getByTestId('settings-username-input');
		await expect(usernameInput).toHaveValue('User');

		// Change name to "Alice" and apply
		await usernameInput.fill('Alice');
		await page.getByTestId('settings-username-save').click();
		await expect(page.getByTestId('settings-username-feedback')).toHaveText('Saved');

		// Verify localStorage persisted state
		const savedRaw = await page.evaluate(() => localStorage.getItem('wira_one_save'));
		expect(savedRaw).not.toBeNull();
		const saved = JSON.parse(savedRaw!);
		expect(saved.preferences.userName).toBe('Alice');

		// Check Start Menu reactively reflects "Alice"
		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-menu-username')).toHaveText('Alice');

		// Log Out -> verify Lock Screen reflects "Alice"
		await page.getByTestId('start-logout').click();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await expect(page.getByTestId('lock-user-name')).toHaveText('Alice');

		// Unlock and verify desktop restored
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();

		// Reload and verify persistence across reload (session stays running)
		await page.reload();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();

		// Check Start Menu still reflects "Alice" after reload
		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-menu-username')).toHaveText('Alice');

		// Open Settings again to verify input has "Alice"
		await page.getByTestId('start-settings').click();
		await expect(page.getByTestId('settings-username-input')).toHaveValue('Alice');

		// Log out to verify Lock Screen reflects "Alice" after reload
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-logout').click();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await expect(page.getByTestId('lock-user-name')).toHaveText('Alice');

		// Log back in
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();

		// Open Settings again
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-settings').click();

		// Test clearing input and applying falls back to default 'User'
		await page.getByTestId('settings-username-input').fill('   ');
		await page.getByTestId('settings-username-save').click();
		await expect(page.getByTestId('settings-username-input')).toHaveValue('User');

		const clearedSavedRaw = await page.evaluate(() => localStorage.getItem('wira_one_save'));
		const clearedSaved = JSON.parse(clearedSavedRaw!);
		expect(clearedSaved.preferences.userName).toBe('User');

		await page.getByTestId('start-button').click();
		await expect(page.getByTestId('start-menu-username')).toHaveText('User');
	});
});

