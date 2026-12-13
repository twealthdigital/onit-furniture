import { useState } from 'react'
import { ArrowRight, Banknote, LayoutGrid, Sofa } from 'lucide-react'
import Logo from './Logo'
import FilterDropdown from './FilterDropdown'

const categories = ['Any', 'Armchairs', 'Sofas', 'Beds', 'Dining Sets', 'Tables', 'Wardrobes']
const rooms = ['Any', 'Living Room', 'Bedroom', 'Dining Room', 'Office']
const prices = ['Any', 'Under ₦100k', '₦100k to ₦300k', '₦300k to ₦1M', '₦1M and above']

// Deep S-curve built from two round arcs: a rounded shoulder at the top edge,
// a near-vertical middle, and a round sweep into the bar's bottom edge
function Cap({ side }: { side: 'l' | 'r' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 -1 104 77"
      preserveAspectRatio="none"
      className={`absolute -top-px hidden h-[calc(100%+1px)] w-[104px] xl:block ${
        side === 'l' ? 'right-[calc(100%-21px)]' : 'left-[calc(100%-21px)] [transform:scaleX(-1)]'
      }`}
    >
      <path d="M0 -1H104V76C75 76 52 59 52 38C52 17 29 0 0 0Z" fill="#f5eee0" />
    </svg>
  )
}

export default function Header() {
  const [category, setCategory] = useState('Any')
  const [room, setRoom] = useState('Any')
  const [price, setPrice] = useState('₦300k to ₦1M')

  return (
    <header className="relative z-30 grid animate-drop grid-cols-2 items-start gap-3 px-5 pt-5 sm:px-7 sm:pt-7 xl:pt-4 xl:grid-cols-[1fr_auto_1fr]">
      {/* Logo pill */}
      <a
        href="/"
        aria-label="Onit Furniture home"
        className="glass flex h-[60px] items-center justify-self-start rounded-full px-6 text-ink transition hover:brightness-95 sm:px-8"
      >
        <Logo className="h-[42px]" />
      </a>

      {/* Filters: flush with the top edge on desktop, its own row on small screens */}
      <div className="relative order-3 col-span-2 [filter:drop-shadow(0_6px_12px_rgba(47,29,16,0.2))] xl:[filter:none] xl:order-none xl:col-span-1 xl:-mt-4 xl:h-[76px]">
        <span
          aria-hidden
          className="glass absolute inset-0 rounded-[28px] shadow-none xl:-top-px xl:inset-x-5 xl:rounded-none"
        />
        <Cap side="l" />
        <Cap side="r" />

        <div className="relative flex h-full flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2.5 sm:px-5 xl:flex-nowrap xl:gap-1 xl:px-2 xl:py-0">
          <FilterDropdown
            icon={LayoutGrid}
            label="Category"
            options={categories}
            value={category}
            onChange={setCategory}
            align="left"
          />
          <FilterDropdown
            icon={Sofa}
            label="Room"
            options={rooms}
            value={room}
            onChange={setRoom}
            align="center"
          />
          <FilterDropdown
            icon={Banknote}
            label="Price Range"
            options={prices}
            value={price}
            onChange={setPrice}
            align="right"
          />
        </div>
      </div>

      {/* Shop pill */}
      <a
        href="#shop"
        className="glass group flex h-[60px] items-center gap-3 justify-self-end rounded-full px-7 text-[16px] font-bold text-ink transition hover:brightness-95 sm:px-9"
      >
        Shop
        <ArrowRight
          size={20}
          strokeWidth={2.4}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </a>
    </header>
  )
}
