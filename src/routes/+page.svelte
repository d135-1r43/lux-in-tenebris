<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import YearGallery from '#lib/components/YearGallery.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	title="Lux in Tenebris - Konzertfotografie"
	path="/"
	image={data.concerts[0]?.images[0]?.url}
/>
<YearGallery {...data} />
