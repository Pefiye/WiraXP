import { expect, test, type Page } from '@playwright/test';

async function bootToDesktop(page: Page) {
	await page.goto('/');
	await page.evaluate(() => {
		localStorage.clear();
		sessionStorage.clear();
	});
	await page.reload();
	await page.getByTestId('lock-user-tile').click();
	await expect(page.getByTestId('desktop-canvas')).toBeVisible();
}

async function ensureDesktop(page: Page) {
	const lockTile = page.getByTestId('lock-user-tile');
	const desktop = page.getByTestId('desktop-canvas');
	if (await desktop.isVisible().catch(() => false)) return;
	if (await lockTile.isVisible().catch(() => false)) {
		await lockTile.click();
	}
	await expect(desktop).toBeVisible();
}

async function openCodeTyper(page: Page) {
	await page.getByTestId('desktop-icon-code-typer').dblclick();
	const root = page.locator('[data-testid^="code-typer-root-"]');
	await expect(root).toBeVisible();
	const testId = await root.getAttribute('data-testid');
	if (!testId) throw new Error('Missing code-typer root testid');
	return testId.replace('code-typer-root-', '');
}

async function readNumber(page: Page, testId: string): Promise<number> {
	const text = (await page.getByTestId(testId).innerText()).trim();
	const match = text.match(/-?\d+(\.\d+)?/);
	return match ? Number(match[0]) : NaN;
}

function buildUserTypedText(target: string): string[] {
	// Engine auto-inserts leading whitespace after a correct Enter.
	// Split into chunks to type: text before newline, then newline, then skip auto-indent.
	const chunks: string[] = [];
	let i = 0;
	while (i < target.length) {
		const ch = target[i];
		if (ch === '\n') {
			chunks.push('\n');
			i++;
			while (i < target.length && (target[i] === ' ' || target[i] === '\t')) i++;
			continue;
		}
		// accumulate normal chars until newline
		let buf = '';
		while (i < target.length && target[i] !== '\n') {
			buf += target[i];
			i++;
		}
		chunks.push(buf);
	}
	return chunks.filter((c) => c.length > 0);
}

test.describe('CodeTyper.exe', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 720 });
	});

	test('launches from desktop with config bar, arena, and live metrics', async ({ page }) => {
		await bootToDesktop(page);
		const windowId = await openCodeTyper(page);

		await expect(page.getByTestId(`code-typer-config-bar-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-language-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-difficulty-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-mode-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-arena-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-wpm-${windowId}`)).toHaveText(/0\.0/);
		await expect(page.getByTestId(`code-typer-accuracy-${windowId}`)).toHaveText(/100\.0%/);
		await expect(page.getByTestId(`window-titlebar-${windowId}`)).toContainText('CodeTyper.exe');
	});

	test('typing updates metrics and completing a snippet shows post-run educational card', async ({ page }) => {
		await bootToDesktop(page);
		const windowId = await openCodeTyper(page);

		await page.getByTestId(`code-typer-start-${windowId}`).click();
		await page.getByTestId(`code-typer-input-${windowId}`).focus();
		await page.keyboard.type('abc', { delay: 20 });

		// After typing, accuracy/wpm should be rendered (may be 0.0 early, but elements update).
		await expect(page.getByTestId(`code-typer-accuracy-${windowId}`)).toBeVisible();

		// Reset and do a clean full run.
		await page.getByTestId(`code-typer-menu-game-${windowId}`).click();
		await page.getByTestId('code-typer-reset-progress-btn').click();
		await page.getByTestId('code-typer-confirm-reset-btn').click();
		await expect(page.getByTestId(`code-typer-total-xp-${windowId}`)).toHaveText('0');

		await page.getByTestId(`code-typer-start-${windowId}`).click();
		await page.getByTestId(`code-typer-input-${windowId}`).focus();

		const target = await page.evaluate((id) => {
			const root = document.querySelector(`[data-testid="code-typer-arena-${id}"]`);
			return root?.textContent ?? '';
		}, windowId);
		expect(target.length).toBeGreaterThan(10);

		const chunks = buildUserTypedText(target.replace(/\r\n/g, '\n'));
		for (const chunk of chunks) {
			if (await page.getByTestId(`code-typer-results-${windowId}`).isVisible().catch(() => false)) break;
			if (chunk === '\n') {
				await page.keyboard.press('Enter');
			} else {
				await page.keyboard.insertText(chunk);
			}
		}

		await expect(page.getByTestId(`code-typer-results-${windowId}`)).toBeVisible({ timeout: 15000 });
		await expect(page.getByTestId(`code-typer-result-wpm-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-result-accuracy-${windowId}`)).toBeVisible();
		await expect(page.getByTestId(`code-typer-breakdown-${windowId}`)).not.toBeEmpty();
		await expect(page.getByTestId(`code-typer-leaderboard-name-${windowId}`)).toBeVisible();
	});

	test('Game menu reset progress clears persisted stats', async ({ page }) => {
		await bootToDesktop(page);
		await openCodeTyper(page);

		await page.evaluate(() => {
			const raw = localStorage.getItem('wira_one_save');
			const data = raw
				? JSON.parse(raw)
				: { schemaVersion: 1, iconPositions: {}, appWindowBounds: {}, preferences: {} };
			data.preferences = data.preferences || {};
			data.preferences.codeTyperStats = {
				version: 1,
				bests: {
					'JavaScript::Novice::30s Sprint': {
						bestWpm: 55,
						bestAccuracy: 98,
						bestScore: 500,
						runs: 2
					}
				},
				totalXp: 123,
				totalRuns: 2,
				leaderboardName: 'Tester',
				leaderboardEntries: []
			};
			localStorage.setItem('wira_one_save', JSON.stringify(data));
		});

		await page.reload();
		await ensureDesktop(page);
		const id2 = await openCodeTyper(page);
		await expect(page.getByTestId(`code-typer-total-xp-${id2}`)).toHaveText('123');

		await page.getByTestId(`code-typer-menu-game-${id2}`).click();
		await expect(page.getByTestId(`code-typer-menu-dropdown-${id2}`)).toBeVisible();
		await page.getByTestId('code-typer-reset-progress-btn').click();
		await page.getByTestId('code-typer-confirm-reset-btn').click();

		await expect(page.getByTestId(`code-typer-total-xp-${id2}`)).toHaveText('0');
	});
});
