import { listPublishedPackages } from '#lib/server/services/packages.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, parent }) => {
	const { services } = await parent();
	// Ignore unknown/unpublished service filters instead of showing an empty list.
	const requested = url.searchParams.get('service');
	const serviceSlug = services.some((s) => s.slug === requested) ? requested! : undefined;
	const [trips, events, packages] = await Promise.all([
		listPublishedPackages({ schedule: 'trips', kind: 'TOUR', serviceSlug }),
		listPublishedPackages({ kind: 'EVENT', serviceSlug }),
		listPublishedPackages({ schedule: 'regular', kind: 'TOUR', serviceSlug })
	]);
	return {
		trips,
		events,
		packages,
		activeService: serviceSlug ?? ''
	};
};
