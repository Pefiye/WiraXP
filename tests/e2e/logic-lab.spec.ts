import { expect, test } from '@playwright/test';

test.describe('LogicLab.exe Responsiveness and Features', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		await expect(page.getByTestId('lock-screen')).toBeVisible();
		await page.getByTestId('lock-user-tile').click();
		await expect(page.getByTestId('desktop-canvas')).toBeVisible();
	});

	test('launches LogicLab, verifies responsive archive grid and collapsible task pane', async ({
		page
	}) => {
		const icon = page.getByTestId('desktop-icon-logic-lab');
		await expect(icon).toBeVisible();
		await icon.dblclick();

		const appWindow = page.getByTestId('logic-lab-app');
		await expect(appWindow).toBeVisible();

		// Verify Archive view is loaded
		const archiveView = page.getByTestId('experiment-archive-view');
		await expect(archiveView).toBeVisible();

		// Check first experiment card
		const exp1OpenBtn = page.getByTestId('open-exp-1');
		await expect(exp1OpenBtn).toBeVisible();

		// Verify cards are reasonably wide (not cramped down to ~150px)
		const firstCard = archiveView.locator('.archive-cards-grid > div').first();
		await expect(firstCard).toBeVisible();
		const cardBox = await firstCard.boundingBox();
		expect(cardBox).not.toBeNull();
		if (cardBox) {
			expect(cardBox.width).toBeGreaterThanOrEqual(250);
		}

		// Test Task Pane toggle
		const toggleTaskBtn = archiveView.getByRole('button', { name: /Tasks/i });
		await expect(toggleTaskBtn).toBeVisible();
		await toggleTaskBtn.click();

		// Collapsed vertical bar should be visible
		const collapsedBar = archiveView.getByTitle('Buka Task Pane');
		await expect(collapsedBar).toBeVisible();

		// Expanding again
		await collapsedBar.click();
		await expect(archiveView.getByText('Lab Technician Profile')).toBeVisible();

		// Test launching experiment 1 into puzzle mode
		await exp1OpenBtn.click();

		// Verify breadboard canvas is mounted
		const canvas = page.getByTestId('breadboard-canvas');
		await expect(canvas).toBeVisible();

		// Verify collapse buttons exist for Toolbox and Mission Briefing
		const collapseToolboxBtn = page.getByRole('button', { name: 'Collapse Toolbox' });
		await expect(collapseToolboxBtn).toBeVisible();
		await collapseToolboxBtn.click();

		// Collapsed toolbox bar should be visible
		const collapsedToolbox = page.getByTitle('Expand Component Toolbox');
		await expect(collapsedToolbox).toBeVisible();
		await collapsedToolbox.click();
		await expect(page.getByText('Logic Gates Toolbox')).toBeVisible();

		// Test collapsing Mission Briefing
		const collapseMissionBtn = page.getByRole('button', { name: 'Collapse Mission Briefing' });
		await expect(collapseMissionBtn).toBeVisible();
		await collapseMissionBtn.click();

		const collapsedMission = page.getByTitle('Expand Mission Briefing');
		await expect(collapsedMission).toBeVisible();
		await collapsedMission.click();
		await expect(page.getByText('Mission Briefing & Objectives')).toBeVisible();

		// Test Logic Gates 101 Handbook modal
		await page.getByTitle('Buka Logic Gates 101 Handbook').click();
		const handbook = page.getByTestId('logic-handbook-modal');
		await expect(handbook).toBeVisible();
		await page.getByRole('button', { name: 'Close Handbook' }).click();
		await expect(handbook).toHaveCount(0);
	});
});
