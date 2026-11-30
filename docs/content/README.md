# Website content: services, packages, articles

Copy-ready content for the dashboard, built from the company profile and flyers (`pdf24_converted.pdf`) and `docs/business-context.md`. There is one file per service. Each file holds:

1. **Service**: name, slug, summary, SEO and body content
2. **Packages**: only the packages on the flyers, with every package form field (type, schedule, price tiers, highlights, inclusions and exclusions). Services with no flyer package have none, and visitors use the service's request form instead.
3. **Article**: a blog post linked to the service, for SEO (#5 has two)

## Tips for copying

- **Rich text (service content, package description, article body):** open the file in Markdown preview (VS Code: `Ctrl+Shift+V`) and copy from the preview. TipTap keeps the headings, bold and lists when you paste rendered HTML. Raw markdown pastes as plain `##` text.
- **Highlights, inclusions and exclusions:** one bullet per row in the form.
- **Request form:** in the service editor, set **Air Ticketing, Hotel Booking, Visas & Travel Insurance** (#5) to "Flight request form" (it has an optional hotel/Airbnb and travel insurance section; visa needs go in its notes), **Study Abroad Programmes** (#7) to "Study abroad form", **School Tours** (#8) to "School tour form" and **Medical Tourism** (#6) to "Medical tourism form". Add hospitals under Medical Partners (for example JD Max Health Care India, with its logo) so patients can pick them; the medical form works without partners too. Add the partner institutions under Partner Institutions first, because the study form only appears once at least one is published. All other services use the general inquiry form.
- **Countries for study abroad and international school tours** come from **Partner Institutions** (currently one: University of Leeds, United Kingdom). When you publish an institution in a new country, add that country to #7 and #8 as their header notes describe.
- **Order to create things in:** services first, then packages (tick the service in "Services"), then articles (choose the related service).

## Prices: per person, in three tiers

Every price is **per person**. Each price row has a **tier**, picked in the package editor's Pricing card:

| Tier | Meaning |
|---|---|
| **Classic** | The advertised flyer price (as printed, never changed). It is the "From" price on cards. |
| **Comfort** | Upgraded hotels and more comfort on the road. |
| **Gold** | Premium: top hotels, private transfers, extra touches. Shown with a gold badge. |

- **Classic** rows come straight from the flyers. **Comfort and Gold** amounts are suggestions (about +30% and +75%, rounded) marked `[confirm]`: check them with the business before publishing, and say what each tier includes in the description if it differs from the flyer.
- Flyer prices that weren't per person were converted: the Zanzibar couple price (UGX 6m) is shown as UGX 3m per person. **Booking deposits** (Twende Mombasa UGX 600k, Zanzibar UGX 500k) are not prices; they are written in the description.
- Early-bird rates are their own Classic row (and the "From" price) until the early-bird period ends. Then delete that row and mark the standard Classic row as "From".

## Tours, scheduled trips and events

- **Type** (package editor sidebar): **Tour** for trips and holidays, **Event** for dated events such as the JD Max medical camp (#6). Events always have a date, take registrations (email required) and get their own "Events" section on the homepage, after the upcoming trips and featured tours.
- **Scheduled trip:** a tour with a departure date takes bookings instead of inquiries. The flyers give dates for **Turkey Expo (13 Dec 2026)**, **December Zanzibar Trip (26 Dec 2026)** and **Twende Mombasa (30 Dec 2026)**. Phuket and Cape Town are "Christmas" offers without fixed dates, so they stay as regular tours (inquiry form). Unpublish or update the festive packages after the season.

## Homepage "Most visited" (Top Spots)

Add these under **Dashboard → Top Spots**, each with a photo, and publish them. Link each one to the most relevant page.

| Name | Location | Summary | Link |
|---|---|---|---|
| Bwindi Impenetrable Forest | South-western Uganda | Home to around half of the world's mountain gorillas. Trek to spend an hour with a habituated family. | `/services/gorilla-chimpanzee-trekking` |
| Queen Elizabeth National Park | Western Uganda | Tree-climbing lions in Ishasha and a boat cruise on the Kazinga Channel among hippos and elephants. | `/services/guided-wildlife-safaris` |
| Murchison Falls National Park | North-western Uganda | The Nile forces itself through a 7-metre gorge. Game drives, a boat trip to the falls and rhino tracking at Ziwa. | `/services/guided-wildlife-safaris` |
| Source of the Nile | Jinja | Where the world's longest river leaves Lake Victoria: boat rides, rafting and sunset cruises, two hours from Kampala. | `/services/holiday-packages` |
| Kibale Forest National Park | Western Uganda | The primate capital of East Africa, with chimpanzee tracking among 13 primate species. | `/services/gorilla-chimpanzee-trekking` |
| Lake Bunyonyi | Kabale, South-western Uganda | A calm lake of 29 islands among terraced hills, the perfect rest after a gorilla trek. | `/contact` |

## Services (sortOrder matches the file number)

| # | Service | Packages (all from the flyers) | Article |
|---|---|---|---|
| 1 | [Guided Wildlife Safaris](01-guided-wildlife-safaris.md) | Best of Tanzania Safari, Nairobi City Tour | Uganda safari guide: parks and seasons |
| 2 | [Gorilla & Chimpanzee Trekking](02-gorilla-chimpanzee-trekking.md) | none | Gorilla trekking: permits, fitness, packing |
| 3 | [Holiday Packages](03-holiday-packages.md) | Twende Mombasa (scheduled), December Zanzibar Trip (scheduled) | Mombasa or Zanzibar for December? |
| 4 | [Custom Luxury Itineraries](04-custom-luxury-itineraries.md) | Best of Turkey Grand Tour, Christmas in Cape Town | How a tailor-made trip comes together |
| 5 | [Air Ticketing, Hotel Booking, Visas & Travel Insurance](05-flights-hotels-visas-insurance.md) | Mombasa Beach Getaway, Christmas in Phuket, Egypt: Cairo Escape | Cheaper flights out of Entebbe; Visa guide for Ugandan passport holders |
| 6 | [Medical Tourism](06-medical-tourism.md) | JD Max Health Care Medical Camp (**event**, January 2027) | Medical treatment abroad: step-by-step guide |
| 7 | [Study Abroad Programmes](07-study-abroad.md) | none | Studying abroad from Uganda: choosing a country and applying |
| 8 | [School Tours](08-school-tours.md) | none | Planning a school trip, at home or abroad |
| 9 | [Corporate & Business Travel](09-corporate-business-travel.md) | Turkey Expo & Market Trip (scheduled) | Business trips and trade fairs from Uganda |
| 10 | [Airport Transfers & Car Rental](10-airport-transfers-car-rental.md) | none | Hiring a safari vehicle in Uganda |

That is **10 flyer packages plus 1 event**. The packages that were made up for earlier drafts (Uganda Classic Safari, Bwindi Gorilla Express, Primates of Uganda, Dubai City Break, the three medical packages, the study abroad, school tour and car hire packages, and the Jinja Corporate Retreat) have been removed. If any of them already exist in the dashboard, unpublish or delete them.

## Open questions for the business

1. **"Car Bonding"** is on the services list in the PDF, but the PDF doesn't explain it. Does it mean vehicle import, bond and clearing? Once that's confirmed, it can become its own service.
2. **Best of Turkey Grand Tour**: the flyer says "6 days, 5 nights" but lists "4 nights accommodation 4★". Is one night spent on an overnight transfer?
3. **Best of Tanzania**: the flyer has no price or duration. The 8-day version and all three tier prices here are suggestions.
4. **Price tiers**: confirm the Comfort and Gold prices for every package, and what each tier includes.
5. **JD Max medical camp**: confirm the date in January 2027, the venue, the duration, the specialties and whether registration is free.
6. **Awards**: the flyers say "Multiple award winning tour operator". Name the awards if possible, because named awards build more trust.
7. **Hospital partners**: the flyers name **JD Max Health Care India**. Apollo appears only in the artwork, so these files don't claim it as a partner. Add other hospitals only once there is a written agreement.
8. **Permit prices** (UWA gorilla and chimp permits) change. Check the current rate before publishing.
