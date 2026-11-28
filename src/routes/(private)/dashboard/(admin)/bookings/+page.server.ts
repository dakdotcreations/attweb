import { BOOKING_STATUSES, type BookingStatus } from '#lib/bookings.js';
import { requireAdmin } from '#lib/server/guards.js';
import { listBookings, listTripEmails, listTripOptions, listTrips } from '#lib/server/services/bookings.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	requireAdmin();
	const p = url.searchParams;
	const status = BOOKING_STATUSES.includes(p.get('status') as BookingStatus) ? (p.get('status') as BookingStatus) : undefined;
	const packageId = p.get('trip')?.slice(0, 40) || undefined;
	const q = p.get('q')?.slice(0, 100) || undefined;
	const past = p.get('past') === '1';
	const page = Math.max(1, Number(p.get('page')) || 1);

	const [result, trips, tripOptions, emails] = await Promise.all([
		listBookings({ status, packageId, q, page }),
		listTrips({ past }),
		listTripOptions(),
		packageId ? listTripEmails(packageId) : []
	]);
	return {
		...result,
		trips,
		tripOptions,
		emails,
		past,
		filters: { status: status ?? '', trip: packageId ?? '', q: q ?? '' }
	};
};
