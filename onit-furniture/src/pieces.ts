import chair1 from './assets/chairs/chair-1.webp'
import chair2 from './assets/chairs/chair-2.webp'
import chair3 from './assets/chairs/chair-3.webp'
import chair4 from './assets/chairs/chair-4.webp'

// The four pieces of the new collection. To use real photos, replace the files in assets/chairs
// (transparent background looks best) and edit the words and prices here.
export const pieces = [
  { id: 'ada', name: 'ada', title: 'Ada lounge chair', blurb: 'Lounge chair · walnut & rust bouclé', specs: 'Walnut · Rust bouclé · 78 × 76 × 80 cm', price: 395000, image: chair1 },
  { id: 'tobi', name: 'tobi', title: 'Tobi dining chair', blurb: 'Dining chair · walnut & woven cane', specs: 'Walnut · Cane · Cream seat · 49 × 54 × 88 cm', price: 185000, image: chair2 },
  { id: 'zuri', name: 'zuri', title: 'Zuri floor lamp', blurb: 'Floor lamp · turned walnut stem', specs: 'Walnut · Brass · Linen dome · 48 × 48 × 162 cm', price: 165000, image: chair3 },
  { id: 'eze', name: 'eze', title: 'Eze sideboard', blurb: 'Sideboard · fluted walnut doors', specs: 'Walnut · Brass knobs · 180 × 45 × 76 cm', price: 640000, image: chair4 },
] as const

export type Piece = (typeof pieces)[number]
