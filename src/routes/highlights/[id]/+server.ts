import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { setHighlight } from '#lib/server/directus-session.ts';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const PATCH: RequestHandler = async ({ cookies, params, request }) => {
	const body = await request.json().catch(() => null);
	if (!UUID.test(params.id) || typeof body?.highlight !== 'boolean')
		error(400, 'Ungültige Anfrage');

	const status = await setHighlight(cookies, params.id, body.highlight).catch(() => 502);
	if (status === 401) error(401, 'Nicht angemeldet');
	if (status === 403) error(403, 'Keine Berechtigung');
	if (status >= 400) error(502, 'Directus hat die Änderung nicht gespeichert');

	return new Response(null, { status: 204 });
};
