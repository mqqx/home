import { LEGAL_ADDRESS, LEGAL_REGISTRATION } from '$app/env/private';

/** The company's registration and postal address, from the host's env file (never the repo) */
export const company = () => ({
	registration: LEGAL_REGISTRATION ?? null,
	address: LEGAL_ADDRESS?.split('|').map((line) => line.trim()) ?? []
});
