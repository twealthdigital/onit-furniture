import armchair from './assets/products/armchair.webp'
import diningChair from './assets/products/dining-chair.webp'
import lamp from './assets/products/lamp.webp'
import sideboard from './assets/products/sideboard.webp'
import heroArmchair from './assets/products/armchair-hero.webp'

// The four pieces of the new collection (photos with the background cut away).
// Names and prices are edited here.
export const pieces = [
  { id: 'lounge-chair', title: 'Luxury Lounge Chair', blurb: 'Olive fabric & walnut', specs: 'Olive woven fabric · Walnut legs', price: 395000, image: armchair },
  { id: 'dining-chair', title: 'Luxury Dining Chair', blurb: 'Cream fabric & walnut', specs: 'Cream upholstery · Solid wood frame', price: 185000, image: diningChair },
  { id: 'floor-lamp', title: 'Classic Floor Lamp', blurb: 'Walnut, stone & brass', specs: 'Walnut · Stone inlay · Brass base · Linen shade', price: 165000, image: lamp },
  { id: 'sideboard', title: 'Classic Sideboard', blurb: 'Fluted grey doors', specs: 'Fluted doors · Wood frame · Shown with round mirror', price: 640000, image: sideboard },
] as const

export type Piece = (typeof pieces)[number]

// The armchair on the home page (also sold in the shop)
export const hero = {
  id: 'aria',
  title: 'Classic Armchair',
  blurb: 'Walnut frame · Living room',
  price: 485000,
  image: heroArmchair,
}
