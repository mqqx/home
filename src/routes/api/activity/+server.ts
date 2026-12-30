import { timingSafeEqual } from 'node:crypto';
import { AI_UPLOAD_TOKEN } from '$app/env/private';
import { mergeUpload, parseUpload } from '#lib/server/sources.ts';
import { readActivity, saveActivity } from '#lib/server/store.ts';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const MAX_BYTES = 256 * 1024;

const sameToken = (given: string, expected: string) => {
	const a = Buffer.from(given);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
};

/** What the laptop counted (scripts/ai-activity.ts), merged into what is stored */
export const PUT: RequestHandler = async ({ request }) => {
	const given = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
	if (!AI_UPLOAD_TOKEN || !sameToken(given, AI_UPLOAD_TOKEN)) error(401, 'unauthorized');

	const text = await request.text();
	if (text.length > MAX_BYTES) error(413, 'too large');
	let body: unknown;
	try {
		body = JSON.parse(text);
	} catch {
		error(400, 'not JSON');
	}
	let upload;
	try {
		upload = parseUpload(body);
	} catch (e) {
		error(400, (e as Error).message);
	}
	const stored = readActivity();
	saveActivity({
		claude: mergeUpload(stored.claude, upload.claude),
		codex: mergeUpload(stored.codex, upload.codex),
		...(upload.raxi && { raxi: upload.raxi })
	});
	return new Response(null, { status: 204 });
};
