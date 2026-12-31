/**
 * Counts this laptop's Claude Code and Codex working sessions per day, and the releases, commits and
 * tests of the Raxi repo next to this one, and sends them to the page. Only the counts leave the
 * machine: no prompts, projects or times of day.
 *
 *   npm run ai-activity -- --dry-run          print the counts, send nothing
 *   npm run ai-activity                       send to https://hmmr.dev
 *   HOME_URL=http://localhost:5173 npm run ai-activity
 *
 * The upload token is read from the macOS keychain (service "hmmr-home-ai-upload"), never from
 * the command line; store it once with
 *   security add-generic-password -a "$USER" -s hmmr-home-ai-upload -w
 * which asks for it without echoing it.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { repoNumbers } from './repo.ts';
import { claudeSessions, codexSession, perDay, type Session } from '../src/lib/sessions.ts';

const MIN_PROMPTS = 3;
const SINCE = Date.now() - 380 * 86_400_000;
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Every .jsonl below `dir` changed within the window; `depth` 0 means only `dir` itself */
function logs(dir: string, depth: number): string[] {
	let entries;
	try {
		entries = readdirSync(dir, { withFileTypes: true });
	} catch {
		return [];
	}
	return entries.flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return depth > 0 ? logs(path, depth - 1) : [];
		return entry.name.endsWith('.jsonl') && statSync(path).mtimeMs >= SINCE ? [path] : [];
	});
}

const read = (path: string) => readFileSync(path, 'utf8').split('\n');
const sessions = (paths: string[], parse: (lines: string[]) => Session | null) =>
	paths.map((path) => parse(read(path))).filter((session) => session !== null);

// Claude: the prompt history, which outlives the session logs (Claude Code deletes those after
// cleanupPeriodDays) and goes back to the first session, plus the logs for the desktop app, which
// does not write to the history. The logs are gigabytes, so only the app's own lines are kept.
const desktopLines = logs(join(homedir(), '.claude/projects'), 1).flatMap((path) =>
	read(path).filter((line) => line.includes('"claude-desktop"') && line.includes('"human"'))
);
const claude = perDay(
	claudeSessions([...read(join(homedir(), '.claude/history.jsonl')), ...desktopLines]),
	{ minPrompts: MIN_PROMPTS, timeZone }
);
// Codex: sessions/YYYY/MM/DD/*.jsonl
const codex = perDay(sessions(logs(join(homedir(), '.codex/sessions'), 3), codexSession), {
	minPrompts: MIN_PROMPTS,
	timeZone
});

const raxi = repoNumbers(join(import.meta.dirname, '../../raxi'));

const total = (counts: Record<string, number>) => Object.values(counts).reduce((a, b) => a + b, 0);
console.log(
	`claude: ${total(claude)} sessions on ${Object.keys(claude).length} days, codex: ${total(codex)} on ${Object.keys(codex).length}`
);
console.log(`raxi: ${raxi.releases} releases, ${raxi.commits} commits, ${raxi.tests} tests`);

if (process.argv.includes('--dry-run')) process.exit(0);

// AI_UPLOAD_TOKEN only for a local test server; the real one comes from the keychain
const token =
	process.env.AI_UPLOAD_TOKEN ??
	execFileSync(
		'security',
		['find-generic-password', '-a', process.env.USER ?? '', '-s', 'hmmr-home-ai-upload', '-w'],
		{ encoding: 'utf8' }
	).trim();
const url = `${process.env.HOME_URL ?? 'https://hmmr.dev'}/api/activity`;
const answer = await fetch(url, {
	method: 'PUT',
	headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
	body: JSON.stringify({ claude, codex, raxi })
});
if (answer.status !== 204) {
	console.error(`upload to ${url} failed: ${answer.status} ${await answer.text()}`);
	process.exit(1);
}
console.log(`sent to ${url}`);
