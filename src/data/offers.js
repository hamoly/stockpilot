// What StockPilot sells. Prices are in US dollars.
export const offers = [
  {
    id: 'starter',
    kind: 'plan',
    name: 'Starter',
    price: 29,
    description: 'For one store with up to 500 products. Reorder list and stuck-cash report.',
    image: '/images/offers/starter.svg',
    imageText: 'A shelf with three boxes',
  },
  {
    id: 'growth',
    kind: 'plan',
    name: 'Growth',
    price: 59,
    description:
      'For up to three stores and 2,500 products. Adds stock locations and supplier lead times.',
    image: '/images/offers/growth.svg',
    imageText: 'A shelf with nine boxes in three stacks',
  },
  {
    id: 'advanced',
    kind: 'plan',
    name: 'Advanced',
    price: 119,
    description: 'For up to ten stores and 10,000 products. Everything in Growth, at a larger size.',
    image: '/images/offers/advanced.svg',
    imageText: 'A full shelf with five tall stacks of boxes',
  },
  {
    id: 'store-connection',
    kind: 'service',
    name: 'Store connection',
    price: 149,
    description: 'We connect one store and check that its numbers match.',
    image: '/images/offers/store-connection.svg',
    imageText: 'Two boxes joined by a cable',
  },
  {
    id: 'guided-onboarding',
    kind: 'service',
    name: 'Guided onboarding',
    price: 249,
    description: 'Two calls to set up your costs, suppliers and lead times.',
    image: '/images/offers/guided-onboarding.svg',
    imageText: 'A checklist on a clipboard',
  },
  {
    id: 'stock-review',
    kind: 'service',
    name: 'Stock review',
    price: 199,
    description: 'A written review of your slow stock and what to reorder.',
    image: '/images/offers/stock-review.svg',
    imageText: 'A magnifying glass over a stack of orange boxes',
  },
]

// Plans are sold by the month. Services are sold one at a time.
export const offerKinds = {
  plan: {
    title: 'Monthly plans',
    priceNote: 'a month',
    unit: 'month',
    units: 'months',
    maxQuantity: 24,
  },
  service: {
    title: 'One-time services',
    priceNote: 'each',
    unit: 'service',
    units: 'services',
    maxQuantity: 10,
  },
}

export const findOffer = (id) => offers.find((offer) => offer.id === id)
