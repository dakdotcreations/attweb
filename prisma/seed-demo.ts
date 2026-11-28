// Demo content for local development: settings, services, tour packages, scheduled trips,
// testimonials, blog posts, partners, inquiries and bookings. Run with `pnpm db:seed:demo`.
//
// Safe to re-run: rows use fixed ids/slugs and are upserted; package child rows are replaced.
// Trip dates are relative to today, so upcoming trips stay upcoming. No images are created
// (media needs Azure), so cards show the crane-mark placeholder.
// Refuses to run against a non-local database unless DEMO_SEED_FORCE=1.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/lib/server/generated/prisma/client.ts';

const url = process.env.DATABASE_URL ?? '';
function isLocal(connection: string) {
	try {
		const u = new URL(connection);
		return ['localhost', '127.0.0.1', '::1', ''].includes(u.hostname) || !!u.searchParams.get('host')?.startsWith('/');
	} catch {
		return false;
	}
}
const local = isLocal(url);
if (!local && process.env.DEMO_SEED_FORCE !== '1') {
	console.error('Refusing to seed demo content into a non-local database. Set DEMO_SEED_FORCE=1 to override.');
	process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

/** Today in Kampala + `offset` days, as a date-only value (UTC midnight). */
function day(offset: number) {
	const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Kampala' }).format(new Date());
	const d = new Date(`${today}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + offset);
	return d;
}
const ago = (days: number) => new Date(Date.now() - days * 86_400_000);
const p = (...paragraphs: string[]) => paragraphs.map((t) => `<p>${t}</p>`).join('');

// ---------------------------------------------------------------------------
// Services (audience order: inbound safaris first)
// ---------------------------------------------------------------------------

type FormType = 'GENERAL' | 'FLIGHT' | 'STUDY_ABROAD' | 'SCHOOL_TOUR' | 'MEDICAL';
const services: { slug: string; name: string; summary: string; formType: FormType; content: string }[] = [
	{
		slug: 'gorilla-trekking',
		name: 'Gorilla Trekking',
		formType: 'GENERAL',
		summary: 'Spend an unforgettable hour with mountain gorillas in Bwindi and Mgahinga, permits arranged for you.',
		content: p(
			'Uganda is home to more than half of the world’s mountain gorillas. We secure your permits, arrange expert trackers and pick lodges that suit your budget.',
			'Treks run all year. The drier months (June–September and December–February) make the trails easier.'
		)
	},
	{
		slug: 'wildlife-safaris',
		name: 'Wildlife Safaris',
		formType: 'GENERAL',
		summary: 'Game drives, boat cruises and chimpanzee tracking across Uganda’s national parks.',
		content: p('From the tree-climbing lions of Ishasha to the Nile at Murchison Falls, our safaris are led by guides who know every track.')
	},
	{
		slug: 'holidays',
		name: 'Holidays Abroad',
		formType: 'GENERAL',
		summary: 'Beach breaks and city escapes for Ugandans: Mombasa, Zanzibar, Dubai, Egypt and Turkey.',
		content: p('Flights, hotels, transfers and visas in one package, priced in shillings.')
	},
	{
		slug: 'flights',
		name: 'Flights & Hotels',
		formType: 'FLIGHT',
		summary: 'The best fares on the routes you fly, with hotels and travel insurance if you need them.',
		content: p('Tell us where and when. We compare airlines and send you options on WhatsApp or email.')
	},
	{
		slug: 'visa-assistance',
		name: 'Visa Assistance',
		formType: 'GENERAL',
		summary: 'Guidance and paperwork for Schengen, UK, US, UAE and other visas.',
		content: p('We check your documents, book appointments and keep you updated until your passport is back.')
	},
	{
		slug: 'medical-tourism',
		name: 'Medical Tourism',
		formType: 'MEDICAL',
		summary: 'Treatment, check-ups and medical travel to trusted hospitals in India and beyond.',
		content: p('We coordinate hospital appointments, medical visas, flights, accommodation and airport pickup for patients and companions.')
	},
	{
		slug: 'study-abroad',
		name: 'Study Abroad',
		formType: 'STUDY_ABROAD',
		summary: 'Admissions, student visas and travel for universities and colleges abroad or online.',
		content: p('From choosing a course to arriving on campus, our advisers guide students and parents through each step.')
	},
	{
		slug: 'school-tours',
		name: 'School Tours',
		formType: 'SCHOOL_TOUR',
		summary: 'Safe, educational trips for schools, with supervision, transport and meals planned.',
		content: p('Study tours to national parks, the source of the Nile, historical sites and abroad.')
	},
	{
		slug: 'corporate-travel',
		name: 'Corporate Travel',
		formType: 'GENERAL',
		summary: 'Business travel, conferences and team retreats managed end to end.',
		content: p('One account manager for flights, hotels, venues and ground transport.')
	},
	{
		slug: 'car-hire',
		name: 'Car Hire',
		formType: 'GENERAL',
		summary: 'Safari 4x4s, minibuses and executive cars, with or without a driver.',
		content: p('Well-maintained vehicles with experienced drivers who double as guides.')
	}
];

// ---------------------------------------------------------------------------
// Packages: regular (inquiry) and scheduled trips (booking)
// ---------------------------------------------------------------------------

type Pkg = {
	slug: string;
	title: string;
	summary: string;
	location: string;
	days: number;
	nights: number | null;
	services: string[];
	featured?: boolean;
	/** Scheduled trip: departs in N days, bookings close M days before (optional) */
	departsIn?: number;
	closesBefore?: number;
	prices: { label: string; ugx: number | null; usd: number | null }[];
	highlights: string[];
	inclusions: string[];
	exclusions: string[];
	description: string;
};

const packages: Pkg[] = [
	{
		slug: 'bwindi-gorilla-trek',
		title: 'Bwindi Gorilla Trek',
		summary: 'Three days in the Impenetrable Forest with a gorilla permit and a night at a forest lodge.',
		location: 'Bwindi Impenetrable NP',
		days: 3,
		nights: 2,
		services: ['gorilla-trekking'],
		featured: true,
		prices: [
			{ label: 'Per person (2 sharing)', ugx: 6_200_000, usd: 1_650 },
			{ label: 'Solo traveller', ugx: 7_400_000, usd: 1_980 }
		],
		highlights: ['Track a habituated mountain gorilla family', 'Batwa community walk', 'Scenic drive through Kigezi highlands'],
		inclusions: ['Gorilla permit', 'Full-board accommodation', '4x4 transport with driver-guide', 'Park entry fees'],
		exclusions: ['International flights', 'Tips', 'Drinks'],
		description: p(
			'Leave Kampala early for the drive south-west, stopping at the Equator. The next morning you meet the rangers at Buhoma and set off into the forest to find your gorilla family.',
			'After an hour with the gorillas, return to the lodge for a relaxed evening before driving back to Kampala.'
		)
	},
	{
		slug: 'queen-elizabeth-safari',
		title: 'Queen Elizabeth Safari',
		summary: 'Tree-climbing lions, the Kazinga Channel boat cruise and chimpanzees in Kyambura Gorge.',
		location: 'Queen Elizabeth NP',
		days: 4,
		nights: 3,
		services: ['wildlife-safaris'],
		featured: true,
		prices: [{ label: 'Per person (2 sharing)', ugx: 3_900_000, usd: 1_050 }],
		highlights: ['Kazinga Channel boat cruise', 'Ishasha tree-climbing lions', 'Kyambura Gorge chimp walk'],
		inclusions: ['Accommodation', 'All meals', 'Game drives', 'Boat cruise', 'Park fees'],
		exclusions: ['Chimp permit', 'Personal items'],
		description: p('Uganda’s most visited park, with elephants, hippos and buffalo along the channel and lions in the fig trees of Ishasha.')
	},
	{
		slug: 'murchison-falls-safari',
		title: 'Murchison Falls Safari',
		summary: 'Where the Nile squeezes through a 7-metre gorge: game drives, a boat trip and rhino tracking.',
		location: 'Murchison Falls NP',
		days: 3,
		nights: 2,
		services: ['wildlife-safaris'],
		featured: true,
		prices: [{ label: 'Per person (2 sharing)', ugx: 2_850_000, usd: 760 }],
		highlights: ['Ziwa rhino tracking', 'Boat cruise to the bottom of the falls', 'Top of the Falls hike'],
		inclusions: ['Accommodation', 'Meals', 'Transport', 'Boat cruise'],
		exclusions: ['Drinks', 'Tips'],
		description: p('Uganda’s largest park, rich in giraffes, elephants and lions, with the mighty falls as its centrepiece.')
	},
	{
		slug: 'jinja-adventure',
		title: 'Jinja Adventure Weekend',
		summary: 'White-water rafting, a sunset cruise and the source of the Nile, an hour from Kampala.',
		location: 'Jinja',
		days: 2,
		nights: 1,
		services: ['wildlife-safaris', 'school-tours'],
		prices: [{ label: 'Per person', ugx: 950_000, usd: 260 }],
		highlights: ['Grade 5 rafting', 'Source of the Nile boat ride', 'Sunset cruise'],
		inclusions: ['Rafting', 'Lunch', 'Riverside lodge', 'Transport'],
		exclusions: ['Bungee jump', 'Dinner'],
		description: p('The perfect short break: thrills on the river and calm evenings by the water.')
	},
	{
		slug: 'mombasa-beach-holiday',
		title: 'Mombasa Beach Holiday',
		summary: 'Five nights on Diani Beach with flights from Entebbe and airport transfers.',
		location: 'Mombasa, Kenya',
		days: 6,
		nights: 5,
		services: ['holidays'],
		featured: true,
		prices: [
			{ label: 'Per person (2 sharing)', ugx: 3_200_000, usd: 860 },
			{ label: 'Child under 12', ugx: 1_600_000, usd: 430 }
		],
		highlights: ['Diani Beach resort', 'Old Town and Fort Jesus tour', 'Dhow sunset cruise'],
		inclusions: ['Return flights', 'Half-board resort', 'Airport transfers'],
		exclusions: ['Visa fees', 'Excursions not listed'],
		description: p('White sand, Swahili food and warm Indian Ocean water, all arranged for you from Kampala.')
	},
	{
		slug: 'dubai-city-break',
		title: 'Dubai City Break',
		summary: 'Four nights in Dubai with a desert safari, Burj Khalifa visit and visa included.',
		location: 'Dubai, UAE',
		days: 5,
		nights: 4,
		services: ['holidays', 'visa-assistance'],
		featured: true,
		prices: [{ label: 'Per person (2 sharing)', ugx: 5_400_000, usd: 1_450 }],
		highlights: ['Desert safari with dinner', 'Burj Khalifa level 124', 'Dhow cruise in the Marina'],
		inclusions: ['Return flights', 'UAE visa', '4-star hotel with breakfast', 'Transfers'],
		exclusions: ['Lunches and dinners', 'Shopping'],
		description: p('Skyscrapers, souks and the desert in one short trip.')
	},
	{
		slug: 'kibale-chimpanzees',
		title: 'Kibale Chimpanzee Tracking',
		summary: 'Track chimpanzees in Kibale Forest and walk the Bigodi wetland.',
		location: 'Kibale Forest NP',
		days: 2,
		nights: 1,
		services: ['wildlife-safaris'],
		prices: [{ label: 'Per person', ugx: 2_100_000, usd: 560 }],
		highlights: ['Chimpanzee tracking', 'Bigodi swamp walk', 'Crater lakes viewpoint'],
		inclusions: ['Chimp permit', 'Accommodation', 'Meals', 'Transport'],
		exclusions: ['Tips'],
		description: p('The primate capital of the world, with 13 species including our closest relatives.')
	},
	{
		slug: 'zanzibar-escape',
		title: 'Zanzibar Escape',
		summary: 'Stone Town, spice farms and the beaches of Nungwi.',
		location: 'Zanzibar, Tanzania',
		days: 6,
		nights: 5,
		services: ['holidays'],
		prices: [{ label: 'Per person (2 sharing)', ugx: 4_100_000, usd: 1_100 }],
		highlights: ['Stone Town walking tour', 'Spice farm visit', 'Nungwi beach resort'],
		inclusions: ['Return flights', 'Hotels with breakfast', 'Transfers'],
		exclusions: ['Visa on arrival', 'Lunches'],
		description: p('Island life with history around every corner.')
	},
	// Scheduled trips (booking form)
	{
		slug: 'sipi-falls-weekend',
		title: 'Sipi Falls Weekend',
		summary: 'Waterfalls, coffee farms and cool mountain air on the slopes of Mount Elgon. Group departure.',
		location: 'Kapchorwa',
		days: 3,
		nights: 2,
		services: ['wildlife-safaris'],
		departsIn: 14,
		closesBefore: 4,
		prices: [
			{ label: 'Per person (sharing)', ugx: 850_000, usd: 230 },
			{ label: 'Single room', ugx: 1_050_000, usd: 285 }
		],
		highlights: ['Hike to all three Sipi waterfalls', 'Coffee tour from bean to cup', 'Abseiling (optional)'],
		inclusions: ['Coach from Kampala', 'Accommodation', 'All meals', 'Guided hikes'],
		exclusions: ['Abseiling fee', 'Drinks'],
		description: p('A fixed-date group weekend for anyone who wants to get out of the city. Meet new people and see Uganda’s most beautiful waterfalls.')
	},
	{
		slug: 'murchison-christmas-safari',
		title: 'Murchison Christmas Safari',
		summary: 'Game drives, a boat cruise to the falls and Christmas dinner by the Nile.',
		location: 'Murchison Falls NP',
		days: 4,
		nights: 3,
		services: ['wildlife-safaris'],
		departsIn: 26,
		closesBefore: 6,
		prices: [
			{ label: 'Adult (sharing)', ugx: 2_400_000, usd: 650 },
			{ label: 'Child under 12', ugx: 1_300_000, usd: 350 }
		],
		highlights: ['Christmas dinner on the riverbank', 'Rhino tracking at Ziwa', 'Boat cruise to the falls'],
		inclusions: ['Transport', 'Lodge accommodation', 'All meals', 'Park fees'],
		exclusions: ['Drinks', 'Tips'],
		description: p('Spend the festive season in the wild with family and friends.')
	},
	{
		slug: 'zanzibar-new-year',
		title: 'Zanzibar New Year',
		summary: 'Ring in the new year on the white beaches of Nungwi.',
		location: 'Zanzibar',
		days: 5,
		nights: 4,
		services: ['holidays'],
		departsIn: 31,
		prices: [{ label: 'Per person (2 sharing)', ugx: 4_600_000, usd: 1_240 }],
		highlights: ['New Year’s Eve beach party', 'Stone Town tour', 'Snorkelling at Mnemba'],
		inclusions: ['Return flights', 'Beach hotel', 'Transfers', 'Party entry'],
		exclusions: ['Visa on arrival', 'Lunches'],
		description: p('Our most popular group trip of the year. Places are limited.')
	},
	{
		slug: 'rwenzori-day-hike',
		title: 'Rwenzori Day Hike',
		summary: 'A guided hike into the Mountains of the Moon, with a night in Kasese.',
		location: 'Kasese',
		days: 2,
		nights: 1,
		services: ['wildlife-safaris'],
		departsIn: 50,
		prices: [{ label: 'Per person', ugx: 690_000, usd: 185 }],
		highlights: ['Hike to the Nyabitaba hut', 'Bakonzo village visit'],
		inclusions: ['Transport', 'Guide and porters', 'Accommodation', 'Meals'],
		exclusions: ['Hiking gear'],
		description: p('A taste of Uganda’s highest mountains without a week-long climb.')
	},
	{
		slug: 'kidepo-easter-expedition',
		title: 'Kidepo Easter Expedition',
		summary: 'Uganda’s wildest park over the Easter weekend, flying one way.',
		location: 'Kidepo Valley NP',
		days: 5,
		nights: 4,
		services: ['wildlife-safaris'],
		departsIn: 118,
		prices: [{ label: 'Per person (sharing)', ugx: 5_900_000, usd: 1_590 }],
		highlights: ['Cheetahs and ostriches in the Narus Valley', 'Karamojong manyatta visit', 'Scenic flight back'],
		inclusions: ['Road transfer in, flight out', 'Full-board lodge', 'Game drives'],
		exclusions: ['Drinks', 'Tips'],
		description: p('Remote, beautiful and almost empty of other visitors.')
	},
	{
		slug: 'lake-bunyonyi-retreat',
		title: 'Lake Bunyonyi Retreat',
		summary: 'Canoeing and island hopping on one of Africa’s deepest lakes. Bookings closed.',
		location: 'Kabale',
		days: 3,
		nights: 2,
		services: ['holidays'],
		departsIn: 9,
		closesBefore: 10,
		prices: [{ label: 'Per person', ugx: 1_200_000, usd: 320 }],
		highlights: ['Dugout canoe trip', 'Island hopping', 'Sunrise over the terraces'],
		inclusions: ['Transport', 'Lakeside cottages', 'Meals'],
		exclusions: ['Drinks'],
		description: p('Shows a trip whose bookings have closed before departure.')
	}
];

const testimonials = [
	{ id: 'demo_t1', name: 'Hannah M.', location: 'Germany', rating: 5, featured: true, pkg: 'bwindi-gorilla-trek', quote: 'Seeing the silverback up close was the moment of a lifetime. Altura handled everything, from permits to the lovely lodge.' },
	{ id: 'demo_t2', name: 'Brian K.', location: 'Kampala, Uganda', rating: 5, featured: true, pkg: 'dubai-city-break', quote: 'Our Dubai trip was smooth from start to end. The visa came through quickly and the hotel was perfect.' },
	{ id: 'demo_t3', name: 'Grace A.', location: 'Mbarara, Uganda', rating: 5, featured: true, pkg: null, service: 'medical-tourism', quote: 'They organised my mother’s treatment in India and someone checked on us every day. I am very grateful.' },
	{ id: 'demo_t4', name: 'Tom & Lisa', location: 'United Kingdom', rating: 4, featured: false, pkg: 'queen-elizabeth-safari', quote: 'Lions in the trees and elephants at the channel. Our guide was brilliant.' }
];

const institutions = [
	{ id: 'demo_i1', name: 'Northbridge University', country: 'United Kingdom', offersOnline: true },
	{ id: 'demo_i2', name: 'Maple Ridge College', country: 'Canada', offersOnline: false },
	{ id: 'demo_i3', name: 'Coastal Institute of Technology', country: 'India', offersOnline: true },
	{ id: 'demo_i4', name: 'Bosphorus International University', country: 'Turkey', offersOnline: false }
];

const medicalPartners = [
	{ id: 'demo_m1', name: 'Sunrise Multispeciality Hospital', country: 'India' },
	{ id: 'demo_m2', name: 'Lotus Heart & Cancer Centre', country: 'India' },
	{ id: 'demo_m3', name: 'Anatolia Medical Centre', country: 'Turkey' }
];

const blogPosts = [
	{
		slug: 'gorilla-permit-guide',
		title: 'Gorilla permits: what to know before you book',
		excerpt: 'Prices, seasons and how far ahead to book your Bwindi trek.',
		service: 'gorilla-trekking',
		daysAgo: 12,
		content: '<h2>How much is a permit?</h2>' + p('Permits are issued by the Uganda Wildlife Authority and cost more for foreign non-residents than for East African citizens.') + '<h2>When to book</h2>' + p('For June to September, book three to six months ahead.')
	},
	{
		slug: 'dubai-visa-for-ugandans',
		title: 'Dubai visa for Ugandans: a simple checklist',
		excerpt: 'The documents you need and how long it takes.',
		service: 'visa-assistance',
		daysAgo: 30,
		content: p('You need a passport valid for six months, a passport photo, and a confirmed return ticket. Most visas are ready in three to five working days.')
	},
	{
		slug: 'packing-for-a-safari',
		title: 'What to pack for a Ugandan safari',
		excerpt: 'Layers, good boots and a rain jacket: our guides’ packing list.',
		service: 'wildlife-safaris',
		daysAgo: 45,
		content: '<ul><li>Neutral-coloured clothes</li><li>Waterproof hiking boots</li><li>Rain jacket</li><li>Binoculars</li><li>Insect repellent</li></ul>'
	}
];

// ---------------------------------------------------------------------------

try {
	await prisma.siteSettings.upsert({
		where: { id: 1 },
		update: {},
		create: { id: 1 }
	});
	await prisma.siteSettings.update({
		where: { id: 1 },
		data: {
			tagline: 'Your journey, our passion',
			email: 'info@altura.example',
			inquiryEmail: 'bookings@altura.example',
			phone: '+256 772 100200',
			phone2: '+256 701 300400',
			whatsappNumber: '+256700123456',
			address: 'Plot 12, Kampala Road\nKampala, Uganda',
			officeHours: 'Mon–Sat, 8:00–18:00 EAT',
			facebookUrl: 'https://facebook.com/',
			instagramUrl: 'https://instagram.com/'
		}
	});

	const serviceIds = new Map<string, string>();
	for (const [i, s] of services.entries()) {
		const data = { name: s.name, summary: s.summary, content: s.content, formType: s.formType, status: 'PUBLISHED' as const, sortOrder: i };
		const row = await prisma.service.upsert({ where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data } });
		serviceIds.set(s.slug, row.id);
	}

	const packageIds = new Map<string, string>();
	for (const [i, pkg] of packages.entries()) {
		const startDate = pkg.departsIn != null ? day(pkg.departsIn) : null;
		const bookingsCloseAt = pkg.departsIn != null && pkg.closesBefore != null ? day(pkg.departsIn - pkg.closesBefore) : null;
		const data = {
			title: pkg.title,
			summary: pkg.summary,
			description: pkg.description,
			location: pkg.location,
			durationDays: pkg.days,
			durationNights: pkg.nights,
			featured: pkg.featured ?? false,
			status: 'PUBLISHED' as const,
			sortOrder: i,
			startDate,
			bookingsCloseAt
		};
		const row = await prisma.tourPackage.upsert({ where: { slug: pkg.slug }, update: data, create: { slug: pkg.slug, ...data } });
		const packageId = row.id;
		packageIds.set(pkg.slug, packageId);

		await prisma.packagePrice.deleteMany({ where: { packageId } });
		await prisma.tourHighlight.deleteMany({ where: { packageId } });
		await prisma.tourInclusion.deleteMany({ where: { packageId } });
		await prisma.tourExclusion.deleteMany({ where: { packageId } });
		await prisma.packageService.deleteMany({ where: { packageId } });
		await prisma.packagePrice.createMany({
			data: pkg.prices.map((pr, sortOrder) => ({ packageId, label: pr.label, amountUGX: pr.ugx, amountUSD: pr.usd, isFromPrice: sortOrder === 0, sortOrder }))
		});
		const texts = (items: string[]) => items.map((text, sortOrder) => ({ packageId, text, sortOrder }));
		await prisma.tourHighlight.createMany({ data: texts(pkg.highlights) });
		await prisma.tourInclusion.createMany({ data: texts(pkg.inclusions) });
		await prisma.tourExclusion.createMany({ data: texts(pkg.exclusions) });
		await prisma.packageService.createMany({ data: pkg.services.map((slug) => ({ packageId, serviceId: serviceIds.get(slug)! })) });
	}

	for (const [i, t] of testimonials.entries()) {
		const data = {
			name: t.name,
			location: t.location,
			quote: t.quote,
			rating: t.rating,
			featured: t.featured,
			status: 'PUBLISHED' as const,
			sortOrder: i,
			packageId: t.pkg ? packageIds.get(t.pkg)! : null,
			serviceId: 'service' in t && t.service ? serviceIds.get(t.service)! : null
		};
		await prisma.testimonial.upsert({ where: { id: t.id }, update: data, create: { id: t.id, ...data } });
	}

	for (const [i, inst] of institutions.entries()) {
		const data = { name: inst.name, country: inst.country, offersOnline: inst.offersOnline, status: 'PUBLISHED' as const, sortOrder: i };
		await prisma.partnerInstitution.upsert({ where: { id: inst.id }, update: data, create: { id: inst.id, ...data } });
	}
	for (const [i, m] of medicalPartners.entries()) {
		const data = { name: m.name, country: m.country, status: 'PUBLISHED' as const, sortOrder: i };
		await prisma.medicalPartner.upsert({ where: { id: m.id }, update: data, create: { id: m.id, ...data } });
	}

	const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' }, orderBy: { createdAt: 'asc' }, select: { id: true } });
	for (const post of blogPosts) {
		const data = {
			title: post.title,
			excerpt: post.excerpt,
			content: post.content,
			serviceId: serviceIds.get(post.service)!,
			authorId: admin?.id ?? null,
			status: 'PUBLISHED' as const,
			publishedAt: ago(post.daysAgo)
		};
		await prisma.blogPost.upsert({ where: { slug: post.slug }, update: data, create: { slug: post.slug, ...data } });
	}

	// A few leads and bookings so the dashboard lists aren't empty.
	const inquiries = [
		{ id: 'demo_q1', name: 'Sarah Johnson', email: 'sarah.j@example.com', phone: '+44 7700 900123', country: 'United Kingdom', pkg: 'bwindi-gorilla-trek', status: 'NEW' as const, groupSize: 2, travelIn: 60, message: 'We would love to trek in July. Is there availability for two?' },
		{ id: 'demo_q2', name: 'Moses Okello', email: null, phone: '0772 555 010', country: 'Uganda', pkg: 'dubai-city-break', status: 'CONTACTED' as const, groupSize: 4, travelIn: 40, message: 'Family of four for the school holidays. Please send a quote.' },
		{ id: 'demo_q3', name: 'Aisha Namutebi', email: 'aisha.n@example.com', phone: '+256 701 222333', country: 'Uganda', pkg: null, status: 'QUOTED' as const, groupSize: 1, travelIn: null, message: 'I need help with a UK visitor visa.' }
	];
	for (const [i, q] of inquiries.entries()) {
		const data = {
			name: q.name,
			email: q.email,
			phone: q.phone,
			country: q.country,
			message: q.message,
			groupSize: q.groupSize,
			travelDate: q.travelIn != null ? day(q.travelIn) : null,
			packageId: q.pkg ? packageIds.get(q.pkg)! : null,
			interest: q.pkg ? packages.find((x) => x.slug === q.pkg)!.title : 'Visa Assistance',
			serviceId: q.pkg ? null : serviceIds.get('visa-assistance')!,
			status: q.status,
			source: 'WEBSITE' as const,
			preferredContact: q.email ? ('EMAIL' as const) : ('WHATSAPP' as const),
			createdAt: ago(i * 2 + 1)
		};
		await prisma.inquiry.upsert({ where: { id: q.id }, update: data, create: { id: q.id, ...data } });
	}

	const bookings = [
		{ id: 'demo_b1', trip: 'sipi-falls-weekend', name: 'Peter Mugisha', email: 'peter.m@example.com', phone: '+256 772 444555', travellers: 2, option: 'Per person (sharing)', status: 'CONFIRMED' as const, staffNotes: 'Deposit paid on Mobile Money.' },
		{ id: 'demo_b2', trip: 'sipi-falls-weekend', name: 'Joan Atim', email: 'joan.atim@example.com', phone: null, travellers: 1, option: 'Single room', status: 'PENDING' as const, staffNotes: '' },
		{ id: 'demo_b3', trip: 'murchison-christmas-safari', name: 'The Ssemakula family', email: 'ssemakula@example.com', phone: '+256 703 888999', travellers: 5, option: 'Adult (sharing)', status: 'PENDING' as const, staffNotes: '' },
		{ id: 'demo_b4', trip: 'zanzibar-new-year', name: 'Daniel Kato', email: 'dkato@example.com', phone: '+256 755 111222', travellers: 2, option: 'Per person (2 sharing)', status: 'CANCELLED' as const, staffNotes: 'Changed plans.' }
	];
	for (const [i, b] of bookings.entries()) {
		const trip = packages.find((x) => x.slug === b.trip)!;
		const data = {
			packageId: packageIds.get(b.trip)!,
			tripTitle: trip.title,
			tripDate: day(trip.departsIn!),
			name: b.name,
			email: b.email,
			phone: b.phone,
			country: 'Uganda',
			travellers: b.travellers,
			priceOption: b.option,
			currency: 'UGX' as const,
			status: b.status,
			staffNotes: b.staffNotes,
			createdAt: ago(i + 1)
		};
		await prisma.booking.upsert({ where: { id: b.id }, update: data, create: { id: b.id, ...data } });
	}

	console.log(
		`Demo content ready: ${services.length} services, ${packages.length} packages (${packages.filter((x) => x.departsIn != null).length} scheduled trips), ` +
			`${testimonials.length} testimonials, ${blogPosts.length} blog posts, ${institutions.length} institutions, ${medicalPartners.length} medical partners, ` +
			`${inquiries.length} inquiries, ${bookings.length} bookings.`
	);
} finally {
	await prisma.$disconnect();
}
