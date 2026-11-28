<!--
	Homepage: featured tours (regular packages, featured first) as a grid of photo cards with
	ticket stubs, and a link to the full list. Scheduled trips have their own section above.
-->
<script lang="ts">
	import type { Currency } from '#lib/format.js';
	import { cn } from '#lib/utils.js';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import type { ComponentProps } from 'svelte';
	import PackageCard from '../package-card.svelte';
	import { reveal } from '../reveal.js';

	let { packages, currency }: { packages: (ComponentProps<typeof PackageCard>['pkg'] & { id: string })[]; currency: Currency } = $props();

	const count = $derived(packages.length);
</script>

{#if count}
	<section class="bg-paper text-forest-950 py-20 sm:py-28" aria-labelledby="journeys-title">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex flex-wrap items-end justify-between gap-6" {@attach reveal()}>
				<div>
					<span class="bg-gold-500 block h-0.5 w-10" aria-hidden="true"></span>
					<h2 id="journeys-title" class="font-display mt-5 text-5xl leading-[0.95] font-semibold text-balance uppercase sm:text-6xl">Featured tours</h2>
				</div>
				<a
					href="/tours"
					class="border-forest-950/30 hover:bg-forest-950 hover:text-paper inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors"
				>
					More tours <ArrowRightIcon class="size-4" />
				</a>
			</div>

			<ul
				class={cn('mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6', count >= 3 && 'lg:grid-cols-3')}
				{@attach reveal({ selector: ':scope > li', stagger: 0.08 })}
			>
				{#each packages as pkg, i (pkg.id)}
					<li><PackageCard {pkg} {currency} eager={i < 3} /></li>
				{/each}
			</ul>
		</div>
	</section>
{/if}
