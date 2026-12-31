<script lang="ts">
	import { tick } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { goto, pushState, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Concert, GalleryImage } from '#lib/types.ts';
	import { formatDateRange } from '#lib/utils/format-date.ts';
	import { justifyRows } from '#lib/utils/justify-rows.ts';
	import { slugify } from '#lib/utils/slugify.ts';
	import { hasPreview, pickPreview } from '#lib/utils/pick-preview.ts';
	import GalleryCard from './GalleryCard.svelte';
	import PhotoViewer from './PhotoViewer.svelte';
	import SiteHeader from './SiteHeader.svelte';

	let {
		years,
		year,
		concerts,
		photoId
	}: { years: number[]; year: number; concerts: Concert[]; photoId?: string } = $props();

	const images = $derived(concerts.flatMap((concert) => concert.images));
	const openId = $derived(page.state.photoId ?? photoId);
	const openImage = $derived(images.find((image) => image.id === openId));
	const olderYear = $derived(years[years.indexOf(year) + 1]);

	const photoUrl = (image: GalleryImage) => resolve('/foto/[id]', { id: image.id });
	const yearUrl = (target: number) =>
		target === years[0] ? resolve('/') : resolve('/[year]', { year: String(target) });

	function open(image: GalleryImage) {
		pushState(photoUrl(image), { photoId: image.id, openedHere: true });
	}

	function show(image: GalleryImage) {
		replaceState(photoUrl(image), { ...page.state, photoId: image.id });
	}

	function close() {
		if (page.state.openedHere) history.back();
		else goto(yearUrl(year));
	}

	// Large concerts start as a preview, so the next concert is never far away
	// The address lists the expanded ones, so they survive a reload and can be shared.
	const EXPANDED_PARAM = 'alle';
	const expanded = new SvelteSet(page.url.searchParams.getAll(EXPANDED_PARAM));
	const concertId = (concert: Concert) => concert.images[0].id;

	async function toggle(concert: Concert) {
		const id = concertId(concert);
		const slug = slugify(concert.event);
		if (!expanded.delete(slug)) expanded.add(slug);
		const query = [...expanded].map((value) => `${EXPANDED_PARAM}=${value}`).join('&');
		replaceState(yearUrl(year) + (query && `?${query}`), page.state);
		await tick();
		// The photos above the button changed, so start again at the top of the concert
		const heading = document.getElementById(`concert-${id}`);
		heading?.focus({ preventScroll: true });
		heading?.closest('section')?.scrollIntoView();
	}

	// Scrolling moves photos under a resting pointer, which also counts as :hover.
	// Only a pointer that moves by itself may dim the other photos.
	const SCROLL_SETTLE_MS = 150;
	let pointing = $state(false);
	let lastScroll = -Infinity;
	let lastX: number | undefined;
	let lastY: number | undefined;

	function onscroll() {
		lastScroll = performance.now();
		pointing = false;
	}

	function onpointermove({ screenX, screenY }: PointerEvent) {
		// Browsers also send this event after scrolling, with an unchanged position
		const moved = lastX !== undefined && (screenX !== lastX || screenY !== lastY);
		lastX = screenX;
		lastY = screenY;
		if (moved && performance.now() - lastScroll > SCROLL_SETTLE_MS) pointing = true;
	}
</script>

<svelte:window {onscroll} {onpointermove} />

<div class={['page', { pointing }]}>
	<SiteHeader {years} {year} {yearUrl} />

	{#each concerts as concert, c (concertId(concert))}
		{const large = $derived(hasPreview(concert.images))}
		{const isExpanded = $derived(expanded.has(slugify(concert.event)))}
		<section>
			<header>
				<h2 id="concert-{concertId(concert)}" tabindex="-1">{concert.event}</h2>
				<p>
					{#if concert.venue}{concert.venue},{/if}
					<time datetime={concert.from}>{formatDateRange(concert.from, concert.to)}</time>
				</p>
			</header>
			<ul>
				{#each justifyRows(large && !isExpanded ? pickPreview(concert.images) : concert.images) as row, r (row.items[0].id)}
					{#each row.items as image (image.id)}
						<GalleryCard
							{image}
							rowRatio={row.ratio}
							rowCount={row.items.length}
							eager={c === 0 && r === 0}
							onopen={open}
						/>
					{/each}
				{/each}
			</ul>
			{#if large}
				<button type="button" aria-expanded={isExpanded} onclick={() => toggle(concert)}>
					{isExpanded ? 'Weniger Fotos zeigen' : `Alle ${concert.images.length} Fotos zeigen`}
				</button>
			{/if}
		</section>
	{/each}

	{#if olderYear}
		<nav class="older" aria-label="Älteres Jahr">
			<span aria-hidden="true">☩</span>
			<a href={yearUrl(olderYear)}>Weiter zu {olderYear}</a>
		</nav>
	{/if}
</div>

{#if openImage}
	<PhotoViewer {images} image={openImage} onshow={show} onclose={close} />
{/if}

<style>
	.page {
		padding: clamp(1.5rem, 3vw, 3rem) clamp(1rem, 4vw, 4rem) 2rem;
	}

	section {
		margin-top: clamp(3.5rem, 7vw, 7rem);
		scroll-margin-top: 1.5rem;
	}

	section header {
		margin-bottom: 1.25rem;
	}

	h2 {
		font-size: var(--text-heading);
		font-weight: 200;
		line-height: 1;
		letter-spacing: 0.04em;
		text-wrap: balance;
	}

	h2:focus {
		outline: none;
	}

	section p {
		margin-top: 0.375rem;
		font-size: var(--text-body);
		font-weight: 200;
		letter-spacing: 0.06em;
		color: rgb(255 255 255 / 0.65);
	}

	ul {
		--gap: clamp(0.5rem, 1vw, 1rem);

		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem var(--gap);
	}

	/* Light in darkness: the photo you point at stays lit, the rest dims */
	@media (hover: hover) {
		.pointing ul:has(:global(a:hover)) :global(.card:not(:hover)) {
			opacity: 0.4;
			/* Passing over a photo on the way elsewhere is not pointing at it */
			transition-delay: 200ms;
		}
	}

	button {
		display: block;
		margin: 1.5rem auto 0;
		padding: 0.75rem 1.5rem;
		border: 1px solid rgb(255 255 255 / 0.3);
		font-size: var(--text-body);
		font-weight: 200;
		letter-spacing: 0.06em;
		color: rgb(255 255 255 / 0.8);
		cursor: pointer;
	}

	button:hover {
		border-color: white;
		color: white;
	}

	button:focus-visible {
		outline: 2px solid white;
		outline-offset: 4px;
	}

	.older {
		margin-top: clamp(4rem, 8vw, 8rem);
		text-align: center;
		font-weight: 200;
	}

	.older span {
		display: block;
		font-size: var(--text-heading);
		color: rgb(255 255 255 / 0.3);
	}

	.older a {
		display: inline-block;
		padding: 0.75rem 1rem;
		font-size: var(--text-heading);
		letter-spacing: 0.06em;
		color: rgb(255 255 255 / 0.8);
	}

	.older a:hover {
		color: white;
	}

	.older a:focus-visible {
		outline: 2px solid white;
	}
</style>
