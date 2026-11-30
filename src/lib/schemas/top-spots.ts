import { z } from 'zod';
import { mediaIdSchema, nullableText, optionalText, publishStatusSchema, requiredText, sortOrderSchema } from './common.js';

/** A place on the homepage "Most visited" section. Links stay on this site. */
export const topSpotSchema = z.object({
	name: requiredText(120, 'Name'),
	location: nullableText(120, 'Location'),
	summary: optionalText(240, 'Summary'),
	linkUrl: nullableText(300, 'Link').refine((v) => v == null || /^\/(?!\/)/.test(v), 'Use a link on this site, starting with /'),
	imageId: mediaIdSchema,
	status: publishStatusSchema,
	sortOrder: sortOrderSchema
});

export type TopSpotInput = z.input<typeof topSpotSchema>;
export type TopSpotData = z.output<typeof topSpotSchema>;
