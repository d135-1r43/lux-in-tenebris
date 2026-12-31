<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import type { Concert, GalleryImage } from '#lib/types.ts';
	import { formatDateRange } from '#lib/utils/format-date.ts';
	import { buildTransformUrl, DIRECTUS_BASE_URL } from '#lib/utils/index.ts';
	import { pickPreview, previewCount } from '#lib/utils/pick-preview.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// What was clicked here, on top of what the server sent
	const changed = new SvelteMap<string, boolean>();
	const saving = new SvelteSet<string>();
	let message = $state('');

	// Which concerts were opened or closed here. Without this, every change on
	// the page would put them back to their initial state.
	const opened = new SvelteMap<string, boolean>();

	const current = (concert: Concert) =>
		concert.images.map((image) => ({
			...image,
			highlight: changed.get(image.id) ?? image.highlight
		}));

	const thumbnail = (image: GalleryImage) =>
		buildTransformUrl(DIRECTUS_BASE_URL, image.url.split('/assets/')[1], {
			width: 600,
			quality: 85,
			fit: 'inside',
			format: 'auto',
			withoutEnlargement: true
		});

	async function toggle(image: GalleryImage) {
		if (saving.has(image.id)) return;
		const highlight = !image.highlight;
		saving.add(image.id);
		changed.set(image.id, highlight);
		message = '';

		const response = await fetch(resolve('/highlights/[id]', { id: image.id }), {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ highlight })
		}).catch(() => undefined);

		saving.delete(image.id);
		if (response?.ok) return;

		changed.set(image.id, !highlight);
		if (response?.status === 401) {
			message = 'Deine Anmeldung ist abgelaufen. Bitte melde dich neu an.';
			await invalidateAll();
		} else if (response?.status === 403) {
			message = 'Dein Directus-Konto darf keine Fotos ändern.';
		} else {
			message = 'Das wurde nicht gespeichert. Bitte versuche es noch einmal.';
		}
	}
</script>

