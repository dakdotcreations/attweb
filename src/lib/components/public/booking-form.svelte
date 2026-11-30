<!--
	Booking form for a scheduled trip. Posts to the trip page's `?/book` action (works without JS;
	enhanced in place). Email is required: it's how we send the confirmation and trip updates.
-->
<script lang="ts">
	import { applyAction, enhance } from '$app/forms';
	import { page } from '$app/state';
	import { cn } from '#lib/utils.js';
	import Postmark from './postmark.svelte';
	import WhatsAppButton from './whatsapp-button.svelte';
	import LoaderIcon from '@lucide/svelte/icons/loader-circle';
	import TicketIcon from '@lucide/svelte/icons/ticket';

	type Values = Record<string, string>;

	let {
		tripTitle,
		departs,
		event = false,
		lastDay = null,
		options = [],
		whatsappNumber,
		initial = {},
		initialErrors = {},
		initialMessage = null,
		initialReference = null
	}: {
		tripTitle: string;
		/** "12 Dec 2026" */
		departs: string;
		/** An event: "registration" wording instead of "booking" */
		event?: boolean;
		/** Last day to book, "5 Dec 2026" */
		lastDay?: string | null;
		/** Price tiers the visitor can pick, with the price already formatted */
		options?: { id: string; label: string; price: string }[];
		whatsappNumber: string | null;
		/** Values/errors/result from a no-JS submission. */
		initial?: Values;
		initialErrors?: Record<string, string>;
		initialMessage?: string | null;
		initialReference?: string | null;
	} = $props();

	// svelte-ignore state_referenced_locally
	let errors = $state<Record<string, string>>(initialErrors);
	// svelte-ignore state_referenced_locally
	let reference = $state<string | null | undefined>(initialReference ?? undefined);
	// svelte-ignore state_referenced_locally
	let message = $state<string | null>(initialMessage);
	let submitting = $state(false);
	// svelte-ignore state_referenced_locally
	let values = $state<Values>({ travellers: '1', priceId: options.length === 1 ? options[0].id : '', ...initial });

	const startedAt = Date.now();
	const uid = $props.id();
	const id = (name: string) => `${uid}-${name}`;
	const bookedOn = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: '2-digit' }).format(new Date()).toUpperCase();
	const fieldClass = (name: string) =>
		cn(
			'text-ink placeholder:text-ink/40 w-full rounded-md border bg-white px-4 py-3 text-base transition-colors outline-none focus:ring-4',
			errors[name] ? 'border-crane-red focus:ring-crane-red/15' : 'focus:border-forest-700 focus:ring-forest-700/15 border-forest-900/15'
		);
</script>

