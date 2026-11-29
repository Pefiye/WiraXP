import { expect, test, type Locator, type Page } from '@playwright/test';

async function dragTo(source: Locator, target: Locator, page: Page) {
	const sourceBox = await source.boundingBox();
	const targetBox = await target.boundingBox();
	if (!sourceBox || !targetBox) throw new Error('Expected source and target bounding boxes');

	await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
	await page.mouse.down();
	await expect(page.getByTestId('conveyor-dragged-token')).toBeVisible();
	await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
		steps: 10
	});
	await page.mouse.up();
}

test.describe('ConveyorAI.exe Integration', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
	});

	test('runs 1-step tutorial into AI Core, skips on replay, and supports menu bar reset', async ({
		page
	}) => {
		const icon = page.getByTestId('desktop-icon-conveyor-ai');
		await expect(icon).toBeVisible();
		await icon.dblclick();
		await icon.dblclick();

		const windows = page.locator('[data-app-id="conveyor-ai"]');
		await expect(windows).toHaveCount(1);

		await expect(page.getByTestId('start-mission-spam-detector')).toBeEnabled();
		await expect(page.getByTestId('start-mission-cyber-guard')).toBeDisabled();
		await expect(page.getByTestId('start-mission-medical-ai')).toBeDisabled();

		await page.getByTestId('start-mission-spam-detector').click();

		const aiCore = page.getByTestId('ai-core-hopper');
		await expect(aiCore).toBeVisible();
		await expect(page.getByTestId('recycle-bin-zone')).toHaveCount(0);

		const banner = page.getByTestId('conveyor-tutorial-banner');
		await expect(banner).toHaveAttribute('data-tutorial-step', 'clean');
		await dragTo(page.locator('[data-testid^="conveyor-token-"]').first(), aiCore, page);

		// Live conveyor phase begins immediately after tutorial
		await expect(banner).toHaveCount(0);
		const liveToken = page.locator('[data-testid^="conveyor-token-"]').first();
		await expect(liveToken).toBeVisible();
		const kind = await liveToken.getAttribute('data-token-kind');
		await dragTo(liveToken, aiCore, page);

		if (kind === 'clean') {
			await expect(page.getByTestId('conveyor-score')).toHaveText('100');
		} else {
			await expect(page.getByTestId('conveyor-accuracy')).toHaveText('0%');
		}

		// Abort and restart Level 1 -> tutorial should NOT appear on second playthrough
		await page.getByRole('button', { name: 'Abort' }).click();
		await page.getByTestId('start-mission-spam-detector').click();
		await expect(banner).toHaveCount(0);

		// Reset Progress from the menu bar -> returns to mission select & restores tutorial
		await page.locator('[data-testid^="conveyor-menu-game-"]').click();
		await page.getByTestId('conveyor-reset-progress-btn').click();
		await page.getByTestId('conveyor-confirm-reset-btn').click();

		await expect(page.getByTestId('mission-card-spam-detector')).toBeVisible();
		await page.getByTestId('start-mission-spam-detector').click();
		await expect(banner).toHaveAttribute('data-tutorial-step', 'clean');
	});
});
