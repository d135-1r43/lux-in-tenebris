/** Preferred sum of aspect ratios in a row: about two landscape photos */
const TARGET = 3.2;

export interface Row<T> {
	items: T[];
	ratio: number; // sum of the aspect ratios
}

/**
 * Splits photos into rows that each fill the full width, keeping their order.
 * Tries every split and keeps the one whose row heights are closest to the
 * target, so no photo is left alone at the end if that can be avoided.
 */
export function justifyRows<T extends { aspectRatio: number }>(items: T[]): Row<T>[] {
	// best[n]: cheapest way to lay out the first n items
	const best: { cost: number; start: number; ratio: number }[] = [{ cost: 0, start: 0, ratio: 0 }];

	for (let end = 1; end <= items.length; end++) {
		best[end] = { cost: Infinity, start: end - 1, ratio: 0 };
		let ratio = 0;
		for (let start = end - 1; start >= 0; start--) {
			ratio += items[start].aspectRatio;
			const cost = best[start].cost + Math.log(ratio / TARGET) ** 2;
			if (cost < best[end].cost) best[end] = { cost, start, ratio };
			if (ratio > TARGET * 3) break;
		}
	}

	const rows: Row<T>[] = [];
	for (let end = items.length; end > 0; end = best[end].start) {
		rows.unshift({ items: items.slice(best[end].start, end), ratio: best[end].ratio });
	}
	return rows;
}
