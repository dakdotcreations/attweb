<!--
	A scheduled trip (fixed departure date) or an event on dark forest ground. A calendar tile carries the date,
	and the footer says whether bookings are open and until when.
	feature: one trip on its own, photo beside the details. card: two or more, in a row or grid.
-->
<script lang="ts" module>
	export type TripCardData = {
		title: string;
		slug: string;
		summary: string;
		durationDays: number;
		durationNights: number | null;
		location: string | null;
		/** EVENT: "Register" wording instead of "Book" */
		kind?: 'TOUR' | 'EVENT';
		startDate: Date | string | null;
		bookingsCloseAt: Date | string | null;
		coverImage: { url: string; thumbUrl: string; alt: string } | null;
		fromPrice: { label: string; amountUGX: number | null; amountUSD: number | null } | null;
	};
</script>

<script lang="ts">
	import { lastBookingDay, todayDateOnly, tripState } from '#lib/bookings.js';
	import { formatDateOnly, formatDuration, type Currency } from '#lib/format.js';
	import { cn } from '#lib/utils.js';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import PriceTag from './price-tag.svelte';
	import { LOGO } from './site.js';


	let {
		trip,
		currency,
		variant = 'card',
		size = 'md',
		headingLevel = 3,
		eager = false,
		class: className
	}: {
		trip: TripCardData;
		currency: Currency;
		variant?: 'feature' | 'card';
		/** card only: lg for a pair, md in a grid */
		size?: 'md' | 'lg';
		headingLevel?: 2 | 3;
		eager?: boolean;
		class?: string;
	} = $props();

	const utc = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' });
	const dayFmt = utc({ day: 'numeric' });
	const monthFmt = utc({ month: 'short' });
	const weekdayFmt = utc({ weekday: 'long' });

	const start = $derived(new Date(trip.startDate!));
	const tState = $derived(tripState(trip));
	const lastDay = $derived(lastBookingDay(trip));
	const daysAway = $derived(Math.round((start.getTime() - todayDateOnly().getTime()) / 86_400_000));
	const countdown = $derived(daysAway === 1 ? 'Tomorrow' : daysAway > 1 && daysAway <= 60 ? `In ${daysAway} days` : null);
	const duration = $derived(formatDuration(trip.durationDays, trip.durationNights));
	const src = $derived(trip.coverImage ? (variant === 'feature' || size === 'lg' ? trip.coverImage.url : trip.coverImage.thumbUrl) : null);
	const isEvent = $derived(trip.kind === 'EVENT');
	const status = $derived(
		tState === 'OPEN'
			? lastDay
				? `${isEvent ? 'Register' : 'Book'} by ${formatDateOnly(lastDay)}`
				: isEvent
					? 'Registration open'
					: 'Bookings open'
			: isEvent
				? 'Registration closed'
				: 'Bookings closed'
	);
</script>

