import { requireUser } from '#lib/server/guards.js';
import { recentPendingBookings } from '#lib/server/services/bookings.js';
import { recentNewInquiries } from '#lib/server/services/inquiries.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const user = requireUser();
	// Inquiries and bookings are ADMIN-only.
	if (user.role !== 'ADMIN') return { newInquiries: null, pendingBookings: null };
	const [newInquiries, pendingBookings] = await Promise.all([recentNewInquiries(5), recentPendingBookings(5)]);
	return { newInquiries, pendingBookings };
};
