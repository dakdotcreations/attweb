<!-- "Bookings open / closed / Departed" for a scheduled trip; renders nothing for regular packages. -->
<script lang="ts">
	import { tripState, tripStateMeta } from '#lib/bookings.js';
	import { cn } from '#lib/utils.js';

	let {
		startDate,
		bookingsCloseAt = null,
		class: className
	}: { startDate: Date | string | null; bookingsCloseAt?: Date | string | null; class?: string } = $props();

	const current = $derived(tripState({ startDate, bookingsCloseAt }));
</script>

{#if current}
	<span
		class={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap', tripStateMeta[current].class, className)}
	>
		{tripStateMeta[current].label}
	</span>
{/if}
