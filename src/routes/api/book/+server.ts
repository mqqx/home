import { DATA_DIR } from '$app/env/private';
import { error, json } from '@sveltejs/kit';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import type { RequestHandler } from './$types';
import type { Book } from '#lib/book.ts';

const file = () => join(DATA_DIR, 'book.json');
function read(): Book {
	return existsSync(file())
		? JSON.parse(readFileSync(file(), 'utf8'))
		: {
				entries: [
					{
						name: 'ModemQueen_56k',
						message:
							'Great site! The fish finished loading just before Mum picked up the phone. 🐠',
						color: 1,
						url: '',
						at: Date.UTC(2001, 8, 8, 12)
					},
					{
						name: 'xX_Webmaster_Xx',
						message:
							'Coole HP!!! Schau auch mal bei mir vorbei. PS: Wie kriegt man die Sterne an die Maus?',
						color: 0,
						url: '',
						at: Date.UTC(2001, 6, 14, 12)
					},
					{
						name: 'Guest_0000001',
						message: 'FIRST!!! Greetings from the computer lab 💾',
						color: 2,
						url: '',
						at: Date.UTC(2001, 3, 2, 12)
					}
				],
				votes: [0, 0, 0, 0]
			};
}
const response = (book: Book) => json(book, { headers: { 'cache-control': 'no-store' } });
export const GET = () => response(read());
export const POST: RequestHandler = async ({ request, url }) => {
	const origin = request.headers.get('origin');
	if (origin && origin !== url.origin) error(403);
	if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') error(415);
	if (Number(request.headers.get('content-length')) > 4096) error(413);
	const body = await request.json().catch(() => null);
	if (!body || typeof body !== 'object') error(400);
	const book = read();
	if ('vote' in body) {
		if (!Number.isInteger(body.vote) || body.vote < 0 || body.vote >= 4) error(400);
		book.votes[body.vote]++;
	} else {
		const { name, message, color, url: site } = body;
		if (
			typeof name !== 'string' ||
			!name.trim() ||
			name.length > 28 ||
			typeof message !== 'string' ||
			!message.trim() ||
			message.length > 320 ||
			typeof site !== 'string' ||
			site.length > 180 ||
			!Number.isInteger(color) ||
			color < 0 ||
			color > 3
		)
			error(400);
		if (site) {
			if (!URL.canParse(site)) error(400);
			const destination = new URL(site);
			if (destination.protocol !== 'https:' || destination.username || destination.password)
				error(400);
		}
		const at = Date.now();
		if (book.entries[0] && at - book.entries[0].at < 5000) error(429);
		book.entries.unshift({ name: name.trim(), message: message.trim(), url: site, color, at });
		book.entries = book.entries.slice(0, 50);
	}
	mkdirSync(DATA_DIR, { recursive: true });
	writeFileSync(file() + '.tmp', JSON.stringify(book));
	renameSync(file() + '.tmp', file());
	return response(book);
};
