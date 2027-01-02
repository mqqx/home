import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR } from '$app/env/private';
import { json } from '@sveltejs/kit';

export function POST() {
	const file = join(DATA_DIR, 'visits.json');
	mkdirSync(DATA_DIR, { recursive: true });
	// The single Node process serializes increments. Rename keeps a partial write off disk at the final path.
	const count = existsSync(file) ? Number(readFileSync(file, 'utf8')) : 0;
	if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid visit count');
	writeFileSync(file + '.tmp', String(count + 1));
	renameSync(file + '.tmp', file);
	return json(count + 1);
}
