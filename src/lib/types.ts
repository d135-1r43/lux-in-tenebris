export interface GalleryImage {
	id: string;
	url: string;
	width: number;
	height: number;
	festival: string;
	band: string;
	date: string; // ISO date (YYYY-MM-DD)
	year: number;
	aspectRatio: number;
	highlight: boolean; // preferred in the preview of a large concert
}

export interface Concert {
	event: string;
	venue: string;
	from: string; // ISO date of the first day
	to: string; // ISO date of the last day
	images: GalleryImage[];
}

export interface ImageTransformConfig {
	width: number;
	quality: number;
	fit?: 'cover' | 'contain' | 'inside' | 'outside';
	format?: 'auto' | 'jpg' | 'png' | 'webp';
	withoutEnlargement?: boolean;
}

// Directus API types
export interface DirectusEvent {
	name: string;
	venue: string | null;
	start_date: string;
	end_date: string | null; // null for a single day
	photos: DirectusPhoto[];
}

export interface DirectusPhoto {
	id: string;
	band_name: string;
	date: string | null;
	highlight: boolean;
	photo: { id: string; width: number | null; height: number | null };
}
