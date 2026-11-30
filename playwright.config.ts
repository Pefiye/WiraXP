import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: !process.env.CI },
	testMatch: ['tests/e2e/**/*.spec.{ts,js}', '**/*.e2e.{ts,js}']
});
