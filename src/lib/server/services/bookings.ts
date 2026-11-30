// Bookings on scheduled trips (tour packages with a startDate).
// Public flow: spam checks → validation → trip still open? → save → notify team → receipt to customer.
import { BETTER_AUTH_URL } from '$app/env/private';
import { formatBookingNumber, todayDateOnly, tripState, type BookingStatus } from '#lib/bookings.js';
import { priceTierMeta } from '#lib/packages.js';
import { formatDateOnly, type Currency } from '#lib/format.js';
import { whatsappLink } from '#lib/inquiries.js';
import { publicBookingSchema } from '#lib/schemas/bookings.js';
import { db } from '../db.js';
import { sendBookingNotification, sendBookingReceived, sendBookingStatusUpdate } from '../email.js';
import { zodFieldErrors, type FieldErrors } from '../forms.js';
import type { Prisma } from '../generated/prisma/client.js';
import { getSettings } from './settings.js';

/** Bots submit instantly; people take longer than this to fill the form. */
const MIN_FILL_MS = 3000;
/** Max bookings per email in the window below. */
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const PAGE_SIZE = 50;

export type BookingSubmitResult =
	| { ok: true; reference: string | null }
	| { ok: false; status: number; errors: FieldErrors; message: string; values: Record<string, string> };

const SKIP_ECHO = new Set(['website', 'startedAt']);

function echo(form: FormData) {
	const values: Record<string, string> = {};
	for (const [key, value] of form) {
		if (!SKIP_ECHO.has(key)) values[key] = String(value).slice(0, 5000);
	}
	return values;
}

