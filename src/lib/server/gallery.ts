import type { Concert, DirectusEvent, GalleryImage } from '#lib/types.ts';

const DIRECTUS_BASE_URL = 'https://directus.herhoffer.net';

// An upload can fail and leave an entry without a file. Events without any
// photo stay hidden, so an event can be prepared before the photos are ready.
const HAS_FILE = { photo: { _nnull: true } };

async function queryEvents<T>(
	fetchFn: typeof fetch,
	filter: object,
	params: Record<string, string>
): Promise<T[]> {
	const search = new URLSearchParams({
		filter: JSON.stringify({ _and: [{ photos: HAS_FILE }, filter] }),
		limit: '-1',
		...params
	});
	const response = await fetchFn(`${DIRECTUS_BASE_URL}/items/portfolio_events?${search}`);
	if (!response.ok) {
		throw new Error(`Directus responded with ${response.status} ${response.statusText}`);
	}
	return (await response.json()).data;
}

/** Years that have photos, newest first. */
export async function fetchYears(fetchFn: typeof fetch): Promise<number[]> {
	const rows = await queryEvents<{ start_date_year: number }>(
		fetchFn,
		{},
		{ 'aggregate[count]': 'id', 'groupBy[]': 'year(start_date)' }
	);
	return rows.map((row) => row.start_date_year).sort((a, b) => b - a);
}

/** Events that started in the given year with their photos, newest first. */
export async function fetchConcerts(fetchFn: typeof fetch, year: number): Promise<Concert[]> {
	const events = await queryEvents<DirectusEvent>(
		fetchFn,
		{ 'year(start_date)': { _eq: year } },
		{
			fields:
				'name,venue,start_date,end_date,photos.id,photos.band_name,photos.date,photos.highlight,photos.photo.id,photos.photo.width,photos.photo.height',
			sort: '-start_date,id',
			// Without _limit Directus returns at most 100 photos per event
			deep: JSON.stringify({
				photos: { _filter: HAS_FILE, _sort: ['-date', 'id'], _limit: -1 }
			})
		}
	);
	return events.map(toConcert);
}

/** The year of the event a photo belongs to, or undefined if there is no such photo. */
export async function fetchPhotoYear(
	fetchFn: typeof fetch,
	id: string
): Promise<number | undefined> {
	const [event] = await queryEvents<{ start_date: string }>(
		fetchFn,
		{ photos: { id: { _eq: id } } },
		{ fields: 'start_date' }
	);
	return event && yearOf(event.start_date);
}

const yearOf = (date: string) => Number(date.slice(0, 4));

function toConcert(event: DirectusEvent): Concert {
	const images = event.photos.map((item): GalleryImage => {
		const width = item.photo.width || 1200;
		const height = item.photo.height || 800;
		return {
			id: item.id,
			url: `${DIRECTUS_BASE_URL}/assets/${item.photo.id}`,
			width,
			height,
			festival: [event.name, event.venue].filter(Boolean).join(', '),
			band: item.band_name,
			date: item.date ?? event.start_date,
			year: yearOf(event.start_date),
			aspectRatio: width / height,
			highlight: item.highlight
		};
	});

	// Keep each band's photos next to each other
	const bands = [...new Set(images.map((image) => image.band))];
	images.sort((a, b) => bands.indexOf(a.band) - bands.indexOf(b.band));

	return {
		event: event.name,
		venue: event.venue ?? '',
		from: event.start_date,
		to: event.end_date ?? event.start_date,
		images
	};
}
