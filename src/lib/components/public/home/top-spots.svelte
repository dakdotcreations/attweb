<!--
	Homepage: the most visited places (managed under Top Spots), as a grid of 4:3 photo cards:
	four in a row when there are exactly four, otherwise three per row.
-->
<script lang="ts">
	import { cn } from '#lib/utils.js';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import { reveal } from '../reveal.js';
	import { LOGO } from '../site.js';

	type Spot = {
		id: string;
		name: string;
		location: string | null;
		summary: string;
		linkUrl: string | null;
		image: { url: string; thumbUrl: string; alt: string } | null;
	};

	let { spots }: { spots: Spot[] } = $props();

	const count = $derived(spots.length);
</script>

{#if count}
	<section class="bg-paper text-forest-950 py-20 sm:py-28" aria-labelledby="top-spots-title">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex flex-wrap items-end justify-between gap-6" {@attach reveal()}>
				<div class="max-w-2xl">
					<span class="bg-gold-500 block h-0.5 w-10" aria-hidden="true"></span>
					<h2 id="top-spots-title" class="font-display mt-5 text-5xl leading-[0.95] font-semibold text-balance uppercase sm:text-6xl">Most visited</h2>
					<p class="text-ink/70 mt-5 text-lg leading-relaxed">The places travellers ask us for most. Tell us which ones you'd like to see and we'll plan the route.</p>
				</div>
				<a
					href="/contact"
					class="border-forest-950/30 hover:bg-forest-950 hover:text-paper inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors"
				>
					Plan a visit <ArrowRightIcon class="size-4" />
				</a>
			</div>

			<ul
				class={cn('mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6', count === 4 ? 'lg:grid-cols-4' : count >= 3 && 'lg:grid-cols-3')}
				{@attach reveal({ selector: ':scope > li', stagger: 0.08 })}
			>
				{#each spots as spot (spot.id)}
					<li>
						<article
							class="group outline-gold-400 relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-md ring-1 ring-forest-950/10 outline-offset-3 has-[a:focus-visible]:outline-2"
						>
							{#if spot.image}
								<img
									src={spot.image.thumbUrl}
									srcset="{spot.image.thumbUrl} 480w, {spot.image.url} 1600w"
									sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
									alt={spot.image.alt}
									loading="lazy"
									decoding="async"
									class="absolute inset-0 -z-10 size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
								/>
							{:else}
								<div class="bg-forest-800 absolute inset-0 -z-10 flex items-center justify-center">
									<img src={LOGO.mark} alt="" class="w-1/3 opacity-30 grayscale" loading="lazy" />
								</div>
							{/if}
							<div class="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/20 to-transparent"></div>
							<div class="text-paper p-5 sm:p-6">
								{#if spot.location}
									<p class="text-gold-300 flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] uppercase">
										<MapPinIcon class="size-3.5" />{spot.location}
									</p>
								{/if}
								<h3 class="font-display mt-2 text-2xl leading-[0.95] font-semibold text-balance uppercase sm:text-3xl">
									<a href={spot.linkUrl ?? '/contact'} class="after:absolute after:inset-0 focus-visible:outline-none">
										{spot.name}
									</a>
								</h3>
								{#if spot.summary}<p class="text-paper/80 mt-2 line-clamp-2 text-sm leading-relaxed">{spot.summary}</p>{/if}
							</div>
						</article>
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/if}
