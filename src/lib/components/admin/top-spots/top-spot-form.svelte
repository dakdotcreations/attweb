<script lang="ts">
	import { JsonForm } from '#lib/admin/json-form.svelte.js';
	import DeleteButton from '#lib/components/admin/form/delete-button.svelte';
	import EditorLayout from '#lib/components/admin/form/editor-layout.svelte';
	import ImageField from '#lib/components/admin/form/image-field.svelte';
	import PublishFields from '#lib/components/admin/form/publish-fields.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import type { MediaRef } from '#lib/media.js';
	import type { PublishStatus } from '#lib/schemas/common.js';
	import type { TopSpotInput } from '#lib/schemas/top-spots.js';
	import LinkIcon from '@lucide/svelte/icons/link';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import MountainIcon from '@lucide/svelte/icons/mountain';
	import TextAlignStartIcon from '@lucide/svelte/icons/text-align-start';

	type Spot = {
		id: string;
		name: string;
		location: string | null;
		summary: string;
		linkUrl: string | null;
		status: PublishStatus;
		sortOrder: number;
		image: MediaRef | null;
	};

	let { spot }: { spot: Spot | null } = $props();

	// Initial values only; the {#key} in the page recreates this component per record.
	// svelte-ignore state_referenced_locally
	const s = spot;
	let values = $state({
		name: s?.name ?? '',
		location: s?.location ?? '',
		summary: s?.summary ?? '',
		linkUrl: s?.linkUrl ?? '',
		status: s?.status ?? ('DRAFT' as PublishStatus),
		sortOrder: s?.sortOrder ?? 0,
		image: s?.image ?? null
	});

	const form = new JsonForm<TopSpotInput>(() => {
		const { image, ...rest } = values;
		return { ...rest, imageId: image?.id ?? null };
	});
	const errors = $derived(form.errors);
</script>

<EditorLayout
	title={spot ? spot.name : 'New top spot'}
	description={spot ? undefined : 'A popular place shown in the homepage "Most visited" section.'}
	backHref="/dashboard/top-spots"
	backLabel="Top Spots"
	{form}
	isNew={!spot}
>
	{#snippet main()}
		<Card.Root>
			<Card.Content>
				<Field.Group>
					<Field.Field data-invalid={errors.name ? true : undefined}>
						<Field.Label for="name"><MountainIcon />Name</Field.Label>
						<Input id="name" bind:value={values.name} maxlength={120} placeholder="e.g. Bwindi Impenetrable Forest" aria-invalid={errors.name ? true : undefined} />
						{#if errors.name}<Field.Error>{errors.name}</Field.Error>{/if}
					</Field.Field>
					<Field.Field data-invalid={errors.location ? true : undefined}>
						<Field.Label for="location"><MapPinIcon />Location</Field.Label>
						<Input id="location" bind:value={values.location} maxlength={120} placeholder="e.g. South-western Uganda" />
						{#if errors.location}<Field.Error>{errors.location}</Field.Error>{/if}
					</Field.Field>
					<Field.Field data-invalid={errors.summary ? true : undefined}>
						<Field.Label for="summary"><TextAlignStartIcon />Summary</Field.Label>
						<Textarea id="summary" bind:value={values.summary} maxlength={240} rows={3} placeholder="One or two lines on why people go." />
						{#if errors.summary}<Field.Error>{errors.summary}</Field.Error>{/if}
					</Field.Field>
					<Field.Field data-invalid={errors.linkUrl ? true : undefined}>
						<Field.Label for="linkUrl"><LinkIcon />Link</Field.Label>
						<Input id="linkUrl" bind:value={values.linkUrl} maxlength={300} placeholder="/services/guided-wildlife-safaris" aria-invalid={errors.linkUrl ? true : undefined} />
						<Field.Description>Optional. A page on this site, such as a service or a tour. Empty: the card links to the contact page.</Field.Description>
						{#if errors.linkUrl}<Field.Error>{errors.linkUrl}</Field.Error>{/if}
					</Field.Field>
				</Field.Group>
			</Card.Content>
		</Card.Root>
	{/snippet}

	{#snippet aside()}
		<PublishFields bind:status={values.status} bind:sortOrder={values.sortOrder} {errors} />
		<Card.Root>
			<Card.Header><Card.Title>Photo</Card.Title></Card.Header>
			<Card.Content>
				<ImageField bind:value={values.image} label="Photo" />
			</Card.Content>
		</Card.Root>
	{/snippet}

	{#snippet danger()}
		<DeleteButton label="Delete spot" title="Delete this top spot?" description="It will be removed from the homepage." />
	{/snippet}
</EditorLayout>
