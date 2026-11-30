// Demo content for local development: settings, services, tour packages, scheduled trips,
// testimonials, blog posts, partners, inquiries and bookings. Run with `pnpm db:seed:demo`.
//
// Safe to re-run: rows use fixed ids/slugs and are upserted; package child rows are replaced.
// Packages are the ones on the company flyers, with their real dates (December 2026 / January 2027),
// so once those dates pass the trips drop out of public listings. No images are created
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
// Packages: only the ones on the company flyers (docs/content). Every price is per person,
// in tiers: Classic = the flyer price, Comfort and Gold = suggested upgrades (to confirm).
// ---------------------------------------------------------------------------

type Tier = 'CLASSIC' | 'COMFORT' | 'GOLD';
type Pkg = {
	slug: string;
	title: string;
	summary: string;
	location: string;
	days: number;
	nights: number | null;
	services: string[];
	kind?: 'TOUR' | 'EVENT';
	featured?: boolean;
	/** Scheduled trip or event date (YYYY-MM-DD), from the flyer */
	date?: string;
	/** Bookings/registration close N days before the date (optional) */
	closesBefore?: number;
	/** The first row is the "From" price */
	prices: { tier: Tier; label: string; ugx: number | null; usd: number | null }[];
	highlights: string[];
	inclusions: string[];
	exclusions: string[];
	description: string;
};

/** Classic (flyer) price plus suggested Comfort (+30%) and Gold (+75%) rows, in USD. */
const usdTiers = (classic: number, comfort: number, gold: number, label = 'Per person sharing'): Pkg['prices'] => [
	{ tier: 'CLASSIC', label, ugx: null, usd: classic },
	{ tier: 'COMFORT', label, ugx: null, usd: comfort },
	{ tier: 'GOLD', label, ugx: null, usd: gold }
];

