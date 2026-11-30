import { PACKAGE_KINDS, PRICE_TIERS } from '#lib/packages.js';
import { slugSchema } from '#lib/slug.js';
import { z } from 'zod';
import {
	mediaIdSchema,
	nullableText,
	optionalText,
	publishStatusSchema,
	requiredText,
	richTextSchema,
	seoSchema,
	sortOrderSchema
} from './common.js';
import { dateOnly } from './inquiries.js';

const amount = (max: number) =>
	z.number('Enter a number').int('Use whole amounts').min(0, 'Must be 0 or more').max(max, 'Amount is too large').nullable();

export const packagePriceSchema = z
	.object({
		label: requiredText(100, 'Label'),
		tier: z.enum(PRICE_TIERS).nullable(),
		amountUGX: amount(2_000_000_000),
		amountUSD: amount(1_000_000),
		isFromPrice: z.boolean()
	})
	.refine((p) => p.amountUGX != null || p.amountUSD != null, {
		message: 'Enter a UGX or USD amount (or both)',
		path: ['amountUGX']
	});

/** Short text bullets; blank rows are dropped. */
const bulletList = (label: string) =>
	z
		.array(z.string().trim().max(200, `${label} items must be 200 characters or fewer`))
		.max(50, `At most 50 ${label.toLowerCase()} items`)
		.transform((items) => items.filter(Boolean));

export const packageSchema = z
	.object({
		title: requiredText(150, 'Title'),
		slug: slugSchema,
		summary: optionalText(300, 'Summary'),
		description: richTextSchema,
		durationDays: z.number('Enter the number of days').int('Use a whole number').min(1, 'At least 1 day').max(365),
		durationNights: z.number().int('Use a whole number').min(0).max(365).nullable(),
		location: nullableText(120, 'Location'),
		kind: z.enum(PACKAGE_KINDS),
		/** Set = scheduled trip (booking form). Empty = regular package (inquiry form). */
		startDate: dateOnly,
		bookingsCloseAt: dateOnly,
		coverImageId: mediaIdSchema,
		galleryIds: z.array(z.string().min(1)).max(60, 'At most 60 gallery images'),
		serviceIds: z.array(z.string().min(1)).max(20),
		prices: z
			.array(packagePriceSchema)
			.max(20, 'At most 20 prices')
			.refine((prices) => prices.filter((p) => p.isFromPrice).length <= 1, 'Only one price can be the "from" price'),
		highlights: bulletList('Highlight'),
		inclusions: bulletList('Inclusion'),
		exclusions: bulletList('Exclusion'),
		featured: z.boolean(),
		status: publishStatusSchema,
		sortOrder: sortOrderSchema,
		...seoSchema
	})
	.superRefine((p, ctx) => {
		if (p.kind === 'EVENT' && !p.startDate) {
			ctx.addIssue({ code: 'custom', path: ['startDate'], message: 'Events need a date' });
		}
		if (p.bookingsCloseAt && !p.startDate) {
			ctx.addIssue({ code: 'custom', path: ['bookingsCloseAt'], message: 'Set a departure date first' });
		} else if (p.bookingsCloseAt && p.startDate && p.bookingsCloseAt > p.startDate) {
			ctx.addIssue({ code: 'custom', path: ['bookingsCloseAt'], message: 'Bookings must close on or before the departure date' });
		}
	});

export type PackageInput = z.input<typeof packageSchema>;
export type PackageData = z.output<typeof packageSchema>;
export type PackagePriceInput = z.input<typeof packagePriceSchema>;
