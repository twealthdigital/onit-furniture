import { useState } from 'react'
import { ArrowRight, Banknote, LayoutGrid, Sofa } from 'lucide-react'
import Logo from './Logo'
import FilterDropdown from './FilterDropdown'

const categories = ['Any', 'Armchairs', 'Sofas', 'Beds', 'Dining Sets', 'Tables', 'Wardrobes']
const rooms = ['Any', 'Living Room', 'Bedroom', 'Dining Room', 'Office']
const prices = ['Any', 'Under ₦100k', '₦100k to ₦300k', '₦300k to ₦1M', '₦1M and above']

export default function Header() {
  const [category, setCategory] = useState('Any')
  const [room, setRoom] = useState('Any')
  const [price, setPrice] = useState('₦300k to ₦1M')

  return (
    <header className="relative z-30 grid animate-drop grid-cols-2 items-start gap-3 px-5 pt-5 sm:px-7 sm:pt-7 lg:grid-cols-[1fr_auto_1fr]">
      {/* Logo pill */}
      <a
        href="/"
        aria-label="Onit Furniture home"
        className="glass flex h-[68px] items-center justify-self-start rounded-full border border-white/50 px-6 text-ink transition hover:bg-white/70 sm:px-8"
      >
        <Logo className="h-[50px]" />
      </a>

      {/* Filters: flush with the top edge on desktop, its own row on small screens */}
      <div className="relative order-3 col-span-2 lg:order-none lg:col-span-1 lg:-mt-7 lg:h-24">
        <span
          aria-hidden
          className="glass absolute inset-0 rounded-[28px] border border-white/50 lg:rounded-b-[44px] lg:rounded-t-none lg:border-t-0"
        />
        <span aria-hidden className="ear ear-l hidden lg:block" />
        <span aria-hidden className="ear ear-r hidden lg:block" />

        <div className="relative flex h-full flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2.5 sm:px-5 lg:flex-nowrap lg:gap-3 lg:px-7 lg:pb-0 lg:pt-7">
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
        className="glass group flex h-[68px] items-center gap-3 justify-self-end rounded-full border border-white/50 px-7 text-[17px] font-bold text-ink transition hover:bg-white/70 sm:px-9"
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
