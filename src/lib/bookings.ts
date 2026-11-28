// Scheduled trips and bookings: labels and helpers shared by dashboard and public pages.
//
// A tour package with a `startDate` is a scheduled trip. Its page takes bookings (email required,
// so the team can send updates) instead of inquiries, until `bookingsCloseAt` or departure.
// Both dates are date-only values at UTC midnight; "today" is the calendar day in Kampala.

export const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const bookingStatusMeta: Record<BookingStatus, { label: string; description: string; class: string }> = {
	PENDING: {
		label: 'Pending',
		description: 'Received, not yet confirmed',
		class: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
	},
	CONFIRMED: {
		label: 'Confirmed',
		description: 'Place confirmed with the customer',
		class: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'
	},
	CANCELLED: {
		label: 'Cancelled',
		description: 'Not travelling (cancelled, spam or duplicate)',
		class: 'bg-muted text-muted-foreground'
	}
};

/** "B-1001": keeps booking references distinct from inquiry numbers (#1001). */
export const formatBookingNumber = (n: number) => `B-${n}`;

export type TripState = 'OPEN' | 'CLOSED' | 'DEPARTED';

export const tripStateMeta: Record<TripState, { label: string; class: string }> = {
	OPEN: { label: 'Bookings open', class: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' },
	CLOSED: { label: 'Bookings closed', class: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' },
	DEPARTED: { label: 'Departed', class: 'bg-muted text-muted-foreground' }
};

const kampalaDay = new Intl.DateTimeFormat('en-CA', {
	timeZone: 'Africa/Kampala',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit'
});

/** Today's calendar date in Uganda as "YYYY-MM-DD". */
export function todayKampala(now = new Date()) {
	return kampalaDay.format(now);
}

/** Today in Uganda as a date-only value (UTC midnight), for comparing with `@db.Date` columns. */
export function todayDateOnly(now = new Date()) {
	return new Date(`${todayKampala(now)}T00:00:00Z`);
}

const day = (value: Date | string) => new Date(value).toISOString().slice(0, 10);

type Schedule = { startDate: Date | string | null; bookingsCloseAt?: Date | string | null };

/**
 * null for regular packages (inquiry form). Otherwise:
 * DEPARTED from the start date, CLOSED from the closing date, else OPEN.
 */
export function tripState(trip: Schedule, now = new Date()): TripState | null {
	if (!trip.startDate) return null;
	const today = todayKampala(now);
	if (today >= day(trip.startDate)) return 'DEPARTED';
	if (trip.bookingsCloseAt && today >= day(trip.bookingsCloseAt)) return 'CLOSED';
	return 'OPEN';
}

/** The last day bookings are taken: the day before the closing date, else the day before departure. */
export function lastBookingDay(trip: Schedule) {
	const end = trip.bookingsCloseAt ?? trip.startDate;
	if (!end) return null;
	const d = new Date(end);
	d.setUTCDate(d.getUTCDate() - 1);
	return d;
}

/** Return date for a trip: start + (days - 1). */
export function tripEndDate(startDate: Date | string, durationDays: number) {
	const d = new Date(startDate);
	d.setUTCDate(d.getUTCDate() + Math.max(0, durationDays - 1));
	return d;
}
