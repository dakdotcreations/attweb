<script lang="ts">
	import { JsonForm } from '#lib/admin/json-form.svelte.js';
	import DeleteButton from '#lib/components/admin/form/delete-button.svelte';
	import EditorLayout from '#lib/components/admin/form/editor-layout.svelte';
	import GalleryField from '#lib/components/admin/form/gallery-field.svelte';
	import ImageField from '#lib/components/admin/form/image-field.svelte';
	import PublishFields from '#lib/components/admin/form/publish-fields.svelte';
	import RichTextEditor from '#lib/components/admin/form/rich-text-editor.svelte';
	import SeoFields from '#lib/components/admin/form/seo-fields.svelte';
	import SlugField from '#lib/components/admin/form/slug-field.svelte';
	import TextListField from '#lib/components/admin/form/text-list-field.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import { PACKAGE_KINDS, packageKindMeta, type PackageKind } from '#lib/packages.js';
	import ShapesIcon from '@lucide/svelte/icons/shapes';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import type { MediaRef } from '#lib/media.js';
	import type { PublishStatus } from '#lib/schemas/common.js';
	import type { PackageInput, PackagePriceInput } from '#lib/schemas/packages.js';
	import PriceTiersField from './price-tiers-field.svelte';
	import TripStateBadge from '#lib/components/admin/bookings/trip-state-badge.svelte';
	import { lastBookingDay, tripEndDate } from '#lib/bookings.js';
	import { formatDateOnly, toDateInputValue } from '#lib/format.js';
	import CalendarDaysIcon from '@lucide/svelte/icons/calendar-days';
	import CalendarXIcon from '@lucide/svelte/icons/calendar-x';
	import TicketIcon from '@lucide/svelte/icons/ticket';
	import FileTextIcon from '@lucide/svelte/icons/file-text';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import SunIcon from '@lucide/svelte/icons/sun';
	import TextAlignStartIcon from '@lucide/svelte/icons/text-align-start';
	import TypeIcon from '@lucide/svelte/icons/type';

	type Pkg = {
		id: string;
		title: string;
		slug: string;
		summary: string;
		description: string;
		durationDays: number;
		durationNights: number | null;
		location: string | null;
		kind: PackageKind;
		startDate: Date | null;
		bookingsCloseAt: Date | null;
		featured: boolean;
		status: PublishStatus;
		sortOrder: number;
		seoTitle: string | null;
		seoDescription: string | null;
		coverImage: MediaRef | null;
		serviceIds: string[];
		prices: PackagePriceInput[];
		highlights: string[];
		inclusions: string[];
		exclusions: string[];
		gallery: MediaRef[];
	};

	type Totals = Record<'PENDING' | 'CONFIRMED' | 'CANCELLED', { bookings: number; travellers: number }>;

	let {
		pkg,
		services,
		bookingTotals = null,
		canViewBookings = false
	}: {
		pkg: Pkg | null;
		services: { id: string; name: string; status: PublishStatus }[];
		/** Bookings on this trip so far (existing packages only) */
		bookingTotals?: Totals | null;
		/** Bookings are ADMIN-only; editors see the counts without the link */
		canViewBookings?: boolean;
	} = $props();

	// svelte-ignore state_referenced_locally
	const p = pkg;
	let values = $state({
		title: p?.title ?? '',
		slug: p?.slug ?? '',
		summary: p?.summary ?? '',
		description: p?.description ?? '',
		durationDays: p?.durationDays ?? 1,
		durationNights: p?.durationNights ?? null,
		location: p?.location ?? '',
		kind: p?.kind ?? ('TOUR' as PackageKind),
		startDate: toDateInputValue(p?.startDate),
		bookingsCloseAt: toDateInputValue(p?.bookingsCloseAt),
		featured: p?.featured ?? false,
		status: p?.status ?? ('DRAFT' as PublishStatus),
		sortOrder: p?.sortOrder ?? 0,
		seoTitle: p?.seoTitle ?? '',
		seoDescription: p?.seoDescription ?? '',
		coverImage: p?.coverImage ?? null,
		serviceIds: p?.serviceIds ?? [],
		prices: (p?.prices ?? []).map(({ label, tier, amountUGX, amountUSD, isFromPrice }) => ({
			label,
			tier,
			amountUGX,
			amountUSD,
			isFromPrice
		})),
		highlights: p?.highlights ?? [],
		inclusions: p?.inclusions ?? [],
		exclusions: p?.exclusions ?? [],
		gallery: p?.gallery ?? []
	});

	// A package with a departure date is a scheduled trip: its page takes bookings, not inquiries.
	// Events always have a date, so they are always scheduled.
	let scheduled = $state(!!p?.startDate || p?.kind === 'EVENT');
	const isEvent = $derived(values.kind === 'EVENT');
	$effect(() => {
		if (isEvent) scheduled = true;
	});

	const form = new JsonForm<PackageInput>(() => {
		const { coverImage, gallery, startDate, bookingsCloseAt, ...rest } = values;
		return {
			...rest,
			startDate: scheduled ? startDate : '',
			bookingsCloseAt: scheduled ? bookingsCloseAt : '',
			coverImageId: coverImage?.id ?? null,
			galleryIds: gallery.map((g) => g.id)
		};
	});
	const errors = $derived(form.errors);

	/** Errors for one bullet list, keyed by row index. */
	function listErrors(prefix: string) {
		const out: Record<number, string> = {};
		for (const [key, message] of Object.entries(errors)) {
			const match = key.match(new RegExp(`^${prefix}\\.(\\d+)$`));
			if (match) out[Number(match[1])] = message;
		}
		return out;
	}

	const schedule = $derived({
		startDate: values.startDate ? `${values.startDate}T00:00:00Z` : null,
		bookingsCloseAt: values.bookingsCloseAt ? `${values.bookingsCloseAt}T00:00:00Z` : null
	});
	const lastDay = $derived(lastBookingDay(schedule));
	const returnDate = $derived(
		schedule.startDate && values.durationDays > 1 ? tripEndDate(schedule.startDate, values.durationDays) : null
	);
	const activeTotals = $derived(
		bookingTotals
			? {
					bookings: bookingTotals.PENDING.bookings + bookingTotals.CONFIRMED.bookings,
					confirmed: bookingTotals.CONFIRMED.travellers,
					pending: bookingTotals.PENDING.travellers
				}
			: null
	);

	function toggleService(id: string, checked: boolean) {
		values.serviceIds = checked
			? [...values.serviceIds, id]
			: values.serviceIds.filter((s) => s !== id);
	}
