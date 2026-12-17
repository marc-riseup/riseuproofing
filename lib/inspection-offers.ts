// Public terms only. Verification history and follow-up dates live in the release log.
const freeVisit = {
  low: 'Free',
  high: 'Free',
  note: 'The inspection and repair estimate are free. We quote any corrective work separately for your approval.',
};

export const inspectionOffers = {
  'roof-inspection': {
    label: 'Free roof inspection',
    action: 'Book a Free Inspection',
    detail: 'We check accessible roof areas, explain the photos and recommend next steps. We’ll respond within a few hours to arrange your visit.',
    price: freeVisit,
    secondLabel: 'Estimate',
  },
  'commercial-roof-inspection': {
    label: 'Commercial roof assessment',
    action: 'Request an Assessment',
    detail: 'Request a free site visit. We’ll respond within a few hours to confirm roof access, the area to inspect and any reporting requirements.',
    price: { ...freeVisit, note: 'The roof inspection and estimate are free. Confirm the scope and cost of any separate reserve study or technical report before booking.' },
    secondLabel: 'Estimate',
  },
  'roof-certification': {
    label: 'Roof certificate',
    action: 'Ask About a Certificate',
    detail: 'The inspection is free. We’ll respond within a few hours to confirm document requirements, any certificate fee and your deadline.',
    price: { low: 'Free', high: 'Ask us', note: 'Bring the escrow or insurance request. Confirm any separate document fee before booking. Repairs require your approval.' },
    secondLabel: 'Certificate',
  },
} as const;

export type InspectionOfferId = keyof typeof inspectionOffers;

export function isInspectionOffer(slug: string): slug is InspectionOfferId {
  return Object.hasOwn(inspectionOffers, slug);
}

export const inspectionOptions = (Object.keys(inspectionOffers) as InspectionOfferId[]).map((value) => ({
  value,
  label: inspectionOffers[value].label,
  icon: value === 'commercial-roof-inspection' ? 'building' as const : 'shield' as const,
}));
