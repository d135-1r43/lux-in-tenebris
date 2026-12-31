import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { isLoggedIn, login, logout } from '#lib/server/directus-session.ts';
import { fetchConcerts, fetchYears } from '#lib/server/gallery.ts';
import { PREVIEW_ABOVE } from '#lib/utils/pick-preview.ts';

export const load: PageServerLoad = async ({ cookies, fetch, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	try {
		if (!(await isLoggedIn(cookies))) return { concerts: undefined };

		const years = await fetchYears(fetch);
		const concerts = await Promise.all(years.map((year) => fetchConcerts(fetch, year)));
		// Smaller concerts show all their photos, so there is nothing to choose
		return { concerts: concerts.flat().filter(({ images }) => images.length > PREVIEW_ABOVE) };
	} catch (err) {
		console.error('Error loading the highlights page:', err);
		error(500, 'Die Fotos konnten nicht geladen werden');
	}
};

const MESSAGES = {
	'wrong-credentials': 'E-Mail oder Passwort stimmt nicht.',
	'code-needed': 'Bitte gib den aktuellen Code aus deiner Authenticator-App ein.',
	unavailable: 'Directus ist gerade nicht erreichbar. Bitte versuche es später noch einmal.'
};

export const actions: Actions = {
	login: async ({ cookies, request }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const otp = String(form.get('otp') ?? '').trim() || undefined;

		const result = await login(cookies, { email, password, otp }).catch((err) => {
			console.error('Error logging in to Directus:', err);
			return 'unavailable' as const;
		});
		if (result !== 'ok') {
			return fail(400, { email, message: MESSAGES[result], needsCode: result === 'code-needed' });
		}
		redirect(303, '/highlights');
	},
	logout: async ({ cookies }) => {
		await logout(cookies);
		redirect(303, '/highlights');
	}
};
