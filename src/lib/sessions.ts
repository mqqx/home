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

interface Prompt {
	sessionId: string;
	timestamp: number;
}

const isCommand = (text: string) => /^(\/|<command-)/.test(text);

/** A line of the prompt history (~/.claude/history.jsonl) */
function historyPrompt({ display, sessionId, timestamp }: Record<string, unknown>): Prompt | null {
	if (typeof sessionId !== 'string' || typeof timestamp !== 'number') return null;
	const text = typeof display === 'string' ? display.trim() : '';
	return text === '' || isCommand(text) ? null : { sessionId, timestamp };
}

/** A line of a session log; prompts typed in the terminal are left to the history */
function desktopPrompt(entry: Record<string, unknown>): Prompt | null {
	const { type, entrypoint, sessionId, timestamp } = entry;
	const origin = entry.origin as { kind?: string } | undefined;
	if (type !== 'user' || entrypoint !== 'claude-desktop' || origin?.kind !== 'human') return null;
	if (typeof sessionId !== 'string' || typeof timestamp !== 'string') return null;
	const content = (entry.message as { content?: unknown } | undefined)?.content;
	if (typeof content === 'string' && isCommand(content.trim())) return null;
	return { sessionId, timestamp: Date.parse(timestamp) };
}

/**
 * Claude Code's prompt history (~/.claude/history.jsonl) and session logs
 * (~/.claude/projects/<project>/*.jsonl), in one list. The history has every prompt typed in the
 * terminal, but the desktop app does not write to it, so those prompts come from the logs. Slash
 * commands don't count as prompts.
 */
export function claudeSessions(lines: string[]): Session[] {
	const sessions = new Map<string, { start: number; prompts: number }>();
	for (const entry of lines.map(parse)) {
		const prompt = entry && (historyPrompt(entry) ?? desktopPrompt(entry));
		if (!prompt) continue;
		const session = sessions.get(prompt.sessionId);
		if (session) {
			session.start = Math.min(session.start, prompt.timestamp);
			session.prompts++;
		} else sessions.set(prompt.sessionId, { start: prompt.timestamp, prompts: 1 });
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
