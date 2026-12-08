import { describe, expect, it } from 'vitest';
import { calendar, type Sources } from './activity.ts';

const addDays = (iso: string, n: number) =>
	new Date(Date.parse(iso) + n * 86_400_000).toISOString().slice(0, 10);

const none: Sources = { github: {}, gitlab: {}, claude: {}, codex: {} };

describe('calendar', () => {
	it('shouldEndOnTodaysWeek_whenTodayIsMidWeek', () => {
		// 2026-12-08 is a Tuesday
		const { weeks } = calendar('2026-12-08', none);

		expect(weeks).toHaveLength(53);
		const last = weeks[52];
		expect(last[0]?.date).toBe('2026-12-07'); // Monday
		expect(last[1]?.date).toBe('2026-12-08');
		expect(last.slice(2)).toEqual([null, null, null, null, null]); // the rest of the week is ahead
		expect(weeks[0][0]?.date).toBe('2025-12-08');
	});

	it('shouldAddAllFourSources_whenTheyShareADay', () => {
		const { weeks } = calendar('2026-12-08', {
			github: { '2026-12-08': 3 },
			gitlab: { '2026-12-08': 2 },
			claude: { '2026-12-08': 4 },
			codex: { '2026-12-08': 1 }
		});

		expect(weeks[52][1]).toMatchObject({ github: 3, gitlab: 2, claude: 4, codex: 1, total: 10 });
	});

	it('shouldCountOnlyDaysInTheGrid_whenTotalling', () => {
		const { totals } = calendar('2026-12-08', {
			github: { '2026-12-08': 5, '2025-12-07': 100, '2026-12-09': 100 },
			gitlab: { '2026-06-01': 2 },
			claude: { '2026-01-01': 3 },
			codex: { '2026-01-02': 1 }
		});

		expect(totals).toEqual({ contributions: 7, sessions: 4 });
	});

	it.each([
		{ date: '2026-11-30', total: 0, level: 0 },
		{ date: '2026-10-01', total: 1, level: 1 },
		{ date: '2026-08-01', total: 2, level: 2 },
		{ date: '2026-06-01', total: 3, level: 3 },
		{ date: '2026-04-01', total: 4, level: 4 }
	])('shouldBeLevel$level_whenADayHas$total', ({ date, total, level }) => {
		// 25 active days each of 1, 2, 3 and 4: the quartile cuts fall at 1, 2 and 3
		const github: Record<string, number> = {};
		const starts = ['2026-10-01', '2026-08-01', '2026-06-01', '2026-04-01'];
		starts.forEach((start, i) => {
			for (let d = 0; d < 25; d++) github[addDays(start, d)] = i + 1;
		});
		const { weeks } = calendar('2026-12-08', { ...none, github });

		const day = weeks.flat().find((cell) => cell?.date === date);
		expect(day).toMatchObject({ total, level });
	});

	it('shouldStayAtTheLowestLevel_whenEveryActiveDayIsTheSame', () => {
		const { weeks } = calendar('2026-12-08', {
			...none,
			github: { '2026-12-07': 5, '2026-12-08': 5 }
		});

		expect(weeks[52][0]?.level).toBe(1);
		expect(weeks[52][1]?.level).toBe(1);
	});

	it('shouldLabelAMonth_whenAWeekStartsInIt', () => {
		const { months } = calendar('2026-12-08', none);

		// Week 0 starts 2025-12-08; January's first Monday is 2026-01-05, week 4; December 2026's is
		// 2026-12-07, the last week
		expect(months).toHaveLength(13);
		expect(months[0]).toEqual({ week: 0, month: 11 });
		expect(months[1]).toEqual({ week: 4, month: 0 });
		expect(months.at(-1)).toEqual({ week: 52, month: 11 });
	});

	it('shouldSkipTheFirstLabel_whenTheNextMonthStartsTooCloseToFit', () => {
		// Week 0 starts 2025-12-29, January begins in week 1: "Dec" would run into "Jan"
		const { months } = calendar('2026-12-29', none);

		expect(months[0]).toEqual({ week: 1, month: 0 });
	});
});
