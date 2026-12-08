import { defineConfig, devices } from '@playwright/test';
import { PORT } from './e2e/env.ts';

/**
 * Browser tests against the production build (`npm run e2e` builds it first): the upload as the
 * laptop sends it, the language switch, and the Content-Security-Policy, which only a browser
 * enforces.
 */
export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.e2e.ts',
	// One data directory for the whole run, filled as the tests go
	fullyParallel: false,
	workers: 1,
	reporter: [['list']],
	use: {
		chromiumSandbox: true,
		baseURL: `http://localhost:${PORT}`,
		locale: 'en-US',
		trace: 'retain-on-failure'
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		command: 'node e2e/serve.ts',
		url: `http://localhost:${PORT}/healthz`,
		reuseExistingServer: false,
		stdout: 'pipe',
		stderr: 'pipe'
	}
});
