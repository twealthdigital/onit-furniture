import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowRight, Banknote, LayoutGrid, ShoppingBag, Sofa } from 'lucide-react'
import Logo from './Logo'
import FilterDropdown from './FilterDropdown'

const categories = ['Any', 'Armchairs', 'Sofas', 'Beds', 'Dining Sets', 'Tables', 'Wardrobes']
const rooms = ['Any', 'Living Room', 'Bedroom', 'Dining Room', 'Office']
const prices = ['Any', 'Under ₦100k', '₦100k to ₦300k', '₦300k to ₦1M', '₦1M and above']

// Wide, smooth S-curve traced from the reference: eases out of the bar's bottom
// edge, rises through the middle and rolls over into the top edge
function Cap({ side }: { side: 'l' | 'r' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 -1 150 77"
      preserveAspectRatio="none"
      className={`absolute -top-px hidden h-[calc(100%+1px)] w-[150px] xl:block ${
        side === 'l' ? 'right-[calc(100%-21px)]' : 'left-[calc(100%-21px)] [transform:scaleX(-1)]'
      }`}
    >
      <path d="M0 -1H150V76C75 76 75 0 0 0Z" fill="#f5eee0" />
    </svg>
  )
}

export default function Header({
  cartOpen,
  cartCount,
  bump,
  cartRef,
  panelOpen,
  onCartClick,
}: {
  cartOpen: boolean
  cartCount: number
  bump: number
  cartRef: RefObject<HTMLButtonElement>
  panelOpen: boolean
  onCartClick: () => void
}) {
  const [category, setCategory] = useState('Any')
  const [room, setRoom] = useState('Any')
  const [price, setPrice] = useState('₦300k to ₦1M')
  const shopRef = useRef<HTMLAnchorElement>(null)
  const mounted = useRef(false)

  // Cart in: it rushes in from the right edge, overshoots almost into Shop, shoves it, and
  // rattles back into place. Cart out: it slips away and Shop is dragged back (see the width spring below).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const cart = cartRef.current
    const shop = shopRef.current
    if (!cart || !shop) return
    if (cartOpen) {
      cart.animate(
        [
          { offset: 0, transform: 'translateX(190px)', opacity: 0, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
          { offset: 0.14, transform: 'translateX(110px)', opacity: 1, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
          { offset: 0.5, transform: 'translateX(-9px)', opacity: 1, easing: 'ease-out' },
          { offset: 0.68, transform: 'translateX(6px)', easing: 'ease-in-out' },
          { offset: 0.84, transform: 'translateX(-3px)', easing: 'ease-in-out' },
          { offset: 1, transform: 'translateX(0)', opacity: 1 },
        ],
        { duration: 1000 },
      )
      shop.animate(
        [
          { offset: 0, transform: 'translateX(0)' },
          { offset: 0.5, transform: 'translateX(0)', easing: 'ease-out' },
          { offset: 0.62, transform: 'translateX(-11px)', easing: 'ease-in-out' },
          { offset: 0.78, transform: 'translateX(4px)', easing: 'ease-in-out' },
          { offset: 0.9, transform: 'translateX(-1px)', easing: 'ease-in-out' },
          { offset: 1, transform: 'translateX(0)' },
        ],
        { duration: 1000 },
      )
    } else {
      cart.animate(
        [
          { offset: 0, transform: 'translateX(0)', opacity: 1, easing: 'ease-out' },
          { offset: 0.2, transform: 'translateX(-8px)', opacity: 1, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
          { offset: 1, transform: 'translateX(190px)', opacity: 0 },
        ],
        { duration: 650 },
      )
    }
  }, [cartOpen, cartRef])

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

        <div className="relative flex h-full flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2.5 sm:px-5 xl:flex-nowrap xl:gap-3 xl:px-6 xl:py-0">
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

      {/* Shop pill + cart: the cart slides in from the right edge and pushes Shop left, then slides back out when empty */}
      <div className="flex items-center justify-self-end">
        <a
          ref={shopRef}
          href="#shop"
          className={`group flex h-[60px] items-center gap-3 rounded-full px-7 text-[16px] font-bold transition-colors duration-500 hover:brightness-95 sm:px-9 ${
            panelOpen ? 'bg-[#2f1d10] text-[#f5eee0] shadow-[0_10px_28px_-10px_rgba(20,10,4,0.7)]' : 'glass text-ink'
          }`}
        >
          Shop
          <ArrowRight
            size={20}
            strokeWidth={2.4}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </a>
        <div
          className={`relative h-[60px] transition-[width,margin] ${
            cartOpen
              ? 'duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
              : 'duration-[750ms] ease-[cubic-bezier(0.34,1.8,0.64,1)]'
          }`}
          style={{ width: cartOpen ? 60 : 0, marginLeft: cartOpen ? 12 : 0 }}
        >
          <button
            ref={cartRef}
            type="button"
            aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            tabIndex={cartOpen ? 0 : -1}
            onClick={onCartClick}
            aria-expanded={panelOpen}
            className={`absolute left-0 top-0 grid h-[60px] w-[60px] place-items-center rounded-full transition-colors duration-500 hover:brightness-95 ${
              panelOpen ? 'bg-[#2f1d10] text-[#f5eee0] shadow-[0_10px_28px_-10px_rgba(20,10,4,0.7)]' : 'glass text-ink'
            } ${cartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            <span key={bump} className={bump ? 'animate-cart-pop' : ''}>
              <ShoppingBag size={22} strokeWidth={2.2} />
            </span>
            <span
              className={`absolute -right-0.5 -top-0.5 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-[#2f1d10] text-[11px] font-bold text-[#f5eee0] ring-2 ring-[#f5eee0] transition-transform duration-300 ${
                cartCount ? 'scale-100' : 'scale-0'
              }`}
            >
              {cartCount || 1}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
