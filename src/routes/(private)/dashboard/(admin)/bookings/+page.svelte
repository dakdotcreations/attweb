<script lang="ts">
	import { goto } from '$app/navigation';
	import BookingStatusBadge from '#lib/components/admin/bookings/booking-status-badge.svelte';
	import TripStateBadge from '#lib/components/admin/bookings/trip-state-badge.svelte';
	import PageHeader from '#lib/components/admin/page-header.svelte';
	import StatusBadge from '#lib/components/admin/status-badge.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { BOOKING_STATUSES, bookingStatusMeta, formatBookingNumber, lastBookingDay, tripState } from '#lib/bookings.js';
	import { formatDateOnly, formatRelative } from '#lib/format.js';
	import { cn } from '#lib/utils.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import MailIcon from '@lucide/svelte/icons/mail';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import XIcon from '@lucide/svelte/icons/x';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let q = $state('');
	let trip = $state('');
	$effect.pre(() => {
		q = data.filters.q;
		trip = data.filters.trip;
	});

	function href(overrides: Record<string, string | number> = {}) {
		const values: Record<string, string | number> = {
			q: q.trim(),
			trip,
			status: data.filters.status,
			past: data.past ? '1' : '',
			...overrides
		};
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(values)) {
			if (value && !(key === 'page' && value === 1)) params.set(key, String(value));
		}
		return params.size ? `?${params}` : '/dashboard/bookings';
	}

	const apply = () => goto(href({ page: 1 }), { replace: true, reset: false });
	let timer: ReturnType<typeof setTimeout>;

	const tabs = $derived([
		{ value: '', label: 'All', count: data.allCount },
		...BOOKING_STATUSES.map((s) => ({ value: s, label: bookingStatusMeta[s].label, count: data.counts[s].bookings }))
	]);
	const selectedTrip = $derived(data.tripOptions.find((t) => t.id === data.filters.trip) ?? null);
	const tripLabel = $derived(data.tripOptions.find((t) => t.id === trip)?.title ?? 'All trips');
	const hasFilters = $derived(!!(data.filters.q || data.filters.trip || data.filters.status));

	// Updates go out from the team's own mail client, BCC so travellers don't see each other.
	const mailtoAll = $derived(
		selectedTrip && data.emails.length
			? `mailto:?bcc=${data.emails.map(encodeURIComponent).join(',')}&subject=${encodeURIComponent(`Update: ${selectedTrip.title} (${formatDateOnly(selectedTrip.startDate)})`)}`
			: null
	);
	let copied = $state(false);
	async function copyEmails() {
		await navigator.clipboard.writeText(data.emails.join(', '));
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<PageHeader
	title="Bookings"
	description="Places booked on scheduled trips. Give a tour package a departure date to start taking bookings."
/>

<Card.Root class="mb-8">
	<Card.Header class="flex flex-row items-center justify-between gap-4">
		<div>
			<Card.Title>{data.past ? 'Past trips' : 'Upcoming trips'}</Card.Title>
			<Card.Description>
				{data.past ? 'The 30 most recent departures.' : 'Soonest first. Travellers counted from pending and confirmed bookings.'}
			</Card.Description>
		</div>
		<Button variant="ghost" size="sm" href={href({ past: data.past ? '' : '1', page: 1 })}>
			{data.past ? 'Show upcoming' : 'Show past trips'}
		</Button>
	</Card.Header>
	<Card.Content>
		{#if data.trips.length === 0}
			<p class="text-muted-foreground text-sm">
				{#if data.past}
					No past trips.
				{:else}
					No upcoming trips. Open a <a href="/dashboard/packages" class="underline underline-offset-4">tour package</a> and turn on
					<span class="text-foreground font-medium">Scheduled trip</span>.
				{/if}
			</p>
		{:else}
			<div class="overflow-x-auto">
				<Table.Root>
					<Table.Header>
						<Table.Row>
							<Table.Head>Trip</Table.Head>
							<Table.Head>Departs</Table.Head>
							<Table.Head>Bookings</Table.Head>
							<Table.Head class="text-right">Confirmed</Table.Head>
							<Table.Head class="text-right">Pending</Table.Head>
							<Table.Head class="w-0"></Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each data.trips as t (t.id)}
							{@const last = lastBookingDay(t)}
							{@const tState = tripState(t)}
							<Table.Row class={cn(data.filters.trip === t.id && 'bg-muted/60')}>
								<Table.Cell>
									<a href={href({ trip: t.id, page: 1 })} data-sveltekit-reset="false" class="font-medium underline-offset-4 hover:underline">{t.title}</a>
									{#if t.status === 'DRAFT'}<span class="ml-1"><StatusBadge status={t.status} /></span>{/if}
								</Table.Cell>
								<Table.Cell class="whitespace-nowrap">{formatDateOnly(t.startDate)}</Table.Cell>
								<Table.Cell>
									<TripStateBadge startDate={t.startDate} bookingsCloseAt={t.bookingsCloseAt} />
									{#if tState === 'OPEN' && last}
										<span class="text-muted-foreground block text-xs">until {formatDateOnly(last)}</span>
									{/if}
								</Table.Cell>
								<Table.Cell class="text-right tabular-nums">{t.totals.CONFIRMED.travellers}</Table.Cell>
								<Table.Cell class="text-right tabular-nums">{t.totals.PENDING.travellers}</Table.Cell>
								<Table.Cell>
									<Button variant="ghost" size="icon-sm" href="/dashboard/packages/{t.id}" aria-label="Edit {t.title}">
										<PencilIcon />
									</Button>
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>
		{/if}
	</Card.Content>
</Card.Root>

{#if selectedTrip}
	<div class="bg-muted/40 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
		<div>
			<p class="font-medium">{selectedTrip.title}</p>
			<p class="text-muted-foreground text-sm">
				Departs {formatDateOnly(selectedTrip.startDate)} · {data.counts.CONFIRMED.travellers} confirmed, {data.counts.PENDING.travellers} pending
				travellers
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			{#if mailtoAll}
				<Button href={mailtoAll} variant="outline" size="sm">
					<MailIcon data-icon="inline-start" />
					Email everyone ({data.emails.length})
				</Button>
				<Button variant="outline" size="sm" onclick={copyEmails}>
					{#if copied}<CheckIcon data-icon="inline-start" />Copied{:else}<CopyIcon data-icon="inline-start" />Copy emails{/if}
				</Button>
			{/if}
			<Button
				variant="ghost"
				size="sm"
				href={href({ trip: '', page: 1 })}
				onclick={() => (trip = '')}
			>
				<XIcon data-icon="inline-start" />
				All trips
			</Button>
		</div>
	</div>
{/if}

<nav class="mb-4 flex gap-1 overflow-x-auto border-b" aria-label="Filter by status">
	{#each tabs as tab (tab.value)}
		{@const active = data.filters.status === tab.value}
		<a
			href={href({ status: tab.value, page: 1 })}
			data-sveltekit-replacestate
			data-sveltekit-reset="false"
			class={cn(
				'-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm',
				active ? 'border-primary text-foreground font-medium' : 'text-muted-foreground hover:text-foreground border-transparent'
			)}
			aria-current={active ? 'page' : undefined}
		>
			{tab.label}
			<span class="bg-muted rounded-full px-1.5 text-xs tabular-nums">{tab.count}</span>
		</a>
	{/each}
</nav>

<div class="mb-4 flex flex-wrap gap-3">
	<Input
		type="search"
		placeholder="Search name, email, phone, B-number…"
		class="max-w-xs"
		bind:value={q}
		oninput={() => {
			clearTimeout(timer);
			timer = setTimeout(apply, 300);
		}}
	/>
	<Select.Root type="single" bind:value={trip} onValueChange={apply}>
		<Select.Trigger class="w-72"><span class="truncate">{tripLabel}</span></Select.Trigger>
		<Select.Content>
			<Select.Item value="" label="All trips" />
			{#each data.tripOptions as t (t.id)}
				<Select.Item value={t.id} label={`${t.title} · ${formatDateOnly(t.startDate)}`} />
			{/each}
		</Select.Content>
	</Select.Root>
</div>

{#if data.items.length === 0}
	<div class="text-muted-foreground rounded-xl border border-dashed py-16 text-center text-sm">
		{hasFilters ? 'No bookings match these filters.' : 'No bookings yet. They appear here when visitors book a scheduled trip.'}
	</div>
{:else}
	<div class="overflow-x-auto rounded-lg border">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head class="w-20">Ref</Table.Head>
					<Table.Head>Traveller</Table.Head>
					<Table.Head>Trip</Table.Head>
					<Table.Head class="text-right">Travellers</Table.Head>
					<Table.Head>Status</Table.Head>
					<Table.Head class="text-right">Received</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each data.items as booking (booking.id)}
					<Table.Row class={cn('relative', booking.status === 'PENDING' && 'font-medium')}>
						<Table.Cell class="text-muted-foreground tabular-nums">{formatBookingNumber(booking.number)}</Table.Cell>
						<Table.Cell>
							<a href="/dashboard/bookings/{booking.id}" class="after:absolute after:inset-0">{booking.name}</a>
							<div class="text-muted-foreground text-xs font-normal">
								{[booking.email, booking.phone].filter(Boolean).join(' · ')}
							</div>
						</Table.Cell>
						<Table.Cell class="max-w-64 font-normal">
							<span class="block truncate">{booking.package?.title ?? booking.tripTitle}</span>
							<span class="text-muted-foreground text-xs">{formatDateOnly(booking.package?.startDate ?? booking.tripDate)}</span>
						</Table.Cell>
						<Table.Cell class="text-right font-normal tabular-nums">
							{booking.travellers}
							{#if booking.priceOption}<span class="text-muted-foreground block max-w-40 truncate text-xs">{booking.priceOption}</span>{/if}
						</Table.Cell>
						<Table.Cell><BookingStatusBadge status={booking.status} /></Table.Cell>
						<Table.Cell class="text-muted-foreground text-right text-sm font-normal whitespace-nowrap">
							{formatRelative(booking.createdAt)}
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</div>

	{#if data.pageCount > 1}
		<div class="mt-6 flex items-center justify-center gap-2 text-sm">
			<Button variant="outline" size="sm" href={href({ page: data.page - 1 })} disabled={data.page <= 1}>Previous</Button>
			<span class="text-muted-foreground">Page {data.page} of {data.pageCount} · {data.total} bookings</span>
			<Button variant="outline" size="sm" href={href({ page: data.page + 1 })} disabled={data.page >= data.pageCount}>Next</Button>
		</div>
	{/if}
{/if}
