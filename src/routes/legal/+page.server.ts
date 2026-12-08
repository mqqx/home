import { LEGAL_ADDRESS, LEGAL_REGISTRATION } from '$app/env/private';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	registration: LEGAL_REGISTRATION ?? null,
	address: LEGAL_ADDRESS?.split('|').map((line) => line.trim()) ?? []
});
