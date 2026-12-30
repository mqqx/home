import type { Counts, RepoNumbers } from '#lib/activity.ts';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A map of ISO dates to whole, non-negative counts, or an error saying what is wrong */
function counts(value: unknown, what: string): Counts {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		throw new Error(`${what}: not a map of dates to counts`);
	}
	const result: Counts = {};
	for (const [date, count] of Object.entries(value)) {
		if (!ISO_DATE.test(date)) throw new Error(`${what}: ${JSON.stringify(date)} is not a date`);
		if (!Number.isInteger(count) || (count as number) < 0) {
			throw new Error(`${what}: ${date} has no whole, non-negative count`);
		}
		result[date] = count as number;
	}
	return result;
}

interface GithubAnswer {
	errors?: { message: string }[];
	data?: {
		user?: {
			contributionsCollection?: {
				contributionCalendar?: {
					weeks?: { contributionDays?: { date: string; contributionCount: number }[] }[];
				};
			};
		};
	};
}

/** The days with contributions from GitHub's GraphQL contribution calendar */
export function parseGithub(answer: unknown): Counts {
	const { errors, data } = answer as GithubAnswer;
	if (errors?.length) throw new Error(`GitHub: ${errors.map((e) => e.message).join('; ')}`);
	const weeks = data?.user?.contributionsCollection?.contributionCalendar?.weeks;
	if (!weeks) throw new Error('GitHub: the answer has no contribution calendar');
	const days: Record<string, number> = {};
	for (const day of weeks.flatMap((week) => week.contributionDays ?? [])) {
		if (day.contributionCount > 0) days[day.date] = day.contributionCount;
	}
	return counts(days, 'GitHub');
}

/** GitLab's public calendar.json is already a map of dates to counts */
export const parseGitlab = (answer: unknown): Counts => counts(answer, 'GitLab');

function repoNumbers(value: unknown, what: string): RepoNumbers {
	const numbers = (value ?? {}) as Record<string, unknown>;
	const at = (key: keyof RepoNumbers) => {
		const number = numbers[key];
		if (!Number.isInteger(number) || (number as number) <= 0) {
			throw new Error(`${what}: ${key} is not a whole, positive number`);
		}
		return number as number;
	};
	return { releases: at('releases'), commits: at('commits'), tests: at('tests') };
}

export interface Upload {
	claude: Counts;
	codex: Counts;
	raxi?: RepoNumbers;
}

/** What the laptop sends (scripts/ai-activity.ts): AI sessions per day, and Raxi's numbers */
export function parseUpload(body: unknown): Upload {
	if (typeof body !== 'object' || body === null) throw new Error('upload: not an object');
	const { claude, codex, raxi } = body as Record<string, unknown>;
	return {
		claude: counts(claude, 'claude'),
		codex: counts(codex, 'codex'),
		...(raxi !== undefined && { raxi: repoNumbers(raxi, 'raxi') })
	};
}

/**
 * Claude Code deletes old session logs, so the laptop only knows the last weeks. Days before the
 * upload's first day keep what was stored; from that day on the upload replaces everything.
 */
export function mergeUpload(stored: Counts, upload: Counts): Counts {
	const first = Object.keys(upload).sort()[0];
	if (!first) return { ...stored };
	const older = Object.entries(stored).filter(([date]) => date < first);
	return { ...Object.fromEntries(older), ...upload };
}