{#snippet error(name: string)}
	{#if errors[name]}<p id={id(`${name}-error`)} class="text-crane-red mt-1.5 text-xs font-semibold">{errors[name]}</p>{/if}
{/snippet}

{#snippet label(name: string, text: string, required = false)}
	<label for={id(name)} class="text-forest-900 mb-1.5 block text-sm font-semibold">
		{text}{#if required}<span class="text-gold-600"> *</span>{/if}
	</label>
{/snippet}

{#snippet input(name: string, text: string, opts: { type?: string; placeholder?: string; autocomplete?: string; required?: boolean; max?: number; inputmode?: 'numeric' | 'tel' | 'email' | 'text' } = {})}
	<div>
		{@render label(name, text, opts.required)}
		<input
			id={id(name)}
			{name}
			type={opts.type ?? 'text'}
			bind:value={values[name]}
			placeholder={opts.placeholder}
			autocomplete={opts.autocomplete as never}
			maxlength={opts.max ?? 200}
			inputmode={opts.inputmode}
			required={opts.required}
			aria-invalid={errors[name] ? true : undefined}
			aria-describedby={errors[name] ? id(`${name}-error`) : undefined}
			class={fieldClass(name)}
		/>
		{@render error(name)}
	</div>
{/snippet}

{#if reference !== undefined}
	<div class="rounded-md bg-white p-8 text-center ring-1 ring-forest-950/10 sm:p-10" role="status">
		<Postmark place="BOOKED" line="KAMPALA" date={bookedOn} label="Booked in Kampala on {bookedOn}" class="text-forest-800 mx-auto w-64 -rotate-6" />
		<h3 class="font-display text-forest-950 mt-6 text-3xl font-semibold uppercase">Your place is requested</h3>
		<p class="text-ink/70 mx-auto mt-3 max-w-md">
			{#if reference}Your booking reference is <strong class="text-forest-900">{reference}</strong>.{/if}
			We've emailed you a copy and will confirm your place for <strong class="text-forest-900">{tripTitle}</strong> ({departs}) shortly.
			{event ? 'Event' : 'Trip'} updates will come to the same email.
		</p>
		<div class="mt-6 flex flex-wrap justify-center gap-3">
			<WhatsAppButton
				number={whatsappNumber}
				message={reference ? `Hi Altura, about my booking ${reference}` : undefined}
				label="Questions? WhatsApp us"
			/>
		</div>
	</div>
{:else}
	<form
		method="POST"
		action="?/book"
		novalidate
		class="rounded-md bg-white p-6 ring-1 ring-forest-950/10 sm:p-8"
		use:enhance={() => {
			submitting = true;
			message = null;
			return async ({ result }) => {
				submitting = false;
				if (result.type === 'success') {
					errors = {};
					reference = (result.data?.reference as string | null) ?? null;
				} else if (result.type === 'failure') {
					errors = (result.data?.errors as Record<string, string>) ?? {};
					message = (result.data?.message as string) ?? 'Something went wrong. Please try again.';
				} else {
					await applyAction(result);
				}
			};
		}}
	>
		<p class="bg-forest-100 text-forest-900 mb-6 rounded-md px-4 py-3 text-sm">
			{event ? 'Registering for' : 'Booking'} <strong>{tripTitle}</strong>, {event ? 'on' : 'departing'} <strong>{departs}</strong>.
			{#if lastDay}<span class="block text-xs">{event ? 'Registration closes' : 'Bookings close'} after {lastDay}.</span>{/if}
		</p>

		<input type="hidden" name="sourceUrl" value={page.url.pathname} />
		<input type="hidden" name="startedAt" value={startedAt} />
		<div class="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
			<label>Website <input type="text" name="website" tabindex="-1" autocomplete="off" /></label>
		</div>

		<div class="grid gap-5 sm:grid-cols-2">
			<div class="sm:col-span-2">
				{@render input('name', 'Full name', { autocomplete: 'name', required: true, max: 120 })}
			</div>
			{@render input('email', 'Email', { type: 'email', autocomplete: 'email', required: true, max: 200, inputmode: 'email' })}
			{@render input('phone', 'WhatsApp / phone', { type: 'tel', autocomplete: 'tel', placeholder: '+256 700 000000', max: 40, inputmode: 'tel' })}
			<p class="text-ink/60 -mt-2 text-sm sm:col-span-2">We send your confirmation and {event ? 'event' : 'trip'} updates to this email.</p>

			<div>
				{@render label('travellers', 'Number of travellers', true)}
				<input
					id={id('travellers')}
					name="travellers"
					type="number"
					min="1"
					max="100"
					inputmode="numeric"
					required
					bind:value={values.travellers}
					aria-invalid={errors.travellers ? true : undefined}
					aria-describedby={errors.travellers ? id('travellers-error') : undefined}
					class={fieldClass('travellers')}
				/>
				{@render error('travellers')}
			</div>
			{@render input('country', 'Country you are travelling from', { autocomplete: 'country-name', max: 80 })}

			{#if options.length > 1}
				<div class="sm:col-span-2">
					{@render label('priceId', 'Option')}
					<select id={id('priceId')} name="priceId" bind:value={values.priceId} class={fieldClass('priceId')}>
						<option value="">Not sure yet</option>
						{#each options as o (o.id)}<option value={o.id}>{o.label}{o.price ? ` – ${o.price}` : ''}</option>{/each}
					</select>
				</div>
			{:else if options.length === 1}
				<input type="hidden" name="priceId" value={options[0].id} />
			{/if}

			<div class="sm:col-span-2">
				{@render label('message', 'Anything we should know?')}
				<textarea
					id={id('message')}
					name="message"
					rows="4"
					maxlength="5000"
					bind:value={values.message}
					placeholder="Names of other travellers, room sharing, dietary needs, questions…"
					class={fieldClass('message')}
				></textarea>
				{@render error('message')}
			</div>
		</div>

		{#if message}
			<p class="text-crane-red mt-5 text-sm font-semibold" role="alert">{message}</p>
		{/if}

		<div class="mt-6 flex flex-wrap items-center gap-4">
			<button
				type="submit"
				disabled={submitting}
				class="bg-forest-800 text-paper hover:bg-forest-700 focus-visible:ring-forest-700/30 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-colors focus-visible:ring-4 focus-visible:outline-none disabled:opacity-60"
			>
				{#if submitting}<LoaderIcon class="size-4 animate-spin" />Booking…{:else}<TicketIcon class="size-4" />{event ? 'Register' : 'Book my place'}{/if}
			</button>
			<p class="text-ink/55 text-xs">No payment online. We'll confirm your place and payment details by email.</p>
		</div>
	</form>
{/if}
