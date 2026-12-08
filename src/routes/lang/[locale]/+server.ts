import { isLocale } from '#lib/i18n.ts';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const YEAR_AND_A_BIT = 60 * 60 * 24 * 400;

/** The language switch: remembers the choice and goes back to the page it came from */
export const GET: RequestHandler = ({ params, cookies, url }) => {
	if (isLocale(params.locale)) {
		cookies.set('locale', params.locale, {
			path: '/',
			maxAge: YEAR_AND_A_BIT,
			httpOnly: true,
			sameSite: 'lax'
		});
	}
	const back = url.searchParams.get('back') ?? '/';
	// Only a path on this site, so the switch can't send anyone elsewhere
	redirect(303, back.startsWith('/') && !back.startsWith('//') ? back : '/');
};
