<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import YearGallery from '#lib/components/YearGallery.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	title="{data.image.band}, {data.image.festival} - Lux in Tenebris"
	path="/foto/{data.image.id}"
	image={data.image.url}
	description="{data.image.band} live: {data.image.festival}, {data.image
		.year}. Konzertfotografie von Lux in Tenebris."
/>
<YearGallery years={data.years} year={data.year} concerts={data.concerts} photoId={data.image.id} />
