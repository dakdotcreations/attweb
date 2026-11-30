import { requireUser } from '#lib/server/guards.js';
import { listTopSpots } from '#lib/server/services/top-spots.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	requireUser();
	return { spots: await listTopSpots() };
};
