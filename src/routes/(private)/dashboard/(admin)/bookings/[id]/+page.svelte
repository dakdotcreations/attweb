<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import BookingStatusBadge from '#lib/components/admin/bookings/booking-status-badge.svelte';
	import TripStateBadge from '#lib/components/admin/bookings/trip-state-badge.svelte';
	import DeleteButton from '#lib/components/admin/form/delete-button.svelte';
	import PageHeader from '#lib/components/admin/page-header.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { BOOKING_STATUSES, bookingStatusMeta, formatBookingNumber, tripEndDate, type BookingStatus } from '#lib/bookings.js';
	import { formatDateOnly, formatDateTime } from '#lib/format.js';
	import { whatsappLink } from '#lib/inquiries.js';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import MailIcon from '@lucide/svelte/icons/mail';
	import MessageCircleIcon from '@lucide/svelte/icons/message-circle';
	import PhoneIcon from '@lucide/svelte/icons/phone';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const booking = $derived(data.booking);
	const reference = $derived(formatBookingNumber(booking.number));
	const trip = $derived(booking.package);
	const departs = $derived(trip?.startDate ?? booking.tripDate);
	const rescheduled = $derived(!!trip?.startDate && formatDateOnly(trip.startDate) !== formatDateOnly(booking.tripDate));
	const firstName = $derived(booking.name.split(' ')[0] ?? '');
	const greeting = $derived(`Hi ${firstName}, this is Altura Tours & Travel about your booking ${reference} for ${booking.tripTitle}.`);
	const whatsapp = $derived(whatsappLink(booking.phone, greeting));
	const mailto = $derived(
		`mailto:${booking.email}?subject=${encodeURIComponent(`Your booking ${reference} – ${booking.tripTitle}`)}&body=${encodeURIComponent(`${greeting}\n\n`)}`
	);

	let nextStatus = $state<BookingStatus>('PENDING');
	let notify = $state(true);
	let note = $state('');
	let staffNotes = $state('');
	$effect.pre(() => {
		nextStatus = booking.status;
		staffNotes = booking.staffNotes;
	});

	let busy = $state<'status' | 'notes' | null>(null);
	let error = $state<string | null>(null);
	let feedback = $state<string | null>(null);

	const submit =
		(kind: 'status' | 'notes'): SubmitFunction =>
		() => {
			busy = kind;
			error = null;
			feedback = null;
			return async ({ result, update }) => {
				busy = null;
				if (result.type === 'failure') {
					const errors = (result.data?.errors ?? {}) as Record<string, string>;
					error = Object.values(errors)[0] ?? (result.data?.message as string) ?? 'Something went wrong.';
					return;
				}
				if (result.type === 'success') {
					if (kind === 'status') {
						note = '';
						feedback = result.data?.emailFailed
							? 'Status updated, but the email to the customer could not be sent.'
							: result.data?.emailed
								? `Status updated and ${booking.email} was emailed.`
								: 'Status updated.';
					} else {
						feedback = 'Notes saved.';
					}
				}
				await update({ reset: false });
			};
		};
</script>

<a href="/dashboard/bookings" class="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-1 text-sm">
	<ArrowLeftIcon class="size-4" />
	Bookings
</a>