/** Saves a booking for the published scheduled trip `slug`, if it's still taking bookings. */
export async function submitBooking(slug: string, form: FormData, ctx: { currency: Currency }): Promise<BookingSubmitResult> {
	// Spam traps answered with a fake success, so bots don't learn to adapt.
	const startedAt = Number(form.get('startedAt'));
	if (String(form.get('website') ?? '') !== '' || (startedAt && Date.now() - startedAt < MIN_FILL_MS)) {
		return { ok: true, reference: null };
	}
	const invalid = (status: number, errors: FieldErrors, message: string): BookingSubmitResult => ({
		ok: false,
		status,
		errors,
		message,
		values: echo(form)
	});

	const trip = await db.tourPackage.findFirst({
		where: { slug, status: 'PUBLISHED', startDate: { not: null } },
		select: {
			id: true,
			title: true,
			startDate: true,
			bookingsCloseAt: true,
			prices: { select: { id: true, label: true, tier: true } }
		}
	});
	if (!trip?.startDate) return invalid(404, {}, 'This trip is no longer available.');
	if (tripState(trip) !== 'OPEN') {
		return invalid(409, {}, 'Bookings for this trip have closed. Message us on WhatsApp and we will see what we can do.');
	}

	const parsed = publicBookingSchema.safeParse({
		name: form.get('name') ?? '',
		email: form.get('email') ?? '',
		phone: form.get('phone') ?? '',
		country: form.get('country') ?? '',
		travellers: form.get('travellers'),
		priceId: form.get('priceId'),
		message: form.get('message') ?? '',
		sourceUrl: form.get('sourceUrl')
	});
	if (!parsed.success) return invalid(400, zodFieldErrors(parsed.error), 'Please check the highlighted fields.');
	const data = parsed.data;

	const recent = await db.booking.count({
		where: { email: data.email, createdAt: { gte: new Date(Date.now() - RATE_WINDOW_MS) } }
	});
	if (recent >= RATE_LIMIT) {
		return invalid(429, {}, "We've already received your recent bookings. Our team will be in touch shortly, or reach us on WhatsApp.");
	}

	// A price option is a preference: ignore one that doesn't belong to this trip.
	const chosen = trip.prices.find((p) => p.id === data.priceId);
	const priceOption = chosen ? (chosen.tier ? `${priceTierMeta[chosen.tier].label} · ${chosen.label}` : chosen.label) : null;
	const booking = await db.booking.create({
		data: {
			packageId: trip.id,
			tripTitle: trip.title,
			tripDate: trip.startDate,
			name: data.name,
			email: data.email,
			phone: data.phone,
			country: data.country,
			travellers: data.travellers,
			priceOption,
			message: data.message,
			currency: ctx.currency,
			sourceUrl: data.sourceUrl
		},
		select: { id: true, number: true }
	});
	const reference = formatBookingNumber(booking.number);
	const tripDate = formatDateOnly(trip.startDate);

	// Emails must not fail the booking: it's already saved and visible in the dashboard.
	const settings = await getSettings();
	const notifyTo = settings.inquiryEmail ?? settings.email;
	await Promise.allSettled([
		notifyTo
			? sendBookingNotification(
					notifyTo,
					{ ...data, reference, tripTitle: trip.title, tripDate, priceOption },
					`${BETTER_AUTH_URL}/dashboard/bookings/${booking.id}`
				)
			: Promise.resolve(),
		sendBookingReceived(data.email, {
			name: data.name,
			reference,
			tripTitle: trip.title,
			tripDate,
			travellers: data.travellers,
			companyName: settings.companyName,
			whatsappUrl: whatsappLink(settings.whatsappNumber, `Hi Altura, about my booking ${reference}`)
		})
	]).then((results) => {
		for (const r of results) if (r.status === 'rejected') console.error('Booking email failed', r.reason);
	});

	return { ok: true, reference };
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

type Totals = { bookings: number; travellers: number };
const emptyTotals = (): Record<BookingStatus, Totals> => ({
	PENDING: { bookings: 0, travellers: 0 },
	CONFIRMED: { bookings: 0, travellers: 0 },
	CANCELLED: { bookings: 0, travellers: 0 }
});

/** Booking and traveller counts per status for each package id. */
async function totalsByPackage(packageIds: string[]) {
	const rows = packageIds.length
		? await db.booking.groupBy({
				by: ['packageId', 'status'],
				where: { packageId: { in: packageIds } },
				_count: { _all: true },
				_sum: { travellers: true }
			})
		: [];
	const map = new Map<string, Record<BookingStatus, Totals>>();
	for (const row of rows) {
		if (!row.packageId) continue;
		const totals = map.get(row.packageId) ?? emptyTotals();
		totals[row.status] = { bookings: row._count._all, travellers: row._sum.travellers ?? 0 };
		map.set(row.packageId, totals);
	}
	return (id: string) => map.get(id) ?? emptyTotals();
}

/** Scheduled trips (any publish status) with booking totals. Upcoming by default, soonest first. */
export async function listTrips(params: { past?: boolean } = {}) {
	const today = todayDateOnly();
	const trips = await db.tourPackage.findMany({
		where: { startDate: params.past ? { lt: today } : { gte: today } },
		orderBy: { startDate: params.past ? 'desc' : 'asc' },
		take: params.past ? 30 : undefined,
		select: {
			id: true,
			title: true,
			status: true,
			startDate: true,
			bookingsCloseAt: true,
			durationDays: true,
			coverImage: { select: { thumbUrl: true } }
		}
	});
	const totals = await totalsByPackage(trips.map((t) => t.id));
	return trips.map((t) => ({ ...t, startDate: t.startDate!, totals: totals(t.id) }));
}

/** Every scheduled trip, for the filter select (latest departures first). */
export function listTripOptions() {
	return db.tourPackage.findMany({
		where: { startDate: { not: null } },
		orderBy: { startDate: 'desc' },
		select: { id: true, title: true, startDate: true }
	});
}

export async function listBookings(filters: { status?: BookingStatus; packageId?: string; q?: string; page?: number }) {
	const q = filters.q?.trim();
	const ref = q?.match(/^(?:b-?|#)?(\d+)$/i);
	const scope: Prisma.BookingWhereInput = {
		...(filters.packageId ? { packageId: filters.packageId } : {}),
		...(q
			? {
					OR: [
						{ name: { contains: q, mode: 'insensitive' } },
						{ email: { contains: q, mode: 'insensitive' } },
						{ phone: { contains: q } },
						{ tripTitle: { contains: q, mode: 'insensitive' } },
						...(ref ? [{ number: Number(ref[1]) }] : [])
					]
				}
			: {})
	};
	const where: Prisma.BookingWhereInput = { ...scope, ...(filters.status ? { status: filters.status } : {}) };
	const page = Math.max(1, filters.page ?? 1);

	const [items, total, grouped] = await Promise.all([
		db.booking.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			skip: (page - 1) * PAGE_SIZE,
			take: PAGE_SIZE,
			select: {
				id: true,
				number: true,
				name: true,
				email: true,
				phone: true,
				travellers: true,
				priceOption: true,
				status: true,
				tripTitle: true,
				tripDate: true,
				createdAt: true,
				package: { select: { id: true, title: true, startDate: true } }
			}
		}),
		db.booking.count({ where }),
		db.booking.groupBy({ by: ['status'], where: scope, _count: { _all: true }, _sum: { travellers: true } })
	]);
	const counts = emptyTotals();
	for (const g of grouped) counts[g.status] = { bookings: g._count._all, travellers: g._sum.travellers ?? 0 };
	const allCount = grouped.reduce((n, g) => n + g._count._all, 0);
	return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)), counts, allCount };
}