const packages: Pkg[] = [
	{
		slug: 'turkey-expo-market-trip',
		title: 'Turkey Expo & Market Trip',
		summary: 'A complete trade trip to Istanbul: return air ticket, invitation letter, visa processing, expo registration, hotel, market visits and cargo arrangements.',
		location: 'Istanbul, Turkey',
		days: 5,
		nights: 4,
		services: ['corporate-travel', 'flights'],
		featured: true,
		date: '2026-12-13',
		closesBefore: 7,
		prices: usdTiers(1_300, 1_700, 2_280, 'Per person sharing (flight included)'),
		highlights: ['Expo registration arranged for you', 'Guided visit to the Turkey markets', 'Cargo arrangements for your goods', 'Farewell dinner on a Bosphorus cruise ship'],
		inclusions: ['Invitation letter', 'International return air ticket', 'Expo registration', 'Hotel accommodation on bed and breakfast', 'Related airport transfers', 'Visit to the Turkey markets', 'Visa processing', 'Reliable cargo arrangements', 'Cruise ship farewell dinner'],
		exclusions: ['Travel insurance', 'Visa fee', 'Anything not listed as included'],
		description: p(
			'Five days in Istanbul for traders and business owners, from 13 to 17 December 2026. We handle the paperwork, the flights and the expo registration so you can focus on buying.',
			'Visit the expo and the city’s wholesale markets with our coordinator, then let us arrange shipping for your goods. The trip ends with a farewell dinner cruise on the Bosphorus.'
		)
	},
	{
		slug: 'december-zanzibar-trip',
		title: 'December Zanzibar Trip',
		summary: 'The festive season on Zanzibar Island with flights, hotel, all meals, water sports, tours and photography included.',
		location: 'Zanzibar, Tanzania',
		days: 9,
		nights: 8,
		services: ['holidays'],
		featured: true,
		date: '2026-12-26',
		closesBefore: 5,
		prices: [
			{ tier: 'CLASSIC', label: 'Early bird, per person sharing', ugx: 3_000_000, usd: null },
			{ tier: 'CLASSIC', label: 'Per person sharing', ugx: 3_500_000, usd: null },
			{ tier: 'CLASSIC', label: 'Couples, per person (UGX 6m for two)', ugx: 3_000_000, usd: null },
			{ tier: 'COMFORT', label: 'Per person sharing', ugx: 4_550_000, usd: null },
			{ tier: 'GOLD', label: 'Per person sharing', ugx: 6_100_000, usd: null }
		],
		highlights: ['New Year’s Eve on Zanzibar Island', 'Swim with sea turtles', 'Stone Town guided tour', 'Water sports and beach days', 'Professional photos and video of your trip'],
		inclusions: ['Return air ticket', 'Airport–hotel–airport transfers', 'Hotel accommodation', 'Breakfast, lunch and dinner, plus fruits and drinks', 'Tours, activities and entrance fees', 'Water sports', 'Transport by car and boat', 'Tour guide', 'Government taxes', 'Photography and videography', 'Free Wi-Fi', 'Gifts from Zanzibar'],
		exclusions: ['Travel insurance', 'Personal shopping', 'Tips'],
		description: p(
			'Celebrate the New Year on one of Africa’s most beautiful islands, from 26 December 2026 to 3 January 2027. Flights, hotel, all meals, tours and water sports are included.',
			'Book early: the early-bird rate is UGX 3m per person and couples travel for UGX 6m. Secure your place with a UGX 500,000 booking deposit.'
		)
	},
	{
		slug: 'twende-mombasa-festive-trip',
		title: 'Twende Mombasa: Festive Coast Trip',
		summary: 'New Year on the Kenyan coast: SGR train, Diani Beach, Fort Jesus, dolphins at Kisite Marine Park, Wasini Island and the Nairobi Giraffe Centre.',
		location: 'Nairobi, Mombasa, Diani & Wasini, Kenya',
		days: 5,
		nights: 4,
		services: ['holidays'],
		featured: true,
		date: '2026-12-30',
		prices: [
			{ tier: 'CLASSIC', label: 'Early bird, per person sharing', ugx: 1_400_000, usd: null },
			{ tier: 'CLASSIC', label: 'Per person sharing', ugx: 1_800_000, usd: null },
			{ tier: 'COMFORT', label: 'Per person sharing', ugx: 2_350_000, usd: null },
			{ tier: 'GOLD', label: 'Per person sharing', ugx: 3_150_000, usd: null }
		],
		highlights: ['Dolphin tour at Kisite-Mpunguti Marine Park', 'Dhow cruise to Wasini Island', 'Diani Beach', 'Fort Jesus and Mombasa Old Town', 'Giraffe Centre and Museum of Illusions, Nairobi', 'SGR train to the coast'],
		inclusions: ['Transport and all transfers', 'SGR train tickets', '3 nights’ hotel with breakfast', 'Entry fees', 'Activity fees', 'Wi-Fi'],
		exclusions: ['Lunch and dinner', 'Drinks and personal shopping', 'Travel insurance', 'Tips'],
		description: p(
			'Twende! A festive group trip from Kampala to the Kenyan coast, 30 December 2026 to 3 January 2027, with a stop in Nairobi on the way.',
			'Secure your seat with a UGX 600,000 booking deposit. Early-bird places are limited.'
		)
	},
	{
		slug: 'best-of-turkey-grand-tour',
		title: 'Best of Turkey Grand Tour',
		summary: 'Istanbul, Bursa, Uludağ, Izmir, Ephesus, Kuşadası, Pamukkale, Konya and Cappadocia, with a Bosphorus yacht tour and 4★ hotels.',
		location: 'Istanbul to Cappadocia, Turkey',
		days: 6,
		nights: 5,
		services: ['holidays'],
		featured: true,
		prices: usdTiers(1_850, 2_400, 3_250, 'Per person sharing (land package)'),
		highlights: ['Bosphorus yacht tour', 'Hagia Sophia (Byzantine and Ottoman history)', 'Pamukkale’s white terraces', 'Cappadocia', 'Unlimited professional photography'],
		inclusions: ['Invitation letter for visa purposes', 'Airport transfers in Istanbul', '4 nights in 4★ hotels', 'Bosphorus yacht tour', 'Unlimited professional photography', 'Istanbul shopping tour', 'Hagia Sophia tour'],
		exclusions: ['Return air ticket', 'Visa fees'],
		description: p('Turkey’s highlights in six days, from the mosques and bazaars of Istanbul to the ancient city of Ephesus, the terraces of Pamukkale and the fairy chimneys of Cappadocia.')
	},
	{
		slug: 'christmas-in-cape-town',
		title: 'Christmas in Cape Town',
		summary: '3 nights in a 4★ Cape Town hotel with breakfast, airport transfers and sightseeing at Table Mountain, Cape Point and Boulders Beach.',
		location: 'Cape Town, South Africa',
		days: 4,
		nights: 3,
		services: ['holidays'],
		featured: true,
		prices: usdTiers(750, 980, 1_320),
		highlights: ['Table Mountain', 'Cape Point', 'Penguins at Boulders Beach', 'City lights and ocean views'],
		inclusions: ['3 nights in a 4★ hotel', 'Breakfast', 'Airport transfers', 'Sightseeing'],
		exclusions: ['Flights', 'Visa', 'Lunch and dinner', 'Travel insurance'],
		description: p('Christmas looks better from Cape Town: mountain views, ocean drives and the penguins of Boulders Beach.')
	},
	{
		slug: 'mombasa-beach-getaway-4-days',
		title: 'Mombasa Beach Getaway',
		summary: '3 nights in a 4★ hotel with breakfast and dinner, Fort Jesus, Old Town sightseeing and beach time.',
		location: 'Mombasa, Kenya',
		days: 4,
		nights: 3,
		services: ['holidays', 'flights'],
		prices: usdTiers(550, 720, 960, 'Per person sharing (land package)'),
		highlights: ['Fort Jesus tour', 'Old Town sightseeing', 'Beach leisure'],
		inclusions: ['3 nights in a 4★ hotel', 'Daily breakfast and dinner', 'Airport or SGR transfers', 'Fort Jesus tour', 'Old Town sightseeing', 'Local transport'],
		exclusions: ['Flights or SGR tickets', 'Lunch', 'Travel insurance'],
		description: p('Enjoy Mombasa’s beaches, historic landmarks and coastal charm on a 3-night getaway filled with culture and ocean views.')
	},
	{
		slug: 'christmas-in-phuket',
		title: 'Christmas in Phuket',
		summary: 'A tropical beach escape: 3 nights in a 4★ hotel with breakfast, a Phi Phi Islands tour and airport transfers.',
		location: 'Phuket, Thailand',
		days: 4,
		nights: 3,
		services: ['holidays', 'flights'],
		prices: usdTiers(550, 720, 960, 'Per person sharing (land package)'),
		highlights: ['Phi Phi Islands boat tour', 'Big Buddha', 'Phuket Old Town'],
		inclusions: ['3 nights in a 4★ hotel', 'Daily breakfast', 'Phi Phi Islands tour', 'Airport transfers'],
		exclusions: ['Flights', 'Thailand e-Visa', 'Lunch and dinner', 'Travel insurance'],
		description: p('Swap the cold for turquoise water and limestone cliffs. Spend Christmas on Phuket’s beaches with a full day around the Phi Phi Islands.')
	},
	{
		slug: 'egypt-cairo-escape',
		title: 'Egypt: Cairo Escape',
		summary: 'Timeless history in 4 days: the pyramids, the Sphinx and Cairo’s bazaars, with a 4★ hotel, guided sightseeing and entrance fees.',
		location: 'Cairo, Egypt',
		days: 4,
		nights: 3,
		services: ['holidays', 'flights'],
		prices: usdTiers(640, 830, 1_120),
		highlights: ['Pyramids of Giza and the Sphinx', 'Khan el-Khalili bazaar', 'Felucca on the Nile'],
		inclusions: ['3 nights in a 4★ hotel', 'Daily breakfast', 'Guided sightseeing', 'Private or shared vehicle', 'Entrance fees', 'Airport transfers'],
		exclusions: ['Flights', 'Visa', 'Lunch and dinner', 'Tips'],
		description: p('Stand before the pyramids, wander the lantern-lit bazaars and sail the Nile at sunset.')
	},
	{
		slug: 'best-of-tanzania-safari-zanzibar',
		title: 'Best of Tanzania: Serengeti, Ngorongoro & Zanzibar',
		summary: 'Tarangire’s elephants, the Serengeti plains and the Ngorongoro Crater, finished with beach days on Zanzibar.',
		location: 'Tarangire, Serengeti, Ngorongoro & Zanzibar, Tanzania',
		days: 8,
		nights: 7,
		services: ['wildlife-safaris', 'holidays'],
		featured: true,
		// The flyer has no price: all three tiers are suggestions.
		prices: usdTiers(3_250, 4_250, 5_700),
		highlights: ['Serengeti game drives', 'Ngorongoro Crater', 'Tarangire elephants and baobabs', 'Zanzibar beach days'],
		inclusions: ['4x4 with driver-guide', 'Safari lodges, full board', 'Zanzibar beach hotel', 'Park fees', 'Domestic flight to Zanzibar'],
		exclusions: ['International flights', 'Travel insurance', 'Drinks', 'Tips'],
		description: p('Tanzania’s greatest safari circuit in one journey, with an optional extension to Nyerere National Park (Selous).')
	},
	{
		slug: 'nairobi-city-tour',
		title: 'Nairobi City Tour',
		summary: 'A full-day small-group tour: Nairobi National Park, the Giraffe Centre and the Sheldrick elephant orphanage, with lunch and park fees.',
		location: 'Nairobi, Kenya',
		days: 1,
		nights: null,
		services: ['wildlife-safaris', 'holidays'],
		prices: [
			{ tier: 'CLASSIC', label: 'Per person, small group', ugx: null, usd: 96 },
			{ tier: 'COMFORT', label: 'Per person, private vehicle (2+ people)', ugx: null, usd: 125 },
			{ tier: 'GOLD', label: 'Per person, private vehicle and guide', ugx: null, usd: 170 }
		],
		highlights: ['Nairobi National Park and the city skyline', 'Giraffe Centre', 'Sheldrick elephant orphanage', 'Daily departures'],
		inclusions: ['Hotel pickup and drop-off', 'Professional guide', 'Lunch and park fees'],
		exclusions: ['Drinks', 'Tips'],
		description: p('The only capital city with a national park on its doorstep: giraffes and rhinos against the skyline, baby elephants and the Giraffe Centre in one day.')
	},
	{
		slug: 'jd-max-medical-camp-kampala',
		title: 'JD Max Health Care Medical Camp',
		summary: 'Meet specialists from JD Max Health Care India in Kampala: consultations, report reviews and treatment estimates before you decide to travel.',
		location: 'Kampala, Uganda',
		days: 2,
		nights: null,
		kind: 'EVENT',
		services: ['medical-tourism'],
		featured: true,
		// January 2027; the exact date and venue are still to be confirmed.
		date: '2027-01-23',
		closesBefore: 2,
		prices: [],
		highlights: ['Consultations with JD Max specialists, in Kampala', 'Review of your reports and scans', 'Treatment plan and cost estimate', 'Help with the medical visa and travel if you go ahead'],
		inclusions: ['Specialist consultation', 'Review of existing reports', 'Follow-up from the Altura medical desk'],
		exclusions: ['New tests or scans', 'Treatment, flights and visa (quoted separately)'],
		description: p(
			'Altura Tours & Travel and JD Max Health Care India bring hospital specialists to Kampala in January 2027.',
			'Bring your reports, scans and a list of current medication. Places are limited: register and we’ll confirm your time slot by email.'
		)
	}
];

