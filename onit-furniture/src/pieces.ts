import armchair from './assets/products/armchair.webp'
import wardrobe from './assets/products/wardrobe.webp'
import lamp from './assets/products/lamp.webp'
import sideboard from './assets/products/sideboard.webp'
import armchairPhoto from './assets/products/armchair-photo.webp'
import wardrobePhoto from './assets/products/wardrobe-photo.webp'
import lampPhoto from './assets/products/lamp-photo.webp'
import sideboardPhoto from './assets/products/sideboard-photo.webp'
import lampArc from './assets/products/lamp-arc.webp'
import lampMoon from './assets/products/lamp-moon.webp'
import sideboardGold from './assets/products/sideboard-gold.webp'
import bedPhoto from './assets/products/bed.webp'
import heroArmchair from './assets/products/armchair-hero.webp'

// The four pieces of the new collection (photos with the background cut away).
// Names and prices are edited here. `bg` is the studio backdrop behind the piece on the carousel cards.
export const pieces = [
  { id: 'lounge-chair', title: 'Olive Lounge Chair', category: 'Chairs', blurb: 'Olive fabric & walnut', specs: 'Olive woven fabric · Walnut legs', price: 395000, image: armchair, bg: 'linear-gradient(180deg,#dcdcdc 0%,#c4c4c4 60%,#a9a9a9 100%)', photo: armchairPhoto, photoBg: '#d9d5d1', dark: false },
  { id: 'wardrobe', title: 'Espresso Wardrobe', category: 'Storage', blurb: 'Two doors, drawers & shelves', specs: 'Espresso wood finish · Two doors · Three drawers · Open shelves', price: 185000, image: wardrobe, bg: 'linear-gradient(180deg,#e2e2e2 0%,#cfcfcf 60%,#b8b8b8 100%)', photo: wardrobePhoto, photoBg: '#ffffff', dark: false },
  { id: 'floor-lamp', title: 'Brass Floor Lamp', category: 'Lighting', blurb: 'Walnut, stone & brass', specs: 'Walnut · Stone inlay · Brass base · Linen shade', price: 165000, image: lamp, bg: 'linear-gradient(180deg,#3a4150 0%,#2c323e 60%,#1f242d 100%)', photo: lampPhoto, extras: [lampArc, lampMoon], photoBg: '#8d8d90', dark: true },
  { id: 'sideboard', title: 'Fluted Sideboard', category: 'Storage', blurb: 'Fluted grey doors', specs: 'Fluted doors · Wood frame · Shown with round mirror', price: 640000, image: sideboard, bg: 'linear-gradient(180deg,#d6d6d6 0%,#bdbdbd 60%,#a3a3a3 100%)', photo: sideboardPhoto, extras: [sideboardGold, bedPhoto], photoBg: '#d5d4d2', dark: false },
] as const

export type Piece = (typeof pieces)[number]

// The armchair on the home page (also sold in the shop)
export const hero = {
  id: 'aria',
  title: 'Walnut Armchair',
  category: 'Chairs',
  blurb: 'Walnut frame · Living room',
  specs: 'Walnut frame · Soft upholstery · Living room piece',
  price: 485000,
  image: heroArmchair,
  bg: 'linear-gradient(180deg,#2a2018 0%,#1b130d 100%)',
  dark: true,
}

// Everything that is sold, in the order of the carousel
export type Product = {
  id: string
  title: string
  category: string
  blurb: string
  specs: string
  price: number
  image: string
  photo?: string
  photoBg?: string
  extras?: readonly string[]
  bg: string
  dark: boolean
  piece?: Piece
}
export const catalog: Product[] = [
  { ...hero },
  ...pieces.map((p) => ({ ...p, piece: p })),
]

export const categories = ['Chairs', 'Lighting', 'Storage'] as const
