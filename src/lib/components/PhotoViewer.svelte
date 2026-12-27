<script lang="ts">
	import type { GalleryImage } from '#lib/types.ts';
	import { generateSrcset } from '#lib/utils/index.ts';
	import { formatDateRange } from '#lib/utils/format-date.ts';

	let {
		images,
		image,
		onshow,
		onclose
	}: {
		images: GalleryImage[];
		image: GalleryImage;
		onshow: (image: GalleryImage) => void;
		onclose: () => void;
	} = $props();

	const index = $derived(images.findIndex((candidate) => candidate.id === image.id));
	const previous = $derived(images[index - 1]);
	const next = $derived(images[index + 1]);

	const srcset = (photo: GalleryImage) =>
		generateSrcset(photo.url.split('/assets/')[1], photo.width);
	const sizes = (photo: GalleryImage) => `min(100vw, ${Math.round(photo.aspectRatio * 88)}vh)`;

	let lastId = '';
	let touchStart: { x: number; y: number } | undefined;

	/** The photo's link in the grid behind the viewer */
	const gridLink = (id: string) =>
		document.querySelector<HTMLAnchorElement>(`.card a[href$="/foto/${id}"]`);

	/** Shows the small version from the grid until the large one has loaded */
	function placeholder(img: HTMLImageElement) {
		const small = gridLink(image.id)?.querySelector('img')?.currentSrc;
		if (small) img.style.backgroundImage = `url("${small}")`;
	}

	function modal(dialog: HTMLDialogElement) {
		dialog.showModal();
		dialog.focus();
		document.documentElement.style.overflow = 'hidden';
		return () => {
			dialog.close();
			document.documentElement.style.overflow = '';
			// Return to the photo that was last on screen, not the one first opened
			const link = gridLink(lastId);
			link?.scrollIntoView({ block: 'nearest' });
			link?.focus({ preventScroll: true });
		};
	}

	function show(target: GalleryImage | undefined) {
		if (target) onshow(target);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (event.key === 'ArrowLeft') show(previous);
		if (event.key === 'ArrowRight') show(next);
	}

	function ontouchstart(event: TouchEvent) {
		const touch = event.touches[0];
		// More than one finger is a pinch zoom, not a swipe
		touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
	}

	function ontouchend(event: TouchEvent) {
		if (!touchStart) return;
		const dx = event.changedTouches[0].clientX - touchStart.x;
		const dy = event.changedTouches[0].clientY - touchStart.y;
		touchStart = undefined;
		if ((window.visualViewport?.scale ?? 1) > 1) return;
		if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(dx > 0 ? previous : next);
	}

	// Fetch the neighbours so that stepping through feels instant
	$effect(() => {
		lastId = image.id;
		for (const photo of [next, previous]) {
			if (!photo) continue;
			const preload = new Image();
			preload.sizes = sizes(photo);
			preload.srcset = srcset(photo);
		}
	});
</script>

<dialog
	{@attach modal}
	tabindex="-1"
	aria-label="{image.band}, {image.festival}"
	{onkeydown}
	{ontouchstart}
	{ontouchend}
	oncancel={(event) => {
		event.preventDefault();
		onclose();
	}}
>
	<div class="stage">
		{#key image.id}
			<img
				{@attach placeholder}
				src={image.url}
				srcset={srcset(image)}
				sizes={sizes(image)}
				width={image.width}
				height={image.height}
				alt="{image.band}, {image.festival}, {image.year}"
			/>
		{/key}
		<!-- Pointer shortcuts; the buttons below are the accessible controls -->
		<button class="side left" tabindex="-1" aria-hidden="true" onclick={() => show(previous)}
		></button>
		<button class="side right" tabindex="-1" aria-hidden="true" onclick={() => show(next)}></button>
	</div>

	<div class="bar">
		<p aria-live="polite">
			<span class="band">{image.band}</span>
			<span class="meta">{image.festival}, {formatDateRange(image.date, image.date)}</span>
		</p>
		<div class="controls">
			<button onclick={() => show(previous)} disabled={!previous} aria-label="Vorheriges Foto">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg>
			</button>
			<button onclick={() => show(next)} disabled={!next} aria-label="Nächstes Foto">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg>
			</button>
			<button onclick={onclose} aria-label="Schließen">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg>
			</button>
		</div>
	</div>
</dialog>

<style>
	dialog {
		width: 100vw;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: black;
		color: white;
	}

	dialog:focus,
	.side:focus {
		outline: none;
	}

	dialog[open] {
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
	}

	.stage {
		position: relative;
		min-height: 0;
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		background: center / contain no-repeat;
	}

	.side {
		position: absolute;
		inset-block: 0;
		width: 50%;
	}

	.left {
		left: 0;
		cursor: w-resize;
	}

	.right {
		right: 0;
		cursor: e-resize;
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem clamp(1rem, 4vw, 4rem);
		padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
	}

	.band,
	.meta {
		display: block;
		line-height: 1.2;
	}

	.band {
		font-size: var(--text-heading);
		font-weight: 200;
		letter-spacing: 0.06em;
	}

	.meta {
		font-size: var(--text-body);
		font-weight: 200;
		letter-spacing: 0.05em;
		color: rgb(255 255 255 / 0.65);
	}

	.controls {
		display: flex;
		flex-shrink: 0;
	}

	.controls button {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		cursor: pointer;
	}

	.controls button:disabled {
		opacity: 0.25;
		cursor: default;
	}

	.controls button:focus-visible {
		outline: 2px solid white;
	}

	svg {
		width: 1.5rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.25;
	}
</style>
