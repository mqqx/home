import { execFileSync } from 'node:child_process';
import type { RepoNumbers } from '../src/lib/activity.ts';

const BRANCH = 'origin/main';

/** A test per line: JUnit's annotations, and `it(` or `test(` in the unit and browser tests */
const TESTS = [
	{
		pattern: '^[[:space:]]*@(Test|ParameterizedTest|RepeatedTest|TestFactory)([^[:alnum:]_]|$)',
		files: ['src/test/*.java']
	},
	{
		pattern: '^[[:space:]]*(it|test)(\\.each[^(]*)?\\(',
		files: ['frontend/src/*.spec.ts', 'frontend/e2e/*.e2e.ts']
	}
];

/** Releases, commits and tests of a repo, from its pushed main branch: unfinished work doesn't count */
export function repoNumbers(repo: string): RepoNumbers {
	const git = (...args: string[]) =>
		execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
	const lines = (output: string) => output.split('\n').filter((line) => line !== '').length;

	return {
		releases: lines(git('tag', '--list', 'v*', '--merged', BRANCH)),
		commits: Number(git('rev-list', '--count', BRANCH)),
		tests: TESTS.reduce(
			(sum, { pattern, files }) => sum + lines(git('grep', '-hE', pattern, BRANCH, '--', ...files)),
			0
		)
	};
}