{#snippet dateTile(large: boolean)}
	<div
		class={cn(
			'bg-paper text-forest-950 flex flex-col items-center overflow-hidden rounded-sm text-center shadow-lg shadow-black/20',
			large ? 'w-24' : 'w-[4.5rem]'
		)}
	>
		<span class={cn('bg-gold-500 text-forest-950 block w-full font-bold tracking-[0.18em] uppercase', large ? 'py-1.5 text-xs' : 'py-1 text-[0.65rem]')}>
			{monthFmt.format(start)}
		</span>
		<span class={cn('font-display leading-none font-semibold tabular-nums', large ? 'pt-2 text-5xl' : 'pt-1.5 text-4xl')}>{dayFmt.format(start)}</span>
		<span class={cn('text-ink/60 pb-2 font-semibold tabular-nums', large ? 'pt-1 text-xs' : 'text-[0.65rem]')}>{start.getUTCFullYear()}</span>
	</div>
{/snippet}

{#snippet photo()}
	{#if src}
		<img
			{src}
			alt={trip.coverImage?.alt ?? ''}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			class="absolute inset-0 -z-10 size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
		/>
	{:else}
		<div class="absolute inset-0 -z-10 flex items-center justify-center">
			<img src={LOGO.mark} alt="" class="w-1/3 opacity-30 grayscale" loading="lazy" />
		</div>
	{/if}
{/snippet}

{#snippet statusPill()}
	<span
		class={cn(
			'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
			tState === 'OPEN' ? 'bg-gold-500/15 text-gold-300' : 'bg-white/10 text-paper/70'
		)}
	>
		<span class={cn('size-1.5 rounded-full', tState === 'OPEN' ? 'bg-gold-400' : 'bg-paper/50')} aria-hidden="true"></span>
		{status}
	</span>
{/snippet}

{#if variant === 'feature'}
	<article
		class={cn(
			'group bg-forest-900 relative grid overflow-hidden rounded-md ring-1 ring-white/10 lg:grid-cols-[1.2fr_1fr]',
			'outline-2 outline-offset-3 outline-transparent transition-[outline-color] has-[a:focus-visible]:outline-gold-400',
			className
		)}
	>
		<div class="bg-forest-800 relative isolate aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[28rem]">
			{@render photo()}
			<div class="absolute inset-0 -z-10 bg-linear-to-t from-black/50 to-transparent lg:bg-linear-to-r lg:from-transparent lg:to-black/30"></div>
			<div class="absolute top-5 left-5">{@render dateTile(true)}</div>
		</div>
		<div class="text-paper flex flex-col p-7 sm:p-10">
			<p class="text-gold-300 text-xs font-bold tracking-[0.18em] uppercase">
				{weekdayFmt.format(start)} {formatDateOnly(start)}{#if countdown}<span class="text-paper/60"> · {countdown}</span>{/if}
			</p>
			<svelte:element this={`h${headingLevel}`} class="font-display mt-4 text-4xl leading-[0.95] font-semibold text-balance uppercase sm:text-5xl">
				<a href="/tours/{trip.slug}" class="after:absolute after:inset-0 focus-visible:outline-none">{trip.title}</a>
			</svelte:element>
			{#if trip.summary}<p class="text-paper/75 mt-4 text-base leading-relaxed">{trip.summary}</p>{/if}
			<p class="text-paper/85 mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
				<span class="inline-flex items-center gap-1.5"><ClockIcon class="text-gold-400 size-4" />{duration}</span>
				{#if trip.location}<span class="inline-flex items-center gap-1.5"><MapPinIcon class="text-gold-400 size-4" />{trip.location}</span>{/if}
			</p>
			<div class="mt-auto flex flex-wrap items-end justify-between gap-6 pt-8">
				{#if trip.fromPrice}<PriceTag price={trip.fromPrice} {currency} />{/if}
				<div class="flex flex-col items-start gap-3 sm:items-end">
					{@render statusPill()}
					<span
						class="bg-gold-500 text-forest-950 group-hover:bg-gold-400 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-colors"
						aria-hidden="true"
					>
						{tState === 'OPEN' ? (isEvent ? 'Register now' : 'Book your place') : isEvent ? 'View event' : 'View trip'}
						<ArrowRightIcon class="size-4" />
					</span>
				</div>
			</div>
		</div>
	</article>
{:else}
	<article
		class={cn(
			'group bg-forest-900 relative flex h-full flex-col overflow-hidden rounded-md ring-1 ring-white/10',
			'outline-2 outline-offset-3 outline-transparent transition-[outline-color] has-[a:focus-visible]:outline-gold-400',
			className
		)}
	>
		<div class={cn('bg-forest-800 relative isolate overflow-hidden', size === 'lg' ? 'aspect-[16/10]' : 'aspect-[4/3]')}>
			{@render photo()}
			<div class="absolute inset-0 -z-10 bg-linear-to-t from-black/45 to-transparent"></div>
			<div class="absolute top-4 left-4">{@render dateTile(size === 'lg')}</div>
			{#if countdown}
				<span class="bg-forest-950/80 text-paper absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold backdrop-blur">
					{countdown}
				</span>
			{/if}
		</div>
		<div class={cn('text-paper flex flex-1 flex-col', size === 'lg' ? 'p-6 sm:p-8' : 'p-5 sm:p-6')}>
			<svelte:element
				this={`h${headingLevel}`}
				class={cn('font-display leading-[0.95] font-semibold text-balance uppercase', size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl')}
			>
				<a href="/tours/{trip.slug}" class="after:absolute after:inset-0 focus-visible:outline-none">{trip.title}</a>
			</svelte:element>
			<p class="text-paper/75 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
				<span class="inline-flex items-center gap-1.5"><ClockIcon class="text-gold-400 size-4" />{duration}</span>
				{#if trip.location}<span class="inline-flex items-center gap-1.5"><MapPinIcon class="text-gold-400 size-4" />{trip.location}</span>{/if}
			</p>
			{#if size === 'lg' && trip.summary}<p class="text-paper/70 mt-3 line-clamp-2 text-sm leading-relaxed">{trip.summary}</p>{/if}
			<div class="mt-auto pt-6">
				<div class="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
					{#if trip.fromPrice}<PriceTag price={trip.fromPrice} {currency} />{:else}<span></span>{/if}
					{@render statusPill()}
				</div>
			</div>
		</div>
	</article>
{/if}
