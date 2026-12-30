import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { repoNumbers } from './repo.ts';

let repo: string;

const git = (...args: string[]) =>
	execFileSync('git', [
		...['-C', repo, '-c', 'user.name=Tom Tester', '-c', 'user.email=tom@example.com'],
		...['-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', '-c', 'core.hooksPath=/dev/null'],
		...args
	]);

function commit(files: Record<string, string>) {
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(repo, path)), { recursive: true });
		writeFileSync(join(repo, path), text);
	}
	git('add', '.');
	git('commit', '-qm', 'change');
}

beforeEach(() => {
	repo = mkdtempSync(join(tmpdir(), 'repo-numbers-'));
	git('init', '-q');
});
afterEach(() => rmSync(repo, { recursive: true }));

it('shouldCountReleasesCommitsAndTests_ofThePushedMainBranch', () => {
	commit({
		'src/test/java/app/FareTest.java':
			'  @Test\n  void a() {}\n  @ParameterizedTest\n  void b() {}\n  @TestConfiguration\n  // @Test\n',
		'src/main/java/app/Fare.java': '  @Test\n',
		'frontend/src/fare.spec.ts':
			"describe('x', () => {\n  it('a', () => {})\n  it.each([1])('b', () => {})\n  item('no')\n",
		'frontend/e2e/day.e2e.ts': "test('a', async () => {})\ntest.setTimeout(1)\n",
		'frontend/e2e/help.shots.ts': "test('a picture', async () => {})\n"
	});
	git('tag', 'v1.0.0');
	commit({ 'README.md': 'x' });
	git('tag', 'v1.1.0');
	git('tag', 'backup');
	git('update-ref', 'refs/remotes/origin/main', 'HEAD');
	commit({ 'frontend/src/unpushed.spec.ts': "it('a', () => {})\n" });

	expect(repoNumbers(repo)).toEqual({ releases: 2, commits: 2, tests: 5 });
});