</script>

<EditorLayout
	title={pkg ? pkg.title : 'New tour package'}
	backHref="/dashboard/packages"
	backLabel="Tour packages"
	{form}
	isNew={!pkg}
>
	{#snippet main()}
		<Card.Root>
			<Card.Content>
				<Field.Group>
					<Field.Field data-invalid={errors.title ? true : undefined}>
						<Field.Label for="title"><TypeIcon />Title</Field.Label>
						<Input id="title" bind:value={values.title} maxlength={150} aria-invalid={errors.title ? true : undefined} />
						{#if errors.title}<Field.Error>{errors.title}</Field.Error>{/if}
					</Field.Field>
					<SlugField bind:value={values.slug} source={values.title} prefix="/tours/" locked={!!pkg} error={errors.slug} />
					<Field.Field data-invalid={errors.summary ? true : undefined}>
						<Field.Label for="summary"><TextAlignStartIcon />Summary</Field.Label>
						<Textarea id="summary" bind:value={values.summary} maxlength={300} rows={2} />
						<Field.Description>Shown on package cards and in search results.</Field.Description>
						{#if errors.summary}<Field.Error>{errors.summary}</Field.Error>{/if}
					</Field.Field>
					<div class="grid gap-4 sm:grid-cols-3">
						<Field.Field data-invalid={errors.durationDays ? true : undefined}>
							<Field.Label for="durationDays"><SunIcon />Days</Field.Label>
							<Input id="durationDays" type="number" min={1} max={365} bind:value={values.durationDays} />
							{#if errors.durationDays}<Field.Error>{errors.durationDays}</Field.Error>{/if}
						</Field.Field>
						<Field.Field data-invalid={errors.durationNights ? true : undefined}>
							<Field.Label for="durationNights"><MoonIcon />Nights</Field.Label>
							<Input id="durationNights" type="number" min={0} max={365} bind:value={values.durationNights} placeholder="Optional" />
							{#if errors.durationNights}<Field.Error>{errors.durationNights}</Field.Error>{/if}
						</Field.Field>
						<Field.Field data-invalid={errors.location ? true : undefined}>
							<Field.Label for="location"><MapPinIcon />Location</Field.Label>
							<Input id="location" bind:value={values.location} maxlength={120} placeholder="e.g. Bwindi" />
							{#if errors.location}<Field.Error>{errors.location}</Field.Error>{/if}
						</Field.Field>
					</div>
					<Field.Field data-invalid={errors.description ? true : undefined}>
						<Field.Label><FileTextIcon />Overview</Field.Label>
						<RichTextEditor bind:value={values.description} invalid={!!errors.description} />
						<Field.Description>Describe the experience. Keep it to an overview, not a day-by-day itinerary.</Field.Description>
						{#if errors.description}<Field.Error>{errors.description}</Field.Error>{/if}
					</Field.Field>
				</Field.Group>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Pricing</Card.Title>
				<Card.Description>
					Every price is per person. Give each option a tier (Classic, Comfort or Gold) and enter UGX and/or USD; visitors see the
					currency for their location.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<PriceTiersField bind:value={values.prices} {errors} />
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header><Card.Title>Highlights</Card.Title></Card.Header>
			<Card.Content>
				<TextListField
					bind:value={values.highlights}
					placeholder="e.g. Track mountain gorillas with expert guides"
					addLabel="Add highlight"
					errors={listErrors('highlights')}
				/>
			</Card.Content>
		</Card.Root>

		<div class="grid gap-6 xl:grid-cols-2">
			<Card.Root>
				<Card.Header><Card.Title>Included</Card.Title></Card.Header>
				<Card.Content>
					<TextListField
						bind:value={values.inclusions}
						placeholder="e.g. Gorilla permit"
						addLabel="Add inclusion"
						errors={listErrors('inclusions')}
					/>
				</Card.Content>
			</Card.Root>
			<Card.Root>
				<Card.Header><Card.Title>Not included</Card.Title></Card.Header>
				<Card.Content>
					<TextListField
						bind:value={values.exclusions}
						placeholder="e.g. International flights"
						addLabel="Add exclusion"
						errors={listErrors('exclusions')}
					/>
				</Card.Content>
			</Card.Root>
		</div>

		<Card.Root>
			<Card.Header>
				<Card.Title>Gallery</Card.Title>
				<Card.Description>Shown on the package page in this order.</Card.Description>
			</Card.Header>
			<Card.Content>
				<GalleryField bind:value={values.gallery} />
				{#if errors.galleryIds}<p class="text-destructive mt-2 text-sm">{errors.galleryIds}</p>{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header><Card.Title>Search engines</Card.Title></Card.Header>
			<Card.Content>
				<SeoFields
					bind:title={values.seoTitle}
					bind:description={values.seoDescription}
					fallbackTitle={values.title}
					fallbackDescription={values.summary}
					{errors}
				/>
			</Card.Content>
		</Card.Root>
	{/snippet}

	{#snippet aside()}
		<PublishFields bind:status={values.status} bind:sortOrder={values.sortOrder} {errors}>
			<Field.Field orientation="horizontal">
				<Switch id="featured" bind:checked={values.featured} />
				<Field.Label for="featured" class="font-normal">Feature on homepage</Field.Label>
			</Field.Field>
		</PublishFields>

		<Card.Root>
			<Card.Header>
				<Card.Title class="flex items-center gap-2"><ShapesIcon class="size-4" />Type</Card.Title>
				<Card.Description>{packageKindMeta[values.kind].description}</Card.Description>
			</Card.Header>
			<Card.Content>
				<Select.Root type="single" bind:value={values.kind}>
					<Select.Trigger id="kind" class="w-full" aria-label="Type">{packageKindMeta[values.kind].label}</Select.Trigger>
					<Select.Content>
						{#each PACKAGE_KINDS as k (k)}<Select.Item value={k} label={packageKindMeta[k].label} />{/each}
					</Select.Content>
				</Select.Root>
			</Card.Content>
		</Card.Root>

		<Card.Root class={scheduled ? 'ring-primary/40 ring-2' : undefined}>
			<Card.Header>
				<Card.Title class="flex items-center gap-2">
					<TicketIcon class="size-4" />{isEvent ? 'Event date' : 'Scheduled trip'}
					{#if scheduled}<TripStateBadge startDate={schedule.startDate} bookingsCloseAt={schedule.bookingsCloseAt} />{/if}
				</Card.Title>
				<Card.Description>
					{isEvent ? 'The event takes registrations' : 'A trip on a set date. Its page shows a booking form'} (email required, for updates)
					instead of the inquiry form.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<Field.Group>
					{#if !isEvent}
						<Field.Field orientation="horizontal">
							<Switch id="scheduled" bind:checked={scheduled} />
							<Field.Label for="scheduled" class="font-normal">Takes bookings for a set date</Field.Label>
						</Field.Field>
					{/if}
					{#if scheduled}
						<Field.Field data-invalid={errors.startDate ? true : undefined}>
							<Field.Label for="startDate"><CalendarDaysIcon />{isEvent ? 'Event date' : 'Departure date'}</Field.Label>
							<Input id="startDate" type="date" bind:value={values.startDate} aria-invalid={errors.startDate ? true : undefined} />
							{#if returnDate}<Field.Description>{isEvent ? 'Ends' : 'Returns'} {formatDateOnly(returnDate)} ({values.durationDays} days).</Field.Description>{/if}
							{#if errors.startDate}<Field.Error>{errors.startDate}</Field.Error>{/if}
						</Field.Field>
						<Field.Field data-invalid={errors.bookingsCloseAt ? true : undefined}>
							<Field.Label for="bookingsCloseAt"><CalendarXIcon />{isEvent ? 'Registration closes on' : 'Bookings close on'}</Field.Label>
							<Input
								id="bookingsCloseAt"
								type="date"
								max={values.startDate || undefined}
								bind:value={values.bookingsCloseAt}
								aria-invalid={errors.bookingsCloseAt ? true : undefined}
							/>
							<Field.Description>
								{#if lastDay}
									Last day to book: <strong>{formatDateOnly(lastDay)}</strong>.
								{/if}
								Optional: leave empty to take bookings until departure, or set today to close them now.
							</Field.Description>
							{#if errors.bookingsCloseAt}<Field.Error>{errors.bookingsCloseAt}</Field.Error>{/if}
						</Field.Field>
					{/if}
					{#if activeTotals && (scheduled || activeTotals.bookings)}
						<div class="bg-muted/60 rounded-lg p-3 text-sm">
							<p class="font-medium">
								{activeTotals.bookings} booking{activeTotals.bookings === 1 ? '' : 's'}
							</p>
							<p class="text-muted-foreground text-xs">
								{activeTotals.confirmed} travellers confirmed · {activeTotals.pending} pending
							</p>
							{#if canViewBookings && pkg}
								<a href="/dashboard/bookings?trip={pkg.id}" class="mt-1 inline-block text-xs font-medium underline underline-offset-4">View bookings</a>
							{/if}
							{#if !scheduled && activeTotals.bookings}
								<p class="text-muted-foreground mt-2 text-xs">Turning this off brings back the inquiry form. Existing bookings are kept.</p>
							{/if}
						</div>
					{/if}
				</Field.Group>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header><Card.Title>Cover image</Card.Title></Card.Header>
			<Card.Content>
				<ImageField bind:value={values.coverImage} label="Cover image" />
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Services</Card.Title>
				<Card.Description>Tag the categories this package belongs to.</Card.Description>
			</Card.Header>
			<Card.Content>
				{#if services.length === 0}
					<p class="text-muted-foreground text-sm">
						No services yet. <a href="/dashboard/services/new" class="underline">Create one</a>.
					</p>
				{:else}
					<div class="space-y-2.5">
						{#each services as service (service.id)}
							<div class="flex items-center gap-2">
								<Checkbox
									id="service-{service.id}"
									checked={values.serviceIds.includes(service.id)}
									onCheckedChange={(checked) => toggleService(service.id, checked === true)}
								/>
								<Label for="service-{service.id}" class="font-normal">
									{service.name}
									{#if service.status === 'DRAFT'}<span class="text-muted-foreground text-xs">(draft)</span>{/if}
								</Label>
							</div>
						{/each}
					</div>
				{/if}
			</Card.Content>
		</Card.Root>
	{/snippet}

	{#snippet danger()}
		<DeleteButton
			label="Delete package"
			title="Delete this package?"
			description="Its prices, highlights and gallery links are removed. Gallery images stay in the media library."
		/>
	{/snippet}
</EditorLayout>
