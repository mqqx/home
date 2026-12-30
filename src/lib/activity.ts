/** Per-day counts, keyed by ISO date (YYYY-MM-DD) */
export type Counts = Record<string, number>;

/** The four kinds of activity the grid adds up */
export interface Sources {
	github: Counts;
	gitlab: Counts;
	claude: Counts;
	codex: Counts;
}

/** How much work is in one project, over its whole life */
export interface RepoNumbers {
	releases: number;
	commits: number;
	tests: number;
}

export interface Day {
	date: string;
	github: number;
	gitlab: number;
	claude: number;
	codex: number;
	/** Contributions and AI sessions together, one each */
	total: number;
	/** 0 for a day without activity, else 1-4 by the quartile the day falls into */
	level: 0 | 1 | 2 | 3 | 4;
}

export interface Calendar {
	/** 53 weeks, oldest first, each Monday to Sunday; null for the days after today */
	weeks: (Day | null)[][];
	/** Where a month label goes: the first week that starts in that month (0 = January) */
	months: { week: number; month: number }[];
	totals: { contributions: number; sessions: number };
}

const WEEKS = 53;
const DAY_MS = 86_400_000;
/** A label needs about three weeks of room before the next one */
const LABEL_WEEKS = 3;

const addDays = (iso: string, n: number) =>
	new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** Monday = 0 … Sunday = 6 */
const weekday = (iso: string) => (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7;

/**
 * The year up to `today` as a grid of weeks, every source added up per day. An AI session counts
 * as much as a contribution: most commits come out of those sessions anyway, and the levels are
 * relative to the busy days, so a weighting would barely move a cell.
 */
export function calendar(today: string, sources: Sources): Calendar {
	const firstMonday = addDays(today, -weekday(today) - (WEEKS - 1) * 7);
	const at = (counts: Counts, date: string) => counts[date] ?? 0;

	const weeks: (Omit<Day, 'level'> | null)[][] = [];
	for (let w = 0; w < WEEKS; w++) {
		const week: (Omit<Day, 'level'> | null)[] = [];
		for (let d = 0; d < 7; d++) {
			const date = addDays(firstMonday, w * 7 + d);
			if (date > today) {
				week.push(null);
				continue;
			}
			const day = {
				date,
				github: at(sources.github, date),
				gitlab: at(sources.gitlab, date),
				claude: at(sources.claude, date),
				codex: at(sources.codex, date)
			};
			week.push({ ...day, total: day.github + day.gitlab + day.claude + day.codex });
		}
		weeks.push(week);
	}

	const days = weeks.flat().filter((day) => day !== null);
	const active = days
		.map((day) => day.total)
		.filter((total) => total > 0)
		.sort((a, b) => a - b);
	const cut = (p: number) => active[Math.floor(p * (active.length - 1))] ?? 0;
	const cuts = [cut(0.25), cut(0.5), cut(0.75)];
	const level = (total: number): Day['level'] => {
		if (total === 0) return 0;
		if (total <= cuts[0]) return 1;
		if (total <= cuts[1]) return 2;
		if (total <= cuts[2]) return 3;
		return 4;
	};

	const months: Calendar['months'] = [];
	for (let w = 0; w < WEEKS; w++) {
		const monday = addDays(firstMonday, w * 7);
		const month = Number(monday.slice(5, 7)) - 1;
		const previous = w === 0 ? -1 : Number(addDays(monday, -7).slice(5, 7)) - 1;
		if (month !== previous) months.push({ week: w, month });
	}
	if (months.length > 1 && months[1].week - months[0].week < LABEL_WEEKS) months.shift();

	return {
		weeks: weeks.map((week) =>
			week.map((day) => (day ? { ...day, level: level(day.total) } : null))
		),
		months,
		totals: {
			contributions: days.reduce((sum, day) => sum + day.github + day.gitlab, 0),
			sessions: days.reduce((sum, day) => sum + day.claude + day.codex, 0)
		}
	};
}
