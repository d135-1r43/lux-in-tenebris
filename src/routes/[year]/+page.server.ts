import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fetchConcerts, fetchYears } from '#lib/server/gallery.ts';

export const load: PageServerLoad = async ({ fetch, params }) => {
	if (!/^\d{4}$/.test(params.year)) error(404, 'Seite nicht gefunden');
	const year = Number(params.year);

	const [years, concerts] = await Promise.all([
		fetchYears(fetch),
		fetchConcerts(fetch, year)
	]).catch((err) => {
		console.error('Error loading gallery images:', err);
		error(500, 'Die Fotos konnten nicht geladen werden');
	});

	if (concerts.length === 0) error(404, `Keine Fotos aus ${year}`);
	return { years, year, concerts };
};
