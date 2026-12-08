import { describe, expect, it } from 'vitest';
import { claudeSessions, codexSession, perDay } from './sessions.ts';

const line = (value: object) => JSON.stringify(value);

describe('claudeSessions', () => {
	it('shouldGroupTypedPromptsBySession_whenTheHistoryMixesInCommands', () => {
		const prompt = (sessionId: string, timestamp: string, display: string) =>
			line({ display, pastedContents: {}, timestamp: Date.parse(timestamp), sessionId });
		const lines = [
			prompt('11111111-1111-4111-8111-111111111111', '2026-12-08T02:00:00Z', 'build the page'),
			prompt('22222222-2222-4222-8222-222222222222', '2026-12-08T01:00:00Z', 'fix the test'),
			prompt('11111111-1111-4111-8111-111111111111', '2026-12-08T02:05:00Z', '/clear'),
			prompt('11111111-1111-4111-8111-111111111111', '2026-12-08T02:09:00Z', '[Image #1] green?'),
			prompt('11111111-1111-4111-8111-111111111111', '2026-12-08T02:10:00Z', '   '),
			line({ display: 'from before sessions had ids', timestamp: 1 }),
			'not json',
			''
		];

		expect(claudeSessions(lines)).toEqual([
			{ start: '2026-12-08T02:00:00.000Z', prompts: 2 },
			{ start: '2026-12-08T01:00:00.000Z', prompts: 1 }
		]);
	});
});

describe('codexSession', () => {
	it('shouldCountStartedTurns_whenTheLogHasThem', () => {
		const lines = [
			line({ type: 'session_meta', timestamp: '2026-12-07T23:30:00Z', payload: {} }),
			line({
				type: 'event_msg',
				timestamp: '2026-12-07T23:30:01Z',
				payload: { type: 'task_started' }
			}),
			line({
				type: 'event_msg',
				timestamp: '2026-12-07T23:31:00Z',
				payload: { type: 'token_count' }
			}),
			line({
				type: 'event_msg',
				timestamp: '2026-12-07T23:40:00Z',
				payload: { type: 'task_started' }
			})
		];

		expect(codexSession(lines)).toEqual({ start: '2026-12-07T23:30:00Z', prompts: 2 });
	});
});

describe('perDay', () => {
	it('shouldCountSessionsWithEnoughPrompts_onTheLocalDayTheyStarted', () => {
		const sessions = [
			{ start: '2026-12-07T23:30:00Z', prompts: 5 }, // 06:30 on the 8th in Bangkok
			{ start: '2026-12-08T02:00:00Z', prompts: 3 },
			{ start: '2026-12-08T03:00:00Z', prompts: 2 }, // a quick question: not a working session
			{ start: '2026-12-06T10:00:00Z', prompts: 40 }
		];

		expect(perDay(sessions, { minPrompts: 3, timeZone: 'Asia/Bangkok' })).toEqual({
			'2026-12-08': 2,
			'2026-12-06': 1
		});
	});
});
