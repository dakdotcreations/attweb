<!--
	Homepage close: the ask (plan my trip / WhatsApp) on the left, the Kampala Road office under its
	postmark on the right.
-->
<script lang="ts">
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import ShieldCheckIcon from '@lucide/svelte/icons/shield-check';
	import Postmark from '../postmark.svelte';
	import { reveal } from '../reveal.js';
	import { TRUST_BADGES } from '../site.js';
	import WhatsAppButton from '../whatsapp-button.svelte';

	let {
		whatsappNumber,
		email,
		address,
		officeHours
	}: {
		whatsappNumber: string | null;
		email: string | null;
		address: string | null;
		officeHours: string | null;
	} = $props();
</script>

<section class="bg-paper-200 text-forest-950 relative overflow-hidden py-20 sm:py-28" aria-labelledby="close-title">
	<div class="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
		<div class="lg:col-span-7" {@attach reveal({ selector: '[data-reveal]', stagger: 0.08 })}>
			<h2 id="close-title" data-reveal class="font-display text-5xl leading-[0.95] font-semibold text-balance uppercase sm:text-7xl">Tell us where you're going</h2>
			<p data-reveal class="text-ink/75 mt-6 max-w-lg text-lg leading-relaxed">
				Send your dates and who's travelling. Someone from our office replies with options and prices. No payment is needed to ask.
			</p>
			<div data-reveal class="mt-8 flex flex-wrap gap-3">
				<a
					href="/contact"
					class="bg-forest-900 text-paper hover:bg-forest-700 focus-visible:ring-gold-400/70 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-colors focus-visible:ring-4 focus-visible:outline-none"
				>
					Plan my trip <ArrowRightIcon class="size-4" />
				</a>
				<WhatsAppButton number={whatsappNumber} size="lg" class="py-3" />
			</div>
		</div>

		<div
			class="border-forest-950/15 flex items-start gap-6 border-t pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12"
			{@attach reveal({ y: 24 })}
		>
			<Postmark place="KAMPALA ROAD" line="UGANDA" class="text-forest-700/70 w-24 shrink-0" waves={false} />
			<dl class="text-ink/75 grid gap-3 text-sm">
				{#if address}<div><dt class="sr-only">Office</dt><dd class="whitespace-pre-line">{address}</dd></div>{/if}
				{#if officeHours}<div><dt class="sr-only">Hours</dt><dd>{officeHours}</dd></div>{/if}
				{#if email}<div><dt class="sr-only">Email</dt><dd><a href="mailto:{email}" class="hover:text-forest-700 break-all underline-offset-4 hover:underline">{email}</a></dd></div>{/if}
				{#each TRUST_BADGES as badge (badge)}
					<div class="flex items-center gap-2"><dt class="sr-only">Membership</dt><ShieldCheckIcon class="text-forest-700 size-4 shrink-0" /><dd>{badge}</dd></div>
				{/each}
			</dl>
		</div>
	</div>
</section>
