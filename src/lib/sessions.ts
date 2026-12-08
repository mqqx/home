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

/** True for a message the person typed, not a tool result, a command's echo or a reminder */
function typedByPerson(content: unknown): boolean {
	if (typeof content === 'string') return content.trim() !== '' && !content.startsWith('<');
	if (!Array.isArray(content)) return false;
	return content.every((part) => part?.type === 'text') && content.length > 0;
}

/** A Claude Code session log (~/.claude/projects/<project>/<id>.jsonl) */
export function claudeSession(lines: string[]): Session | null {
	let start: string | null = null;
	let prompts = 0;
	for (const entry of lines.map(parse)) {
		if (entry?.type !== 'user' || entry.isSidechain || entry.isMeta) continue;
		const message = entry.message as { content?: unknown } | undefined;
		if (!typedByPerson(message?.content)) continue;
		start ??= String(entry.timestamp);
		prompts++;
	}
	return start ? { start, prompts } : null;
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
