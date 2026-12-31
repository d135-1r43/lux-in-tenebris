/** Concerts with more photos than this start as a preview */
export const PREVIEW_ABOVE = 12;

/** Photos in a preview. The gap to PREVIEW_ABOVE avoids a button that reveals only a few. */
export const PREVIEW_COUNT = 6;

/** The item at each of `count` evenly spaced positions, starting with the first */
const spread = <T>(items: T[], count: number): T[] =>
	Array.from({ length: count }, (_, i) => items[Math.floor((i * items.length) / count)]);

/**
 * Picks the photos that stand for a whole concert, keeping their order.
 *
 * Highlights come first and the remaining places are filled automatically.
 * With more highlights than places, only highlights are picked. The places are
 * shared equally between the bands. If there are more bands than places, the
 * bands are spread over the running order.
 */
export function pickPreview<T extends { band: string; highlight: boolean }>(
	items: T[],
	count = PREVIEW_COUNT
): T[] {
	if (items.length <= count) return items;

	const highlights = items.filter((item) => item.highlight);
	if (highlights.length === count) return highlights;

	const tooMany = highlights.length > count;
	const fixed = tooMany ? [] : highlights;
	const pool = tooMany ? highlights : items.filter((item) => !item.highlight);
	let places = count - fixed.length;

	let bands = [...new Set(items.map((item) => item.band))].map((name) => ({
		photos: pool.filter((item) => item.band === name),
		taken: fixed.filter((item) => item.band === name).length,
		share: 0
	}));
	// Bands without a photo yet go first; if they are too many, spread the choice
	const missing = bands.filter((band) => band.taken === 0 && band.photos.length > 0);
	if (missing.length > places) bands = spread(missing, places);

	for (; places > 0; places--) {
		const open = bands.filter((band) => band.share < band.photos.length);
		if (open.length === 0) break;
		open.reduce((a, b) => (b.taken + b.share < a.taken + a.share ? b : a)).share++;
	}

	const picked = new Set([...fixed, ...bands.flatMap((band) => spread(band.photos, band.share))]);
	return items.filter((item) => picked.has(item));
}
