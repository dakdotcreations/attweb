<script lang="ts">
	import { page } from '$app/state';
	import ContactClose from '#lib/components/public/home/contact-close.svelte';
	import JourneySheet from '#lib/components/public/home/journey-sheet.svelte';
	import PostmarkedQuotes from '#lib/components/public/home/postmarked-quotes.svelte';
	import ServiceHero from '#lib/components/public/home/service-hero.svelte';
	import TopSpots from '#lib/components/public/home/top-spots.svelte';
	import Seo from '#lib/components/public/seo.svelte';
	import UpcomingTrips from '#lib/components/public/upcoming-trips.svelte';
	import { DEVELOPER, LOGO } from '#lib/components/public/site.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Business details for search engines, plus the site itself (credited to its developer, see DEVELOPER).
	// "<" is escaped so content can't close the script tag.
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'TravelAgency',
					'@id': `${page.url.origin}/#business`,
					name: data.site.companyName,
					slogan: data.site.tagline || undefined,
					url: page.url.origin,
					logo: page.url.origin + LOGO.full,
					image: data.site.ogImageUrl || undefined,
					email: data.site.email || undefined,
					telephone: data.site.phone || undefined,
					address: data.site.address ? { '@type': 'PostalAddress', streetAddress: data.site.address, addressCountry: 'UG' } : undefined,
					sameAs: Object.values(data.site.socials).filter(Boolean)
				},
				{
					'@type': 'WebSite',
					'@id': `${page.url.origin}/#website`,
					url: page.url.origin,
					name: data.site.companyName,
					publisher: { '@id': `${page.url.origin}/#business` },
					creator: { '@type': 'Organization', name: DEVELOPER.name, url: DEVELOPER.url }
				}
			]
		}).replace(/</g, '\\u003c')
	);
</script>

<Seo site={data.site}>
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</Seo>

<ServiceHero
	services={data.servicesWithCovers}
	fallbackImage={data.site.ogImageUrl}
	whatsappNumber={data.site.whatsappNumber}
	companyName={data.site.companyName}
/>
<UpcomingTrips trips={data.trips} total={data.tripCount} currency={data.currency} />
<JourneySheet packages={data.journeys} currency={data.currency} />
<UpcomingTrips
	id="events"
	trips={data.events}
	total={data.eventCount}
	currency={data.currency}
	showAllHref="/tours#events"
	title="Events"
	eyebrow={data.events.length === 1 ? 'Next event' : 'Coming up'}
	intro="Medical camps, expos and other dated events we organise. Register online to save your place."
	noun="events"
/>
<TopSpots spots={data.topSpots} />
<PostmarkedQuotes testimonials={data.testimonials} />
<ContactClose
	whatsappNumber={data.site.whatsappNumber}
	email={data.site.email}
	address={data.site.address}
	officeHours={data.site.officeHours}
/>
