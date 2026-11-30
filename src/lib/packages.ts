// Package kinds and price tiers, shared by the dashboard and the public site.

export const PACKAGE_KINDS = ['TOUR', 'EVENT'] as const;
export type PackageKind = (typeof PACKAGE_KINDS)[number];

export const packageKindMeta: Record<PackageKind, { label: string; description: string }> = {
	TOUR: { label: 'Tour', description: 'A trip or holiday. Listed with the tours.' },
	EVENT: { label: 'Event', description: 'A dated event, such as a medical camp. Gets its own homepage section.' }
};

/** Price levels, entry to premium. Every price is per person. */
export const PRICE_TIERS = ['CLASSIC', 'COMFORT', 'GOLD'] as const;
export type PriceTier = (typeof PRICE_TIERS)[number];

export const priceTierMeta: Record<PriceTier, { label: string; description: string }> = {
	CLASSIC: { label: 'Classic', description: 'The advertised price: good hotels, shared transfers.' },
	COMFORT: { label: 'Comfort', description: 'Upgraded hotels and more comfort on the road.' },
	GOLD: { label: 'Gold', description: 'Premium: top hotels, private transfers, extra touches.' }
};

export const tierLabel = (tier: PriceTier | null | undefined) => (tier ? priceTierMeta[tier].label : null);
