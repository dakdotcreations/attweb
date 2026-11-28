import { BOOKING_STATUSES } from '#lib/bookings.js';
import { z } from 'zod';
import { nullableText, optionalText, requiredText } from './common.js';

const blankToNull = (v: unknown) => (v === '' || v == null ? null : v);

/**
 * Public booking form on a scheduled trip (regular form fields, works without JS).
 * Email is required: it's how the team sends confirmations and trip updates.
 * `website` (honeypot) and `startedAt` (time trap) are checked in the action.
 */
export const publicBookingSchema = z.object({
	name: requiredText(120, 'Name'),
	email: z.string().trim().toLowerCase().min(1, 'Email is required for booking updates').pipe(z.email('Enter a valid email')),
	phone: nullableText(40, 'Phone'),
	country: nullableText(80, 'Country'),
	travellers: z.preprocess(
		(v) => (v === '' || v == null ? undefined : Number(v)),
		z.number('Enter the number of travellers').int('Use a whole number').min(1, 'At least 1').max(100, 'For groups over 100, contact us directly')
	),
	priceId: z.preprocess(blankToNull, z.string().max(40).nullable()),
	message: optionalText(5000, 'Message'),
	sourceUrl: z.preprocess(blankToNull, z.string().max(500).nullable())
});

export type PublicBookingData = z.output<typeof publicBookingSchema>;

/** Dashboard: change a booking's status, optionally emailing the customer. */
export const bookingStatusUpdateSchema = z.object({
	status: z.enum(BOOKING_STATUSES),
	notify: z.boolean(),
	/** Optional note included in the customer email */
	note: optionalText(2000, 'Note')
});

export const bookingNotesSchema = z.object({
	staffNotes: optionalText(5000, 'Notes')
});
