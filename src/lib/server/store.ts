import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR } from '$app/env/private';
import type { Counts, RepoNumbers, Sources } from '#lib/activity.ts';

/** What is kept between starts: the last good answer of each source */
type Stored = { [K in keyof Sources]?: Counts } & {
	raxi?: RepoNumbers;
	updated?: Record<string, string>;
};

const file = () => join(DATA_DIR, 'activity.json');

export function readActivity(): Sources {
	const stored = readStored();
	return {
		github: stored.github ?? {},
		gitlab: stored.gitlab ?? {},
		claude: stored.claude ?? {},
		codex: stored.codex ?? {}
	};
}

/** Unknown until the laptop's first upload */
export const readRaxi = (): RepoNumbers | undefined => readStored().raxi;

function readStored(): Stored {
	try {
		return JSON.parse(readFileSync(file(), 'utf8'));
	} catch {
		return {};
	}
}

/** Replaces the given sources, keeps the others; written whole and renamed, so never half a file */
export function saveActivity(changes: Partial<Sources> & { raxi?: RepoNumbers }) {
	const stored = readStored();
	const now = new Date().toISOString();
	const updated = { ...stored.updated };
	for (const key of Object.keys(changes)) updated[key] = now;
	mkdirSync(DATA_DIR, { recursive: true });
	const temporary = `${file()}.tmp`;
	writeFileSync(temporary, JSON.stringify({ ...stored, ...changes, updated }));
	renameSync(temporary, file());
}
