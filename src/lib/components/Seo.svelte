<script lang="ts">
	let {
		title,
		path,
		image,
		description = 'Professionelle Konzertfotografie im CVJM Jugendkultur & Musik e.V. Atmosphärische Live-Aufnahmen von Metal- und Rock-Konzerten.'
	}: { title: string; path: string; image?: string; description?: string } = $props();

	const siteUrl = 'https://lux-in-tenebris.de';
	const url = $derived(siteUrl + path);
	const socialImage = $derived(image && `${image}?width=1200&quality=80`);

	function jsonLdScript(data: object): string {
		// Escape "<" so that CMS text can never close the script element
		const json = JSON.stringify(data).replaceAll('<', '\\u003c');
		return '<' + 'script type="application/ld+json">' + json + '<' + '/script>';
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="author" content="Markus Herhoffer" />
	<meta name="robots" content="index, follow" />
	<link rel="canonical" href={url} />

	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:locale" content="de_DE" />
	<meta property="og:site_name" content="Lux in Tenebris" />
	<meta name="twitter:card" content="summary_large_image" />
	{#if socialImage}
		<meta property="og:image" content={socialImage} />
	{/if}

	<!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped in jsonLdScript -->
	{@html jsonLdScript({
		'@context': 'https://schema.org',
		'@type': 'ImageGallery',
		name: title,
		description,
		url,
		author: { '@type': 'Person', name: 'Markus Herhoffer' },
		publisher: {
			'@type': 'Organization',
			name: 'CVJM Jugendkultur & Musik e.V.',
			url: siteUrl,
			email: 'info@blastofeternity.de'
		}
	})}
</svelte:head>
