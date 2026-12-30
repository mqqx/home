import { describe, expect, it } from 'vitest';
import { mergeUpload, parseGithub, parseGitlab, parseUpload } from './sources.ts';

describe('parseGithub', () => {
	it('shouldReadEveryDayWithContributions_whenTheCalendarHasWeeks', () => {
		const answer = {
			data: {
				user: {
					contributionsCollection: {
						contributionCalendar: {
							weeks: [
								{
									contributionDays: [
										{ date: '2026-12-06', contributionCount: 0 },
										{ date: '2026-12-07', contributionCount: 12 }
									]
								},
								{ contributionDays: [{ date: '2026-12-08', contributionCount: 3 }] }
							]
						}
					}
				}
			}
		};

		expect(parseGithub(answer)).toEqual({ '2026-12-07': 12, '2026-12-08': 3 });
	});

	it('shouldFail_whenGithubAnswersWithErrors', () => {
		expect(() => parseGithub({ errors: [{ message: 'Bad credentials' }] })).toThrow(
			'Bad credentials'
		);
	});
});

describe('parseGitlab', () => {
	it('shouldKeepDatesAndCounts_whenTheCalendarIsAMap', () => {
		expect(parseGitlab({ '2026-12-07': 4, '2026-12-08': 1 })).toEqual({
			'2026-12-07': 4,
			'2026-12-08': 1
		});
	});

	it('shouldFail_whenTheAnswerIsNotACalendar', () => {
		expect(() => parseGitlab('<html>sign in</html>')).toThrow();
		expect(() => parseGitlab({ 'not-a-date': 1 })).toThrow();
	});
});

describe('parseUpload', () => {
	it('shouldAcceptPerDayCounts_whenBothToolsAreThere', () => {
		const body = { claude: { '2026-12-08': 6 }, codex: { '2026-12-07': 1 } };

		expect(parseUpload(body)).toEqual(body);
	});

	it('shouldAcceptRaxisNumbers_whenTheyAreSentAlong', () => {
		const body = { claude: {}, codex: {}, raxi: { releases: 650, commits: 2083, tests: 6840 } };

		expect(parseUpload(body)).toEqual(body);
	});

	it.each([
		{ name: 'no object', body: null },
		{ name: 'a missing tool', body: { claude: {} } },
		{ name: 'a bad date', body: { claude: { '08.12.2026': 1 }, codex: {} } },
		{ name: 'a negative count', body: { claude: { '2026-12-08': -1 }, codex: {} } },
		{ name: 'a fraction', body: { claude: { '2026-12-08': 1.5 }, codex: {} } },
		{ name: 'a missing Raxi number', body: { claude: {}, codex: {}, raxi: { releases: 650 } } },
		{
			name: 'an empty Raxi count',
			body: { claude: {}, codex: {}, raxi: { releases: 650, commits: 2083, tests: 0 } }
		}
	])('shouldRefuse_whenTheBodyHas$name', ({ body }) => {
		expect(() => parseUpload(body)).toThrow();
	});
});

describe('mergeUpload', () => {
	it('shouldKeepOlderDays_whenTheLaptopNoLongerHasTheirLogs', () => {
		const stored = { '2026-09-01': 4, '2026-10-01': 2, '2026-11-01': 5 };
		const upload = { '2026-10-15': 3, '2026-11-02': 1 };

		// Up to the upload's first day the stored counts stay; from there the upload is the truth
		expect(mergeUpload(stored, upload)).toEqual({
			'2026-09-01': 4,
			'2026-10-01': 2,
			'2026-10-15': 3,
			'2026-11-02': 1
		});
	});

	it('shouldKeepEverything_whenTheUploadIsEmpty', () => {
		expect(mergeUpload({ '2026-09-01': 4 }, {})).toEqual({ '2026-09-01': 4 });
	});
});
