<script lang="ts">
	import TopSpotForm from '#lib/components/admin/top-spots/top-spot-form.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<!-- Re-create the form when switching records (e.g. after "new" redirects to the saved id). -->
{#key data.spot?.id ?? 'new'}
	<TopSpotForm spot={data.spot} />
{/key}