<PageHeader title="{reference} · {booking.name}">
	{#snippet actions()}
		<BookingStatusBadge status={booking.status} class="px-3 py-1 text-sm" />
	{/snippet}
</PageHeader>

<div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
	<div class="min-w-0 space-y-6">
		<Card.Root>
			<Card.Header>
				<Card.Title>Trip</Card.Title>
				{#if trip}
					<Card.Description class="flex flex-wrap items-center gap-2">
						<TripStateBadge startDate={trip.startDate} bookingsCloseAt={trip.bookingsCloseAt} />
						<a href="/dashboard/bookings?trip={trip.id}" class="underline-offset-4 hover:underline">All bookings for this trip</a>
					</Card.Description>
				{/if}
			</Card.Header>
			<Card.Content class="space-y-4">
				<dl class="grid gap-3 text-sm sm:grid-cols-2">
					<div class="sm:col-span-2">
						<dt class="text-muted-foreground">Trip</dt>
						<dd class="font-medium">
							{#if trip}
								<a href="/dashboard/packages/{trip.id}" class="underline-offset-4 hover:underline">{trip.title}</a>
							{:else}
								{booking.tripTitle} <span class="text-muted-foreground text-xs font-normal">(package deleted)</span>
							{/if}
						</dd>
					</div>
					<div>
						<dt class="text-muted-foreground">Departs</dt>
						<dd>
							{formatDateOnly(departs)}
							{#if trip && trip.durationDays > 1}<span class="text-muted-foreground"> → {formatDateOnly(tripEndDate(departs, trip.durationDays))}</span>{/if}
							{#if rescheduled}<span class="text-muted-foreground block text-xs">Booked for {formatDateOnly(booking.tripDate)}, since rescheduled</span>{/if}
						</dd>
					</div>
					<div><dt class="text-muted-foreground">Travellers</dt><dd class="tabular-nums">{booking.travellers}</dd></div>
					<div><dt class="text-muted-foreground">Price option</dt><dd>{booking.priceOption ?? '—'}</dd></div>
					{#if booking.currency}<div><dt class="text-muted-foreground">Viewing prices in</dt><dd>{booking.currency}</dd></div>{/if}
				</dl>
				<div>
					<p class="text-muted-foreground mb-1 text-sm">Message from the customer</p>
					{#if booking.message}
						<p class="bg-muted/50 rounded-lg p-3 text-sm whitespace-pre-line">{booking.message}</p>
					{:else}
						<p class="text-muted-foreground text-sm">None</p>
					{/if}
				</div>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header><Card.Title>Contact</Card.Title></Card.Header>
			<Card.Content class="space-y-4">
				<dl class="grid gap-3 text-sm sm:grid-cols-2">
					<div><dt class="text-muted-foreground">Email</dt><dd class="break-all">{booking.email}</dd></div>
					<div><dt class="text-muted-foreground">Phone / WhatsApp</dt><dd>{booking.phone ?? '—'}</dd></div>
					<div><dt class="text-muted-foreground">Country</dt><dd>{booking.country ?? '—'}</dd></div>
				</dl>
				<div class="flex flex-wrap gap-2">
					<Button href={mailto} variant="outline">
						<MailIcon data-icon="inline-start" />
						Email
					</Button>
					{#if whatsapp}
						<Button href={whatsapp} target="_blank" rel="noreferrer" class="bg-[#22C55E] text-white hover:bg-[#16a34a]">
							<MessageCircleIcon data-icon="inline-start" />
							WhatsApp
						</Button>
					{/if}
					{#if booking.phone}
						<Button href="tel:{booking.phone.replace(/[^\d+]/g, '')}" variant="outline">
							<PhoneIcon data-icon="inline-start" />
							Call
						</Button>
					{/if}
				</div>
			</Card.Content>
		</Card.Root>

		<p class="text-muted-foreground text-xs">
			Booked {formatDateTime(booking.createdAt)} on the website
			{#if booking.sourceUrl}· from <span class="break-all">{booking.sourceUrl}</span>{/if}
		</p>
	</div>

	<div class="space-y-6">
		<Card.Root>
			<Card.Header><Card.Title>Status</Card.Title></Card.Header>
			<Card.Content>
				<form method="POST" action="?/status" use:enhance={submit('status')} class="space-y-3">
					<Select.Root type="single" name="status" bind:value={nextStatus}>
						<Select.Trigger class="w-full">
							<BookingStatusBadge status={nextStatus} />
							<span class="text-muted-foreground ml-1 truncate text-xs">{bookingStatusMeta[nextStatus].description}</span>
						</Select.Trigger>
						<Select.Content>
							{#each BOOKING_STATUSES as s (s)}
								<Select.Item value={s} label={bookingStatusMeta[s].label}>
									<BookingStatusBadge status={s} />
									<span class="text-muted-foreground text-xs">{bookingStatusMeta[s].description}</span>
								</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>
					{#if nextStatus !== booking.status}
						<div class="flex items-center gap-2">
							<Checkbox id="notify" name="notify" bind:checked={notify} />
							<Label for="notify" class="font-normal">Email the customer about this</Label>
						</div>
						{#if notify}
							<Textarea
								name="note"
								bind:value={note}
								rows={3}
								maxlength={2000}
								placeholder="Message to include (optional), e.g. pickup time and what to bring"
							/>
						{/if}
						<Button type="submit" class="w-full" disabled={busy === 'status'}>
							{busy === 'status' ? 'Updating…' : `Mark as ${bookingStatusMeta[nextStatus].label}`}
						</Button>
					{/if}
				</form>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Team notes</Card.Title>
				<Card.Description>Internal only. Payments, room sharing, dietary needs…</Card.Description>
			</Card.Header>
			<Card.Content>
				<form method="POST" action="?/notes" use:enhance={submit('notes')} class="space-y-2">
					<Textarea name="staffNotes" bind:value={staffNotes} rows={5} maxlength={5000} />
					<div class="flex justify-end">
						<Button type="submit" size="sm" variant="outline" disabled={busy === 'notes' || staffNotes === booking.staffNotes}>
							{busy === 'notes' ? 'Saving…' : 'Save notes'}
						</Button>
					</div>
				</form>
			</Card.Content>
		</Card.Root>

		{#if error}<p class="text-destructive text-sm" role="alert">{error}</p>{/if}
		{#if feedback}<p class="text-muted-foreground text-sm" role="status">{feedback}</p>{/if}
	</div>
</div>

<div class="mt-10 flex justify-end border-t pt-6">
	<DeleteButton
		label="Delete booking"
		title="Delete booking {reference}?"
		description="It's removed permanently. To keep a record, mark it Cancelled instead."
	/>
</div>
