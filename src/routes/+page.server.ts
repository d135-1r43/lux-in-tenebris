import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fetchConcerts, fetchYears } from '#lib/server/gallery.ts';

export const load: PageServerLoad = async ({ fetch }) => {
	try {
		const years = await fetchYears(fetch);
		const year = years[0];
		return { years, year, concerts: await fetchConcerts(fetch, year) };
	} catch (err) {
		console.error('Error loading gallery images:', err);
		error(500, 'Die Fotos konnten nicht geladen werden');
	}
};
