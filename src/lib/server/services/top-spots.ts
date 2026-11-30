import type { TopSpotData } from '#lib/schemas/top-spots.js';
import { db } from '../db.js';
import { mediaRefSelect } from './services.js';

const order = [{ sortOrder: 'asc' }, { name: 'asc' }] as const;

export function listTopSpots() {
	return db.topSpot.findMany({
		orderBy: [...order],
		select: { id: true, name: true, location: true, status: true, sortOrder: true, updatedAt: true, image: { select: mediaRefSelect } }
	});
}

export function getTopSpot(id: string) {
	return db.topSpot.findUnique({ where: { id }, include: { image: { select: mediaRefSelect } } });
}

export function saveTopSpot(id: string | null, data: TopSpotData) {
	if (id) return db.topSpot.update({ where: { id }, data, select: { id: true } });
	return db.topSpot.create({ data, select: { id: true } });
}

export function deleteTopSpot(id: string) {
	return db.topSpot.delete({ where: { id } });
}

/** Published spots for the homepage, in display order. */
export function listPublishedTopSpots(take = 8) {
	return db.topSpot.findMany({
		where: { status: 'PUBLISHED' },
		orderBy: [...order],
		take,
		select: { id: true, name: true, location: true, summary: true, linkUrl: true, image: { select: { url: true, thumbUrl: true, alt: true } } }
	});
}
