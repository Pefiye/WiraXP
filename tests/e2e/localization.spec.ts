import { expect, test } from '@playwright/test';

test.describe('Localization (i18n) en/id Switching & Persistence', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
	});

	test('switches language between English and Indonesian with live UI update and storage persistence', async ({
		page
	}) => {
		// 1. Initial lock screen is in English by default
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
		await expect(page.getByTestId('lock-screen')).toContainText('To begin, click your user account.');

		// Unlock desktop
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();

		// Start button defaults to 'Start'
		const startBtn = page.getByTestId('start-button');
		await expect(startBtn).toContainText('Start');

		// 2. Open Start Menu and launch Settings
		await startBtn.click();
		await expect(page.getByTestId('start-menu')).toBeVisible();
		await page.getByTestId('start-settings').click();

		const settingsWin = page.locator('[data-app-id="settings"]').first();
		await expect(settingsWin).toBeVisible();

		// 3. Verify language selector and switch to Indonesian ('id')
		const langSelect = page.getByTestId('settings-language-select');
		await expect(langSelect).toBeVisible();
		await expect(langSelect).toHaveValue('en');

		await langSelect.selectOption('id');
		await expect(langSelect).toHaveValue('id');

		// 4. Assert live UI update to Indonesian
		await expect(page.locator('html')).toHaveAttribute('lang', 'id');
		await expect(startBtn).toContainText('Mulai');
		await expect(settingsWin).toContainText('Nama Pengguna');

		// 5. Reload page and verify persistence across reloads (session remains active)
		await page.reload();
		await expect(page.locator('html')).toHaveAttribute('lang', 'id');
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();

		// Start button still Indonesian
		await expect(page.getByTestId('start-button')).toContainText('Mulai');

		// Re-open Settings and assert select retains 'id'
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-settings').click();
		const reloadedSettingsWin = page.locator('[data-app-id="settings"]').first();
		await expect(reloadedSettingsWin).toBeVisible();
		await expect(page.getByTestId('settings-language-select')).toHaveValue('id');

		// 6. Log out and verify lock screen is in Indonesian
		await page.getByTestId('start-button').click();
		await page.getByTestId('start-logout').click();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await expect(page.getByTestId('lock-screen')).toContainText('Untuk memulai, klik akun pengguna Anda.');

		// Unlock back to desktop
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
	});
});
