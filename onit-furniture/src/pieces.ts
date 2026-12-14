import armchair from './assets/products/armchair.webp'
import diningChair from './assets/products/dining-chair.webp'
import lamp from './assets/products/lamp.webp'
import sideboard from './assets/products/sideboard.webp'

// The four pieces of the new collection (photos with the background cut away).
// Names and prices are edited here.
export const pieces = [
  { id: 'ada', name: 'ada', title: 'Ada lounge chair', blurb: 'Lounge chair · olive fabric & walnut', specs: 'Olive woven fabric · Walnut legs', price: 395000, image: armchair },
  { id: 'tobi', name: 'tobi', title: 'Tobi dining chair', blurb: 'Dining chair · cream fabric & walnut', specs: 'Cream upholstery · Solid wood frame', price: 185000, image: diningChair },
  { id: 'zuri', name: 'zuri', title: 'Zuri floor lamp', blurb: 'Floor lamp · walnut, stone & brass', specs: 'Walnut · Stone inlay · Brass base · Linen shade', price: 165000, image: lamp },
  { id: 'eze', name: 'eze', title: 'Eze sideboard', blurb: 'Sideboard · fluted grey doors', specs: 'Fluted doors · Wood frame · Shown with round mirror', price: 640000, image: sideboard },
] as const

export type Piece = (typeof pieces)[number]
