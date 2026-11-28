<script lang="ts">
	import { bookingStatusMeta, type BookingStatus } from '#lib/bookings.js';
	import { cn } from '#lib/utils.js';

	let { status, class: className }: { status: BookingStatus; class?: string } = $props();
</script>

<span
	class={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap', bookingStatusMeta[status].class, className)}
>
	{bookingStatusMeta[status].label}
</span>
