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

	it('shouldCountPromptsTypedInTheDesktopApp_whenTheHistoryLacksThem', () => {
		const logged = (sessionId: string, timestamp: string, content: unknown, extra = {}) =>
			line({
				type: 'user',
				entrypoint: 'claude-desktop',
				origin: { kind: 'human' },
				sessionId,
				timestamp,
				message: { role: 'user', content },
				...extra
			});
		const desktop = '33333333-3333-4333-8333-333333333333';
		const moved = '44444444-4444-4444-8444-444444444444';
		const lines = [
			logged(desktop, '2026-12-27T02:00:00Z', 'build the page'),
			logged(desktop, '2026-12-27T02:01:00Z', [{ type: 'text', text: 'and this' }]),
			logged(desktop, '2026-12-27T02:02:00Z', [{ type: 'image', source: {} }]),
			logged(desktop, '2026-12-27T02:03:00Z', '<command-message>release</command-message>'),
			logged(desktop, '2026-12-27T02:04:00Z', [{ type: 'tool_result', content: 'ok' }], {
				origin: undefined
			}),
			logged(desktop, '2026-12-27T02:05:00Z', '<task-notification>', {
				origin: { kind: 'task-notification' }
			}),
			// begun in the terminal, whose prompts are in the history too, then continued in the app
			line({ display: 'start', timestamp: Date.parse('2026-12-27T03:00:00Z'), sessionId: moved }),
			logged(moved, '2026-12-27T03:00:00Z', 'start', { entrypoint: 'cli' }),
			logged(moved, '2026-12-27T03:10:00Z', 'go on')
		];

		expect(claudeSessions(lines)).toEqual([
			{ start: '2026-12-27T02:00:00.000Z', prompts: 3 },
			{ start: '2026-12-27T03:00:00.000Z', prompts: 2 }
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
