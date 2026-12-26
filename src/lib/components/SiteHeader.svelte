<script lang="ts">
	import { resolve } from '$app/paths';

	let {
		years,
		year,
		yearUrl
	}: { years: number[]; year: number; yearUrl: (year: number) => string } = $props();
</script>

<header>
	<div class="brand">
		<h1>
			<a href={resolve('/')} aria-label="Lux in Tenebris">
				LUX<span class="cross">☩</span>IN<span class="cross">☩</span>TENEBRIS
			</a>
		</h1>
		<p>Konzertfotografie im CVJM Jugendkultur & Musik e.V.</p>
	</div>

	<div class="links">
		<nav aria-label="Jahre">
			{#each years as target (target)}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- yearUrl resolves -->
				<a href={yearUrl(target)} aria-current={target === year ? 'page' : undefined}>{target}</a>
			{/each}
		</nav>
		<div class="social">
			<a
				href="https://www.instagram.com/lux.in.tenebris.fotografie/"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Instagram"
			>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
					<rect x="2" y="2" width="20" height="20" rx="5" />
					<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
					<path d="M17.5 6.5h.01" stroke-linecap="round" />
				</svg>
			</a>
			<a
				href="https://pixelfed.de/luxintenebris"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Pixelfed"
			>
				<svg viewBox="12.5 12.5 50 50" fill="currentColor">
					<path
						transform="translate(12.5,12.5)"
						fill-rule="evenodd"
						d="M 25,50 C 11.192881,50 0,38.807119 0,25 0,11.192881 11.192881,0 25,0 38.807119,0 50,11.192881 50,25 50,38.807119 38.807119,50 25,50 Z M 23.015316,30.458015 h 4.586148 c 4.320335,0 7.822658,-3.409518 7.822658,-7.615371 0,-4.205853 -3.502323,-7.615371 -7.822658,-7.615371 h -6.619172 c -2.492501,0 -4.513072,1.967029 -4.513072,4.393483 v 17.100022 z"
					/>
				</svg>
			</a>
		</div>
	</div>
</header>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1.5rem 3rem;
	}

	h1 {
		font-size: clamp(1.75rem, 3vw, 2.75rem);
		font-weight: 100;
		line-height: 1;
		letter-spacing: 0.25em;
		white-space: nowrap;
	}

	.cross {
		position: relative;
		top: -0.06em;
		margin-inline: 0.1em;
		color: rgb(255 255 255 / 0.4);
	}

	p {
		margin-top: 0.5rem;
		font-size: 1.125rem;
		font-weight: 200;
		letter-spacing: 0.08em;
		color: rgb(255 255 255 / 0.65);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 2rem;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.25rem;
		font-size: clamp(1.75rem, 3vw, 2.75rem);
		font-weight: 100;
		line-height: 1;
		letter-spacing: 0.04em;
	}

	a {
		transition: color 200ms;
	}

	nav a {
		padding-block: 0.25rem;
		color: rgb(255 255 255 / 0.55);
	}

	nav a:hover,
	nav a[aria-current] {
		color: white;
	}

	nav a[aria-current] {
		font-weight: 400;
	}

	.social {
		display: flex;
		gap: 0.5rem;
	}

	.social a {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		color: rgb(255 255 255 / 0.55);
	}

	.social a:hover {
		color: white;
	}

	a:focus-visible {
		outline: 2px solid white;
		outline-offset: 2px;
	}

	svg {
		width: 1.5rem;
	}
</style>