/** Demo packages from earlier versions of this seed, removed on re-run. */
const retiredSlugs = [
	'bwindi-gorilla-trek', 'queen-elizabeth-safari', 'murchison-falls-safari', 'jinja-adventure', 'mombasa-beach-holiday', 'dubai-city-break',
	'kibale-chimpanzees', 'zanzibar-escape', 'sipi-falls-weekend', 'murchison-christmas-safari', 'zanzibar-new-year', 'rwenzori-day-hike',
	'kidepo-easter-expedition', 'lake-bunyonyi-retreat'
];

const topSpots = [
	{ id: 'demo_s1', name: 'Bwindi Impenetrable Forest', location: 'South-western Uganda', link: '/services/gorilla-trekking', summary: 'Home to around half of the world’s mountain gorillas. Trek to spend an hour with a habituated family.' },
	{ id: 'demo_s2', name: 'Queen Elizabeth National Park', location: 'Western Uganda', link: '/services/wildlife-safaris', summary: 'Tree-climbing lions in Ishasha and a boat cruise on the Kazinga Channel among hippos and elephants.' },
	{ id: 'demo_s3', name: 'Murchison Falls National Park', location: 'North-western Uganda', link: '/services/wildlife-safaris', summary: 'The Nile forces itself through a 7-metre gorge: game drives, a boat trip to the falls and rhino tracking at Ziwa.' },
	{ id: 'demo_s4', name: 'Source of the Nile', location: 'Jinja', link: '/services/holidays', summary: 'Where the world’s longest river leaves Lake Victoria: boat rides, rafting and sunset cruises, two hours from Kampala.' },
	{ id: 'demo_s5', name: 'Kibale Forest National Park', location: 'Western Uganda', link: '/services/gorilla-trekking', summary: 'The primate capital of East Africa, with chimpanzee tracking among 13 primate species.' },
	{ id: 'demo_s6', name: 'Lake Bunyonyi', location: 'Kabale', link: null, summary: 'A calm lake of 29 islands among terraced hills, the perfect rest after a gorilla trek.' }
];

