import type { Counts } from './activity.ts';

/** One AI coding session: when it started and how many prompts were typed in it */
export interface Session {
	start: string;
	prompts: number;
}

const parse = (line: string): Record<string, unknown> | null => {
	try {
		const value = JSON.parse(line);
		return typeof value === 'object' && value !== null ? value : null;
	} catch {
		return null;
	}
};

/**
 * Claude Code's prompt history (~/.claude/history.jsonl): one line per typed prompt, including
 * ones sent with an image or while Claude was still working, which the session logs don't always
 * show as typed. Slash commands don't count as prompts.
 */
export function claudeSessions(lines: string[]): Session[] {
	const sessions = new Map<string, { start: number; prompts: number }>();
	for (const entry of lines.map(parse)) {
		const text = typeof entry?.display === 'string' ? entry.display.trim() : '';
		const { sessionId, timestamp } = entry ?? {};
		if (typeof sessionId !== 'string' || typeof timestamp !== 'number') continue;
		if (text === '' || text.startsWith('/')) continue;
		const session = sessions.get(sessionId);
		if (session) {
			session.start = Math.min(session.start, timestamp);
			session.prompts++;
		} else sessions.set(sessionId, { start: timestamp, prompts: 1 });
	}
	return [...sessions.values()].map(({ start, prompts }) => ({
		start: new Date(start).toISOString(),
		prompts
	}));
}

/** A Codex session log (~/.codex/sessions/YYYY/MM/DD/*.jsonl): every typed prompt starts a task */
export function codexSession(lines: string[]): Session | null {
	let start: string | null = null;
	let prompts = 0;
	for (const entry of lines.map(parse)) {
		if (!entry) continue;
		if (typeof entry.timestamp === 'string') start ??= entry.timestamp;
		const payload = entry.payload as { type?: string } | undefined;
		if (entry.type === 'event_msg' && payload?.type === 'task_started') prompts++;
	}
	return start && prompts > 0 ? { start, prompts } : null;
}

/**
 * Sessions per local day. A session counts once it has `minPrompts` typed prompts, so a quick
 * question does not pass for a working session.
 */
export function perDay(
	sessions: Session[],
	{ minPrompts, timeZone }: { minPrompts: number; timeZone: string }
): Counts {
	const day = new Intl.DateTimeFormat('en-CA', { timeZone }); // en-CA formats as YYYY-MM-DD
	const result: Counts = {};
	for (const session of sessions) {
		if (session.prompts < minPrompts) continue;
		const date = day.format(new Date(session.start));
		result[date] = (result[date] ?? 0) + 1;
	}
	return result;
}
