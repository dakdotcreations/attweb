<script lang="ts">
	import PageHeader from '#lib/components/admin/page-header.svelte';
	import StatusBadge from '#lib/components/admin/status-badge.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { formatDate } from '#lib/format.js';
	import MountainIcon from '@lucide/svelte/icons/mountain';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHeader title="Top Spots" description="The most visited places, shown on the homepage in this order.">
	{#snippet actions()}
		<Button href="/dashboard/top-spots/new">
			<PlusIcon data-icon="inline-start" />
			New spot
		</Button>
	{/snippet}
</PageHeader>

{#if data.spots.length === 0}
	<div class="text-muted-foreground rounded-xl border border-dashed py-16 text-center text-sm">
		No top spots yet. Add places such as Bwindi or the Source of the Nile, with a photo, and publish them to show the
		"Most visited" section on the homepage.
	</div>
{:else}
	<div class="overflow-x-auto rounded-lg border">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head class="w-16"></Table.Head>
					<Table.Head>Name</Table.Head>
					<Table.Head>Location</Table.Head>
					<Table.Head>Status</Table.Head>
					<Table.Head class="text-right">Order</Table.Head>
					<Table.Head class="text-right">Updated</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each data.spots as spot (spot.id)}
					<Table.Row class="relative">
						<Table.Cell>
							<div class="bg-muted flex size-10 items-center justify-center overflow-hidden rounded">
								{#if spot.image}
									<img src={spot.image.thumbUrl} alt="" class="size-full object-cover" />
								{:else}
									<MountainIcon class="text-muted-foreground size-5" />
								{/if}
							</div>
						</Table.Cell>
						<Table.Cell>
							<a href="/dashboard/top-spots/{spot.id}" class="font-medium after:absolute after:inset-0">{spot.name}</a>
						</Table.Cell>
						<Table.Cell>{spot.location ?? '—'}</Table.Cell>
						<Table.Cell><StatusBadge status={spot.status} /></Table.Cell>
						<Table.Cell class="text-right tabular-nums">{spot.sortOrder}</Table.Cell>
						<Table.Cell class="text-muted-foreground text-right">{formatDate(spot.updatedAt)}</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</div>
{/if}
