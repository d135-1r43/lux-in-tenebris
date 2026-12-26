const format = new Intl.DateTimeFormat('de-DE', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC'
});

/** "26. September 2026", or "6.–7. November 2026" for a range */
export function formatDateRange(from: string, to: string): string {
	return format.formatRange(new Date(from), new Date(to));
}
