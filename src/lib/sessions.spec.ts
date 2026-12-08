import { describe, expect, it } from 'vitest';
import { claudeSession, codexSession, perDay } from './sessions.ts';

const line = (value: object) => JSON.stringify(value);

describe('claudeSession', () => {
	it('shouldCountTypedPrompts_whenTheLogMixesInToolResultsAndCommands', () => {
		const lines = [
			line({ type: 'mode', mode: 'auto' }),
			line({
				type: 'user',
				timestamp: '2026-12-08T02:00:00Z',
				message: { content: 'build the page' }
			}),
			line({ type: 'assistant', timestamp: '2026-12-08T02:00:05Z', message: { content: [] } }),
			line({
				type: 'user',
				timestamp: '2026-12-08T02:00:09Z',
				message: { content: [{ type: 'tool_result', content: 'ok' }] }
			}),
			line({
				type: 'user',
				timestamp: '2026-12-08T02:01:00Z',
				isMeta: true,
				message: { content: 'Caveat: local command output' }
			}),
			line({
				type: 'user',
				timestamp: '2026-12-08T02:01:00Z',
				message: { content: '<command-name>/clear</command-name>' }
			}),
			line({
				type: 'user',
				timestamp: '2026-12-08T02:02:00Z',
				message: { content: [{ type: 'text', text: 'make it green' }] }
			}),
			'not json'
		];

		expect(claudeSession(lines)).toEqual({ start: '2026-12-08T02:00:00Z', prompts: 2 });
	});

	it('shouldIgnoreTheSession_whenItIsASubagentsSideChain', () => {
		const lines = [
			line({
				type: 'user',
				isSidechain: true,
				timestamp: '2026-12-08T02:00:00Z',
				message: { content: 'search the repo' }
			})
		];

		expect(claudeSession(lines)).toBeNull();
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
