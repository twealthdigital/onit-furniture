import { useRef, useState } from 'react'
import MaskCapture, { type MaskCaptureHandle } from './components/MaskCapture'
import CartPanel from './components/CartPanel'
import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import ProductCard from './components/ProductCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair-night.webp'

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))
export default function App({ logoVisible = true }: { logoVisible?: boolean }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'added'>('idle')
  const [cartOpen, setCartOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [bump, setBump] = useState(0)
  const [panelOpen, setPanelOpen] = useState(false)
  const [searchLift, setSearchLift] = useState(false)
  const cartRef = useRef<HTMLButtonElement>(null)
  const captureRef = useRef<MaskCaptureHandle>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  // CapCut-style mask: the page darkens around a window that shrinks onto the chair, snaps a
  // screenshot and carries the chair to the cart icon. (The earlier cloth-rip version is still
  // in components/ClothRip.tsx if we want it back.)
  const captureToCart = () => {
    const frame = frameRef.current?.getBoundingClientRect()
    const target = cartRef.current?.getBoundingClientRect()
    if (!frame || !target || !captureRef.current) return Promise.resolve()
    return captureRef.current.play({
      frame,
      target,
      onLand: () => {
        setCartCount(1)
        setBump((b) => b + 1)
      },
    })
  }

  // Take it out again (trash icon in the cart): badge pops away, then the cart slides back and
  // Shop returns
  const removeFromCart = async () => {
    if (busy.current) return
    busy.current = true
    try {
      setPanelOpen(false)
      setCartCount(0)
      await wait(300)
      setCartOpen(false)
      setStatus('idle')
      await wait(650)
    } finally {
      busy.current = false
    }
  }

  // The round button on the product card. Once the chair is in the cart, tapping "Added" just
  // opens the cart so you can see it in there; it no longer removes the item.
  const toggleCart = async () => {
    if (status === 'added') {
      setPanelOpen(true)
      return
    }
    if (busy.current) return
    busy.current = true
    try {
      setStatus('loading')
      await wait(1100)
      setCartOpen(true)
      await wait(1050)
      await captureToCart()
      setCartCount(1)
      setStatus('added')
    } finally {
      busy.current = false
    }
  }

  return (
    // The cream padding is the thin frame line around the whole screen
    <main className="relative flex h-svh min-h-[620px] w-full overflow-hidden bg-[#f5eee0] p-[4px]">
      <div ref={frameRef} className="relative h-full min-w-0 flex-1 overflow-hidden rounded-[28px] [container-type:inline-size] sm:rounded-[40px] lg:rounded-[56px]">
        <img
          src={hero}
          alt="Walnut framed armchair in a warm, marble lined living room"
          className="absolute inset-0 h-full w-full animate-settle object-cover"
          style={{ objectPosition: '65% 50%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

        <HeroText lifted={searchLift} />
        <InfoCard />
        <ProductCard status={status} onToggleCart={toggleCart} />
        <Header
          cartOpen={cartOpen}
          cartCount={cartCount}
          bump={bump}
          cartRef={cartRef}
          panelOpen={panelOpen}
          logoVisible={logoVisible}
          onCartClick={() => cartCount > 0 && setPanelOpen((v) => !v)}
        />
        {/* 2px cream inner edge: hides the thin seam where cream shapes meet the rounded corners */}
        <div className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] ring-2 ring-inset ring-[#f5eee0]" />
      </div>
      {/* Cart panel: the page frame narrows from the right (nothing is cropped, the layout re-fits) */}
      <CartPanel
        open={panelOpen}
        count={cartCount}
        onClose={() => setPanelOpen(false)}
        onRemove={removeFromCart}
      />
      {/* Deep brown only in the void outside the rounded bottom-left corner (radius 28 / 40 / 56 + 4px frame) */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 z-50 h-8 w-8 bg-[radial-gradient(circle_at_100%_0,transparent_26px,#2a1a10_26.5px)] sm:h-11 sm:w-11 sm:bg-[radial-gradient(circle_at_100%_0,transparent_38px,#2a1a10_38.5px)] lg:h-[60px] lg:w-[60px] lg:bg-[radial-gradient(circle_at_100%_0,transparent_54px,#2a1a10_54.5px)]"
      />
      <MaskCapture ref={captureRef} />
      {/* Rail sits in front of the left and bottom frame line */}
      <SideRail onSearchLift={setSearchLift} />
    </main>
  )
}
