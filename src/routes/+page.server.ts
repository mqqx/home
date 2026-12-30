import { calendar } from '#lib/activity.ts';
import { readActivity, readRaxi } from '#lib/server/store.ts';
import type { PageServerLoad } from './$types';

/** The day the grid ends on: the AI counts are by the laptop's local day, which runs ahead of UTC */
const today = () =>
	new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());

export const load: PageServerLoad = () => ({
	activity: calendar(today(), readActivity()),
	raxi: readRaxi()
});
