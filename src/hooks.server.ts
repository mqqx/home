import { dev } from '$app/env';
import { pickLocale } from '#lib/i18n.ts';
import { startRefreshing } from '#lib/server/fetch.ts';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';

export const init: ServerInit = () => {
	if (!dev) startRefreshing();
};

export const handle: Handle = async ({ event, resolve }) => {
	if (event.url.pathname === '/healthz') return new Response('ok');

	const locale = pickLocale(
		event.cookies.get('locale'),
		event.request.headers.get('accept-language')
	);
	event.locals.locale = locale;

	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%home.lang%', locale)
	});
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	// The language comes from a cookie and the browser's languages, so a shared cache must not mix them
	response.headers.set('vary', 'cookie, accept-language');
	return response;
};
