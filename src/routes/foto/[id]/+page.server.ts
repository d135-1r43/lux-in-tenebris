import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fetchConcerts, fetchPhotoYear, fetchYears } from '#lib/server/gallery.ts';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function loadPhoto(fetchFn: typeof fetch, id: string) {
	const [years, year] = await Promise.all([fetchYears(fetchFn), fetchPhotoYear(fetchFn, id)]);
	if (!year) return;

	const concerts = await fetchConcerts(fetchFn, year);
	const image = concerts.flatMap((concert) => concert.images).find((image) => image.id === id);
	return image && { years, year, concerts, image };
}

export const load: PageServerLoad = async ({ fetch, params }) => {
	if (!UUID.test(params.id)) error(404, 'Foto nicht gefunden');

	const data = await loadPhoto(fetch, params.id.toLowerCase()).catch((err) => {
		console.error('Error loading photo:', err);
		error(500, 'Das Foto konnte nicht geladen werden');
	});

	if (!data) error(404, 'Foto nicht gefunden');
	return data;
};
