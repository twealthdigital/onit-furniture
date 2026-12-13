import ada from './assets/pieces/ada.webp'
import tobi from './assets/pieces/tobi.webp'
import zuri from './assets/pieces/zuri.webp'
import eze from './assets/pieces/eze.webp'

// The four pieces of the new collection. Each sheet is a 6 x 6 grid of turnaround frames.
export const pieces = [
  { id: 'ada', name: 'ada', title: 'Ada lounge chair', blurb: 'Lounge chair · walnut & rust bouclé', specs: 'Walnut · Rust bouclé · 78 × 76 × 80 cm', price: 395000, sheet: ada },
  { id: 'tobi', name: 'tobi', title: 'Tobi dining chair', blurb: 'Dining chair · walnut & woven cane', specs: 'Walnut · Cane · Cream seat · 49 × 54 × 88 cm', price: 185000, sheet: tobi },
  { id: 'zuri', name: 'zuri', title: 'Zuri floor lamp', blurb: 'Floor lamp · turned walnut stem', specs: 'Walnut · Brass · Linen dome · 48 × 48 × 162 cm', price: 165000, sheet: zuri },
  { id: 'eze', name: 'eze', title: 'Eze sideboard', blurb: 'Sideboard · fluted walnut doors', specs: 'Walnut · Brass knobs · 180 × 45 × 76 cm', price: 640000, sheet: eze },
] as const

export type Piece = (typeof pieces)[number]
export const FRAMES = 36

export const frameStyle = (sheet: string, frame: number) => ({
  backgroundImage: `url(${sheet})`,
  backgroundSize: '600% 600%',
  backgroundPosition: `${(frame % 6) * 20}% ${Math.floor(frame / 6) * 20}%`,
})
