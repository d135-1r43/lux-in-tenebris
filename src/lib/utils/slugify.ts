/** Turns a name into a short form for addresses: "Café am Süd" becomes "cafe-am-sud" */
export const slugify = (name: string): string =>
	name
		.normalize('NFKD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-|-$/g, '');
