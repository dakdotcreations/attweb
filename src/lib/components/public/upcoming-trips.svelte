<!--
	Scheduled trips (fixed departure dates) or events, soonest first, on dark forest ground so they read
	apart from the open-ended tours. The layout follows the count: one trip is a wide feature,
	two sit side by side, three or more form a grid. Past `limit`, a "show all" link appears.
-->
<script lang="ts">
	import type { Currency } from '#lib/format.js';
	import { cn } from '#lib/utils.js';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import { reveal } from './reveal.js';
	import TripCard, { type TripCardData } from './trip-card.svelte';

	let {
		trips,
		currency,
		total = trips.length,
		limit = 6,
		showAllHref = '/tours#upcoming',
		id = 'upcoming',
		title = 'Upcoming trips',
		intro = 'Group departures on fixed dates. Reserve your place before bookings close.',
		eyebrow,
		noun = 'trips'
	}: {
		trips: (TripCardData & { id: string })[];
		currency: Currency;
		/** All upcoming trips, when `trips` is already cut down */
		total?: number;
		limit?: number;
		/** Omit (null) where every trip is already listed */
		showAllHref?: string | null;
		id?: string;
		title?: string;
		intro?: string;
		/** Small line above the title (default: "Next departure" / "Scheduled departures") */
		eyebrow?: string;
		/** For the "Show all N …" link */
		noun?: string;
	} = $props();

	const shown = $derived(trips.slice(0, limit));
	const count = $derived(shown.length);
	const more = $derived(showAllHref && total > limit ? total : 0);
</script>

{#if count}
	<section {id} class="bg-forest-950 text-paper scroll-mt-24 py-20 sm:py-28" aria-labelledby="{id}-title">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex flex-wrap items-end justify-between gap-6" {@attach reveal()}>
				<div class="max-w-2xl">
					<p class="text-gold-400 flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase">
						<span class="bg-gold-500 block h-0.5 w-10" aria-hidden="true"></span>
						{eyebrow ?? (count === 1 ? 'Next departure' : 'Scheduled departures')}
					</p>
					<h2 id="{id}-title" class="font-display mt-5 text-5xl leading-[0.95] font-semibold text-balance uppercase sm:text-6xl">{title}</h2>
					<p class="text-paper/70 mt-5 text-lg leading-relaxed">{intro}</p>
				</div>
				{#if more}
					<a
						href={showAllHref}
						class="border-paper/30 hover:bg-paper hover:text-forest-950 inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors"
					>
						Show all {more} {noun} <ArrowRightIcon class="size-4" />
					</a>
				{/if}
			</div>

			{#if count === 1}
				<div class="mt-12" {@attach reveal({ y: 24 })}>
					<TripCard trip={shown[0]} {currency} variant="feature" eager />
				</div>
			{:else}
				<ul
					class={cn('mt-12 grid grid-cols-1 gap-5 sm:gap-6', count === 2 ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}
					{@attach reveal({ selector: ':scope > li', stagger: 0.08 })}
				>
					{#each shown as trip, i (trip.id)}
						<li><TripCard {trip} {currency} size={count === 2 ? 'lg' : 'md'} eager={i < 3} /></li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}
