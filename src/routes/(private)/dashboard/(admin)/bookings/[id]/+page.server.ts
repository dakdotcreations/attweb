import { bookingNotesSchema, bookingStatusUpdateSchema } from '#lib/schemas/bookings.js';
import { formFailure, isNotFound, zodFieldErrors } from '#lib/server/forms.js';
import { requireAdmin } from '#lib/server/guards.js';
import { changeBookingStatus, deleteBooking, getBooking, updateBookingNotes } from '#lib/server/services/bookings.js';
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	requireAdmin();
	const booking = await getBooking(params.id);
	if (!booking) error(404, 'Booking not found');
	return { booking };
};

function notFoundOrThrow(err: unknown): never {
	if (isNotFound(err)) error(404, 'Booking not found');
	throw err;
}

export const actions: Actions = {
	status: async ({ request, params }) => {
		requireAdmin();
		const form = await request.formData();
		const parsed = bookingStatusUpdateSchema.safeParse({
			status: form.get('status'),
			notify: form.get('notify') === 'on',
			note: form.get('note') ?? ''
		});
		if (!parsed.success) return formFailure(zodFieldErrors(parsed.error));
		try {
			const { status, notify, note } = parsed.data;
			const result = await changeBookingStatus(params.id, status, { notify, note });
			return { statusUpdated: true, ...result };
		} catch (err) {
			notFoundOrThrow(err);
		}
	},

	notes: async ({ request, params }) => {
		requireAdmin();
		const parsed = bookingNotesSchema.safeParse({ staffNotes: (await request.formData()).get('staffNotes') ?? '' });
		if (!parsed.success) return formFailure(zodFieldErrors(parsed.error));
		try {
			await updateBookingNotes(params.id, parsed.data.staffNotes);
		} catch (err) {
			notFoundOrThrow(err);
		}
		return { notesSaved: true };
	},

	delete: async ({ params }) => {
		requireAdmin();
		try {
			await deleteBooking(params.id);
		} catch (err) {
			if (!isNotFound(err)) throw err;
		}
		redirect(303, '/dashboard/bookings');
	}
};
