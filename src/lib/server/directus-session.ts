import type { Cookies } from '@sveltejs/kit';
import { DIRECTUS_BASE_URL } from '#lib/utils/index.ts';

// Directus' own name for its session cookie. Ours holds the same token, but
// only for the highlights page.
const DIRECTUS_COOKIE = 'directus_session_token';
const COOKIE = 'highlights_session';
const COOKIE_OPTIONS = { path: '/highlights', httpOnly: true, sameSite: 'strict' } as const;

export type LoginResult = 'ok' | 'wrong-credentials' | 'code-needed' | 'unavailable';

/** Calls Directus as the logged-in user. Returns undefined if nobody is logged in. */
async function request(
	cookies: Cookies,
	path: string,
	init: { method?: string; body?: object } = {}
): Promise<Response | undefined> {
	const token = cookies.get(COOKIE);
	if (!token) return;
	return fetch(DIRECTUS_BASE_URL + path, {
		method: init.method,
		headers: { Cookie: `${DIRECTUS_COOKIE}=${token}`, 'Content-Type': 'application/json' },
		body: init.body && JSON.stringify(init.body)
	});
}

export async function login(
	cookies: Cookies,
	credentials: { email: string; password: string; otp?: string }
): Promise<LoginResult> {
	const response = await fetch(`${DIRECTUS_BASE_URL}/auth/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ ...credentials, mode: 'session' })
	});

	if (!response.ok) {
		const code = (await response.json().catch(() => null))?.errors?.[0]?.extensions?.code;
		if (code === 'INVALID_OTP') return 'code-needed';
		if (code === 'INVALID_CREDENTIALS') return 'wrong-credentials';
		console.error(`Directus refused the login: ${response.status} ${code}`);
		return 'unavailable';
	}

	const token = response.headers
		.getSetCookie()
		.find((cookie) => cookie.startsWith(`${DIRECTUS_COOKIE}=`))
		?.split(';')[0]
		.slice(DIRECTUS_COOKIE.length + 1);
	if (!token) return 'unavailable';

	const { data } = await response.json();
	cookies.set(COOKIE, token, { ...COOKIE_OPTIONS, maxAge: Math.floor(data.expires / 1000) });
	return 'ok';
}

export async function logout(cookies: Cookies): Promise<void> {
	// The cookie goes even if Directus cannot be reached
	await request(cookies, '/auth/logout', { method: 'POST', body: { mode: 'session' } }).catch(
		(err) => console.error('Error ending the Directus session:', err)
	);
	cookies.delete(COOKIE, COOKIE_OPTIONS);
}

export async function isLoggedIn(cookies: Cookies): Promise<boolean> {
	const response = await request(cookies, '/users/me?fields=id');
	return response?.ok ?? false;
}

/** Marks a photo as highlight or not. Returns the HTTP status, 401 if nobody is logged in. */
export async function setHighlight(
	cookies: Cookies,
	photoId: string,
	highlight: boolean
): Promise<number> {
	const response = await request(cookies, `/items/portfolio_images/${photoId}?fields=id`, {
		method: 'PATCH',
		body: { highlight }
	});
	return response?.status ?? 401;
}