const testimonials = [
	{ id: 'demo_t1', name: 'Hannah M.', location: 'Germany', rating: 5, featured: true, pkg: 'best-of-tanzania-safari-zanzibar', quote: 'The Ngorongoro Crater at sunrise was the moment of a lifetime. Altura handled everything, from the park fees to the lovely lodges.' },
	{ id: 'demo_t2', name: 'Brian K.', location: 'Kampala, Uganda', rating: 5, featured: true, pkg: 'egypt-cairo-escape', quote: 'Our Cairo trip was smooth from start to end. The visa came through quickly and the hotel was perfect.' },
	{ id: 'demo_t3', name: 'Grace A.', location: 'Mbarara, Uganda', rating: 5, featured: true, pkg: null, service: 'medical-tourism', quote: 'They organised my mother’s treatment in India and someone checked on us every day. I am very grateful.' },
	{ id: 'demo_t4', name: 'Tom & Lisa', location: 'United Kingdom', rating: 4, featured: false, pkg: 'december-zanzibar-trip', quote: 'Turtles, Stone Town and New Year on the beach. Our guide was brilliant.' }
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

	// Bookings keep their trip title and date when a package goes (packageId is set null).
	await prisma.tourPackage.deleteMany({ where: { slug: { in: retiredSlugs } } });

	const packageIds = new Map<string, string>();
	for (const [i, pkg] of packages.entries()) {
		const startDate = pkg.date ? new Date(`${pkg.date}T00:00:00Z`) : null;
		const bookingsCloseAt = startDate && pkg.closesBefore != null ? new Date(startDate.getTime() - pkg.closesBefore * 86_400_000) : null;
		const data = {
			title: pkg.title,
			summary: pkg.summary,
			description: pkg.description,
			location: pkg.location,
			kind: pkg.kind ?? 'TOUR',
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
			data: pkg.prices.map((pr, sortOrder) => ({ packageId, tier: pr.tier, label: pr.label, amountUGX: pr.ugx, amountUSD: pr.usd, isFromPrice: sortOrder === 0, sortOrder }))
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

	for (const [i, spot] of topSpots.entries()) {
		const data = { name: spot.name, location: spot.location, summary: spot.summary, linkUrl: spot.link, status: 'PUBLISHED' as const, sortOrder: i };
		await prisma.topSpot.upsert({ where: { id: spot.id }, update: data, create: { id: spot.id, ...data } });
	}

	// A few leads and bookings so the dashboard lists aren't empty.
	const inquiries = [
		{ id: 'demo_q1', name: 'Sarah Johnson', email: 'sarah.j@example.com', phone: '+44 7700 900123', country: 'United Kingdom', pkg: 'best-of-tanzania-safari-zanzibar', status: 'NEW' as const, groupSize: 2, travelIn: 60, message: 'We would love to do the Tanzania safari in July. Is there availability for two, on the Comfort tier?' },
		{ id: 'demo_q2', name: 'Moses Okello', email: null, phone: '0772 555 010', country: 'Uganda', pkg: 'christmas-in-cape-town', status: 'CONTACTED' as const, groupSize: 4, travelIn: 20, message: 'Family of four for Christmas. Please send a quote.' },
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
		{ id: 'demo_b1', trip: 'twende-mombasa-festive-trip', name: 'Peter Mugisha', email: 'peter.m@example.com', phone: '+256 772 444555', travellers: 2, option: 'Classic · Early bird, per person sharing', status: 'CONFIRMED' as const, staffNotes: 'Deposit paid on Mobile Money.' },
		{ id: 'demo_b2', trip: 'twende-mombasa-festive-trip', name: 'Joan Atim', email: 'joan.atim@example.com', phone: null, travellers: 1, option: 'Comfort · Per person sharing', status: 'PENDING' as const, staffNotes: '' },
		{ id: 'demo_b3', trip: 'december-zanzibar-trip', name: 'The Ssemakula family', email: 'ssemakula@example.com', phone: '+256 703 888999', travellers: 4, option: 'Classic · Per person sharing', status: 'PENDING' as const, staffNotes: '' },
		{ id: 'demo_b4', trip: 'jd-max-medical-camp-kampala', name: 'Daniel Kato', email: 'dkato@example.com', phone: '+256 755 111222', travellers: 1, option: null, status: 'PENDING' as const, staffNotes: 'Bringing knee MRI.' }
	];
	for (const [i, b] of bookings.entries()) {
		const trip = packages.find((x) => x.slug === b.trip)!;
		const data = {
			packageId: packageIds.get(b.trip)!,
			tripTitle: trip.title,
			tripDate: new Date(`${trip.date!}T00:00:00Z`),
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
		`Demo content ready: ${services.length} services, ${packages.length} packages (${packages.filter((x) => x.date && x.kind !== 'EVENT').length} scheduled trips, ` +
			`${packages.filter((x) => x.kind === 'EVENT').length} events), ${topSpots.length} top spots, ` +
			`${testimonials.length} testimonials, ${blogPosts.length} blog posts, ${institutions.length} institutions, ${medicalPartners.length} medical partners, ` +
			`${inquiries.length} inquiries, ${bookings.length} bookings.`
	);
} finally {
	await prisma.$disconnect();
}
