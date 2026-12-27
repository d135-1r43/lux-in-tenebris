<script lang="ts">
	import { resolve } from '$app/paths';
	import type { GalleryImage } from '#lib/types.ts';
	import { generateSrcset } from '#lib/utils/index.ts';

	let {
		image,
		rowRatio,
		rowCount,
		eager = false,
		onopen
	}: {
		image: GalleryImage;
		rowRatio: number; // sum of the aspect ratios in this photo's row
		rowCount: number;
		eager?: boolean;
		onopen: (image: GalleryImage) => void;
	} = $props();

	const fileId = $derived(image.url.split('/assets/')[1]);
	const srcset = $derived(generateSrcset(fileId, image.width));
	const sizes = $derived(
		`(max-width: 640px) 92vw, ${Math.ceil((image.aspectRatio / rowRatio) * 92)}vw`
	);

	function open(event: MouseEvent) {
		// Let the browser handle "open in new tab" and the like
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onopen(image);
	}
</script>

<li
	class="card"
	style:--ratio={image.aspectRatio}
	style:--row-ratio={rowRatio}
	style:--row-count={rowCount}
>
	<a
		href={resolve('/foto/[id]', { id: image.id })}
		onclick={open}
		data-sveltekit-preload-data="off"
	>
		<img
			src={image.url}
			{srcset}
			{sizes}
			width={image.width}
			height={image.height}
			alt="{image.band}, {image.festival}, {image.year}"
			loading={eager ? 'eager' : 'lazy'}
			fetchpriority={eager ? 'high' : undefined}
			decoding="async"
		/>
		<span class="band">{image.band}</span>
	</a>
</li>

<style>
	/*
	 * A photo's share of the row is its share of the row's aspect ratios, which
	 * gives all photos in the row the same height. No photo is taller than the
	 * screen. --gap is set by the list in YearGallery.
	 */
	.card {
		width: calc(
			(100% - (var(--row-count) - 1) * var(--gap)) * var(--ratio) / var(--row-ratio) - 0.1px
		);
		max-width: calc(var(--ratio) * 80svh);
		transition: opacity 400ms ease-out;
	}

	/* Phones: landscape photos fill the width, portrait photos pair up */
	@media (max-width: 640px) {
		.card {
			flex: calc(var(--ratio) * 100) 1 calc(var(--ratio) * 11rem);
			width: auto;
			min-width: 0;
			max-width: min(100%, calc(var(--ratio) * 75svh));
		}
	}

	a {
		display: block;
	}

	a:focus-visible {
		outline: 2px solid white;
		outline-offset: 4px;
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		background: #161616;
	}

	.band {
		display: block;
		padding-top: 0.5rem;
		font-size: var(--text-body);
		font-weight: 200;
		line-height: 1.2;
		letter-spacing: 0.06em;
		color: rgb(255 255 255 / 0.8);
	}
</style>