/** Emails of everyone still travelling on a trip (pending + confirmed), for sending updates. */
export async function listTripEmails(packageId: string) {
	const rows = await db.booking.findMany({
		where: { packageId, status: { not: 'CANCELLED' } },
		distinct: ['email'],
		orderBy: { email: 'asc' },
		select: { email: true }
	});
	return rows.map((r) => r.email);
}

export function getBooking(id: string) {
	return db.booking.findUnique({
		where: { id },
		include: {
			package: {
				select: { id: true, title: true, slug: true, status: true, startDate: true, bookingsCloseAt: true, durationDays: true }
			}
		}
	});
}

/** Changes the status and, when asked, emails the customer (an email failure is reported, not thrown). */
export async function changeBookingStatus(id: string, status: BookingStatus, opts: { notify: boolean; note: string }) {
	const booking = await db.booking.update({
		where: { id },
		data: { status },
		select: { number: true, name: true, email: true, tripTitle: true, tripDate: true, travellers: true, package: { select: { startDate: true } } }
	});
	if (!opts.notify) return { emailed: false, emailFailed: false };
	const settings = await getSettings();
	const reference = formatBookingNumber(booking.number);
	try {
		await sendBookingStatusUpdate(booking.email, {
			status,
			note: opts.note,
			name: booking.name,
			reference,
			tripTitle: booking.tripTitle,
			tripDate: formatDateOnly(booking.package?.startDate ?? booking.tripDate),
			travellers: booking.travellers,
			companyName: settings.companyName,
			whatsappUrl: whatsappLink(settings.whatsappNumber, `Hi Altura, about my booking ${reference}`)
		});
		return { emailed: true, emailFailed: false };
	} catch (err) {
		console.error('Booking status email failed', err);
		return { emailed: false, emailFailed: true };
	}
}

export function updateBookingNotes(id: string, staffNotes: string) {
	return db.booking.update({ where: { id }, data: { staffNotes }, select: { id: true } });
}

export function deleteBooking(id: string) {
	return db.booking.delete({ where: { id } });
}

export function countPendingBookings() {
	return db.booking.count({ where: { status: 'PENDING' } });
}

export function recentPendingBookings(take = 5) {
	return db.booking.findMany({
		where: { status: 'PENDING' },
		orderBy: { createdAt: 'desc' },
		take,
		select: { id: true, number: true, name: true, travellers: true, tripTitle: true, tripDate: true, createdAt: true }
	});
}

/** Totals for one package (package editor). */
export async function packageBookingTotals(packageId: string) {
	return (await totalsByPackage([packageId]))(packageId);
}
