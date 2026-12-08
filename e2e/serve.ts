/**
 * Runs the production build the way the host does, for the Playwright suite, with a fresh data
 * directory and the GitHub and GitLab fetches off: the run needs no internet.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PORT, UPLOAD_TOKEN } from './env.ts';

const app = spawn('node', ['build'], {
	stdio: 'inherit',
	env: {
		...process.env,
		NODE_ENV: 'production',
		DATA_DIR: mkdtempSync(join(tmpdir(), 'home-e2e-')),
		PORT: String(PORT),
		ORIGIN: `http://localhost:${PORT}`,
		GITHUB_USER: '',
		GITLAB_USER: '',
		AI_UPLOAD_TOKEN: UPLOAD_TOKEN,
		LEGAL_REGISTRATION: 'Limited liability company, registered in Example State',
		LEGAL_ADDRESS: '1 Example Street | Example City'
	}
});
app.on('exit', (code) => process.exit(code ?? 1));
process.on('SIGTERM', () => app.kill());
