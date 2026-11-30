import { countUpcomingTrips, listPublishedPackages } from '#lib/server/services/packages.js';
import { listPublishedServices } from '#lib/server/services/services.js';
import { listPublishedTestimonials } from '#lib/server/services/testimonials.js';
import { listPublishedTopSpots } from '#lib/server/services/top-spots.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [trips, tripCount, journeys, events, eventCount, topSpots, servicesWithCovers, testimonials] = await Promise.all([
		// Scheduled trips first (up to 6, "show all" beyond), then featured regular tours, then events.
		listPublishedPackages({ schedule: 'trips', kind: 'TOUR', take: 6 }),
		countUpcomingTrips('TOUR'),
		listPublishedPackages({ schedule: 'regular', kind: 'TOUR', take: 6 }),
		listPublishedPackages({ kind: 'EVENT', take: 6 }),
		countUpcomingTrips('EVENT'),
		listPublishedTopSpots(),
		listPublishedServices(),
		listPublishedTestimonials(3)
	]);
	return {
		trips,
		tripCount,
		journeys,
		events,
		eventCount,
		topSpots,
		servicesWithCovers,
		testimonials,
		// Full-bleed hero: the header starts transparent over it.
		overHero: true
	};
};
