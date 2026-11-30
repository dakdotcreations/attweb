import { topSpotSchema } from '#lib/schemas/top-spots.js';
import { formFailure, isForeignKeyViolation, isNotFound, parseJsonPayload } from '#lib/server/forms.js';
import { requireUser } from '#lib/server/guards.js';
import { deleteTopSpot, getTopSpot, saveTopSpot } from '#lib/server/services/top-spots.js';
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	requireUser();
	const spot = params.id === 'new' ? null : await getTopSpot(params.id);
	if (params.id !== 'new' && !spot) error(404, 'Top spot not found');
	return { spot };
};

export const actions: Actions = {
	save: async ({ request, params }) => {
		requireUser();
		const parsed = await parseJsonPayload(request, topSpotSchema);
		if (!parsed.ok) return parsed.failure;

		const isNew = params.id === 'new';
		let id: string;
		try {
			({ id } = await saveTopSpot(isNew ? null : params.id, parsed.data));
		} catch (err) {
			if (isForeignKeyViolation(err)) return formFailure({}, 'The selected photo no longer exists. Choose another.');
			if (isNotFound(err)) error(404, 'Top spot not found');
			throw err;
		}
		if (isNew) redirect(303, `/dashboard/top-spots/${id}`);
		return { saved: true };
	},

	delete: async ({ params }) => {
		requireUser();
		try {
			await deleteTopSpot(params.id);
		} catch (err) {
			if (!isNotFound(err)) throw err;
		}
		redirect(303, '/dashboard/top-spots');
	}
};