<svelte:head>
	<title>Highlights - Lux in Tenebris</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="page">
	<header>
		<h1>Highlights</h1>
		<div class="links">
			<a href={resolve('/')}>Zur Website</a>
			{#if data.concerts}
				<form method="POST" action="?/logout">
					<button class="plain">Abmelden</button>
				</form>
			{/if}
		</div>
	</header>

	<p class="message" role="status">{message}</p>

	{#if data.concerts}
		<p class="intro">
			Tippe auf die Fotos, die in der Vorschau eines Events stehen sollen. Freie Plätze füllt die
			Website selbst auf, diese Fotos sind mit „Automatisch“ markiert. Jede Änderung ist sofort
			gespeichert.
		</p>

		{#each data.concerts as concert, c (concert.images[0].id)}
			{const images = $derived(current(concert))}
			{const count = $derived(images.filter((image) => image.highlight).length)}
			{const places = $derived(previewCount(images))}
			{const preview = $derived(new Set(pickPreview(images).map((image) => image.id)))}
			<details
				open={opened.get(concert.images[0].id) ?? c === 0}
				ontoggle={(event) => opened.set(concert.images[0].id, event.currentTarget.open)}
			>
				<summary>
					<h2>{concert.event}</h2>
					<span>
						{formatDateRange(concert.from, concert.to)}, {count} von {places} Plätzen gewählt
					</span>
				</summary>
				{#if count > places}
					<p class="hint">
						Nur {places} Fotos passen in die Vorschau. Highlights mit „Kein Platz“ erscheinen dort nicht.
					</p>
				{/if}
				<ul>
					{#each images as image, i (image.id)}
						<li style:--ratio={image.aspectRatio}>
							<button
								class={['photo', { shown: preview.has(image.id) }]}
								aria-pressed={image.highlight}
								aria-label="{image.band}, Foto {i + 1}"
								onclick={() => toggle(image)}
							>
								<img
									src={thumbnail(image)}
									width={image.width}
									height={image.height}
									alt=""
									loading="lazy"
									decoding="async"
								/>
								{#if image.highlight}
									<span class="badge">
										{preview.has(image.id) ? '★ Highlight' : '★ Kein Platz'}
									</span>
								{:else if preview.has(image.id)}
									<span class="badge auto">Automatisch</span>
								{/if}
							</button>
							<span class="band">{image.band}</span>
						</li>
					{/each}
				</ul>
			</details>
		{:else}
			<p class="intro">Zurzeit hat kein Event so viele Fotos, dass es eine Vorschau braucht.</p>
		{/each}
	{:else}
		<form class="login" method="POST" action="?/login">
			<p>Melde dich mit deinem Directus-Konto an.</p>
			<label>
				E-Mail
				<input
					type="email"
					name="email"
					autocomplete="username"
					required
					value={form?.email ?? ''}
				/>
			</label>
			<label>
				Passwort
				<input type="password" name="password" autocomplete="current-password" required />
			</label>
			{#if form?.needsCode}
				<label>
					Code
					<input name="otp" inputmode="numeric" autocomplete="one-time-code" required />
				</label>
			{/if}
			{#if form?.message}<p role="alert">{form.message}</p>{/if}
			<button class="submit">Anmelden</button>
		</form>
	{/if}
</div>

<style>
	.page {
		padding: clamp(1.5rem, 3vw, 3rem) clamp(1rem, 4vw, 4rem) 2rem;
		font-size: var(--text-body);
		font-weight: 200;
		letter-spacing: 0.06em;
	}

	header,
	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
	}

	h1 {
		font-size: var(--text-title);
		font-weight: 100;
		line-height: 1;
		letter-spacing: 0.1em;
	}

	h2 {
		display: inline;
		font-size: var(--text-heading);
	}

	a,
	.plain,
	summary span,
	.band,
	.intro {
		color: rgb(255 255 255 / 0.7);
	}

	a:hover,
	.plain:hover {
		color: white;
	}

	button,
	summary {
		cursor: pointer;
	}

	:is(a, button, summary, input):focus-visible {
		outline: 2px solid white;
		outline-offset: 3px;
	}

	.intro {
		max-width: 42rem;
	}

	/* Stays in view while choosing photos far down the page */
	.message {
		position: sticky;
		top: 0;
		z-index: 1;
		margin-block: 1rem;
		background: black;
	}

	.message:not(:empty) {
		padding: 0.75rem 1rem;
		border: 1px solid white;
	}

	details {
		margin-top: 2.5rem;
	}

	summary span {
		margin-left: 0.75rem;
	}

	.hint {
		margin-top: 0.75rem;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 0.75rem;
		margin-top: 1.25rem;
	}

	/* All photos in the same height, uncropped */
	li {
		--height: clamp(7rem, 16vw, 12rem);

		width: min(100%, calc(var(--ratio) * var(--height)));
	}

	.photo {
		position: relative;
		display: block;
		width: 100%;
		opacity: 0.55;
		transition: opacity 200ms;
	}

	.photo.shown,
	.photo[aria-pressed='true'],
	.photo:focus-visible {
		opacity: 1;
	}

	@media (hover: hover) {
		.photo:hover {
			opacity: 1;
		}
	}

	.photo[aria-pressed='true'] img {
		outline: 3px solid white;
	}

	img {
		width: 100%;
		height: auto;
		background: #161616;
	}

	.badge {
		position: absolute;
		top: 0;
		left: 0;
		padding: 0.25rem 0.5rem;
		background: white;
		color: black;
		font-weight: 400;
		line-height: 1.2;
	}

	.badge.auto {
		background: rgb(0 0 0 / 0.75);
		color: white;
	}

	.band {
		display: block;
		overflow: hidden;
		padding-top: 0.375rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.login {
		display: grid;
		gap: 1.25rem;
		max-width: 22rem;
		margin-top: 2rem;
	}

	input {
		display: block;
		width: 100%;
		margin-top: 0.25rem;
		padding: 0.625rem 0.75rem;
		border: 1px solid rgb(255 255 255 / 0.4);
		background: black;
		font-family: system-ui, sans-serif;
		letter-spacing: normal;
	}

	.submit {
		padding: 0.75rem 1.5rem;
		border: 1px solid rgb(255 255 255 / 0.6);
	}

	.submit:hover {
		border-color: white;
	}
</style>
