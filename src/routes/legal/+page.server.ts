import { company } from '#lib/server/company.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => company();
