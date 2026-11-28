import { submitBooking } from '#lib/server/services/bookings.js';
import { getPublicPackage, listRelatedPackages } from '#lib/server/services/packages.js';
import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const pkg = await getPublicPackage(params.slug);
	if (!pkg) error(404, 'This journey could not be found.');
	const related = await listRelatedPackages(
		pkg.id,
		pkg.services.map((s) => s.id),
		3
	);
	// bookingBar: a fixed mobile bar; the WhatsApp button moves up to make room.
	return { pkg, related, overHero: true, bookingBar: true };
};

export const actions: Actions = {
	// Scheduled trips only: regular packages use the inquiry form, which posts to /contact.
	book: async ({ request, params, locals }) => {
		const result = await submitBooking(params.slug, await request.formData(), { currency: locals.currency });
		if (!result.ok) {
			return fail(result.status, { errors: result.errors, message: result.message, values: result.values });
		}
		return { booked: true, reference: result.reference };
	}
};
