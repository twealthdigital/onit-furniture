import { useCallback, useEffect, useRef, useState } from 'react'
import MaskCapture, { type MaskCaptureHandle } from './components/MaskCapture'
import CartPanel, { type CartItem } from './components/CartPanel'
import Collection from './components/Collection'
import StoryDock from './components/StoryDock'
import { hero as heroPiece, type Piece, type Product } from './pieces'
import Shop from './components/Shop'
import CollectionsPage from './components/CollectionsPage'
import CategoriesPage from './components/CategoriesPage'
import type { View } from './views'
import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import ProductCard from './components/ProductCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair-night.webp'
import { useScrollStory } from './useScrollStory'

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))
// The hero chair, cropped from the hero photo (chair box as fractions of the image)
const BOX = { l: 0.425, w: 0.48, t: 0.18, h: 0.75 }
const ARIA = {
  id: heroPiece.id,
  name: heroPiece.title,
  sub: 'Living room collection',
  price: heroPiece.price,
  thumb: {
    backgroundImage: `url(${hero})`,
    backgroundSize: `${100 / BOX.w}% auto`,
    backgroundPosition: `${(BOX.l / (1 - BOX.w)) * 100}% ${(BOX.t / (1 - BOX.h)) * 100}%`,
    backgroundRepeat: 'no-repeat',
  },
}

export default function App({ logoVisible = true }: { logoVisible?: boolean }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'added'>('idle')
  const [cartOpen, setCartOpen] = useState(false)
  const [items, setItems] = useState<CartItem[]>([])
  const [inCollection, setInCollection] = useState(false)
  const cartCount = items.reduce((n, i) => n + i.qty, 0)
  const [bump, setBump] = useState(0)
  const [panelOpen, setPanelOpen] = useState(false)
  const [searchLift, setSearchLift] = useState(false)
  const [view, setView] = useState<View | null>(null)
  const [shopCat, setShopCat] = useState<string | null>(null)
  const cartRef = useRef<HTMLButtonElement>(null)
  const captureRef = useRef<MaskCaptureHandle>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const dockRef = useRef<HTMLElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  useScrollStory(wrapRef, mainRef, frameRef, dockRef, sheetRef, setInCollection)

  // Any "#shop" link on the page (header Shop button, the arrows on the cards) opens the shop
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#shop') setView('shop')
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const closeView = useCallback(() => {
    setView(null)
    if (window.location.hash === '#shop') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }, [])
  const openView = useCallback((v: View | null) => (v ? setView(v) : closeView()), [closeView])
  useEffect(() => {
    if (!view) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeView()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, closeView])
  const addProduct = (p: Product) => (p.piece ? addPiece(p.piece) : addAria())

  const addItem = (item: Omit<CartItem, 'qty'>) =>
    setItems((list) =>
      list.some((i) => i.id === item.id)
        ? list.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...list, { ...item, qty: 1 }],
    )
  const addPiece = (p: Piece) => {
    const thumb = {
      backgroundImage: `url(${p.image})`,
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    }
    addItem({ id: p.id, name: p.title, sub: p.blurb, price: p.price, thumb: { ...thumb, backgroundSize: 'contain' } })
    setBump((b) => b + 1)
  }
  const addAria = () => addItem(ARIA)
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
        addAria()
        setBump((b) => b + 1)
      },
    })
  }

  // Take a line out (trash icon in the cart). When it was the last one on the hero page, the badge
  // pops away, then the cart slides back and Shop returns
  const removeItem = async (id: string) => {
    if (busy.current) return
    if (id === ARIA.id) setStatus('idle')
    if (items.length > 1 || inCollection) {
      setItems((list) => list.filter((i) => i.id !== id))
      if (items.length === 1) setCartOpen(false)
      return
    }
    busy.current = true
    try {
      setPanelOpen(false)
      setItems([])
      await wait(300)
      setCartOpen(false)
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
      setItems((list) => (list.some((i) => i.id === ARIA.id) ? list : [...list, { ...ARIA, qty: 1 }]))
      setStatus('added')
    } finally {
      busy.current = false
    }
  }

  return (
    // Tall wrapper = the scroll distance of the story. <main> stays pinned inside it, so the whole
    // show keeps playing inside the rounded cream frame while you scroll.
    <div ref={wrapRef} style={{ height: 'calc(max(100svh, 620px) + 240vh)' }}>
    {/* The cream padding is the thin frame line around the whole screen */}
    <main ref={mainRef} className={`sticky top-0 flex h-svh min-h-[620px] w-full overflow-hidden bg-[color:var(--surface)] p-[4px] ${view ? 'theme-brown' : ''}`}>
      <div ref={frameRef} className="relative h-full min-w-0 flex-1 overflow-hidden rounded-[28px] [container-type:inline-size] sm:rounded-[40px] lg:rounded-[56px]">
        <div data-hero-layer className="absolute inset-0">
          <img
            src={hero}
            alt="Walnut framed armchair in a warm, marble lined living room"
            className="absolute inset-0 h-full w-full animate-settle object-cover"
            style={{ objectPosition: '65% 50%' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

          <HeroText lifted={searchLift} />
          <InfoCard />
        </div>
        {/* Next section's backdrop: starts as the info card, then stretches and spreads (clipped
            each frame by useScrollStory) */}
        <div ref={sheetRef} aria-hidden className="pointer-events-none invisible absolute inset-0 z-[21]" />
        <Collection onAdd={addPiece} />
        <CollectionsPage open={view === 'collections'} onAdd={addProduct} />
        <CategoriesPage
          open={view === 'categories'}
          onPick={(c) => {
            setShopCat(c)
            setView('shop')
          }}
        />
        <Shop open={view === 'shop'} category={shopCat} onCategory={setShopCat} onClose={closeView} onAdd={addProduct} />
        <div data-hero-layer>
          {/* Product card drops down and fades as you scroll */}
          <div
            className="story-prod pointer-events-none absolute inset-0 z-20 [&>*]:pointer-events-auto"
            style={{
              opacity: 'calc(1 - var(--prod, 0))',
              transform: 'translateY(calc(var(--prod, 0) * 26vh))',
            }}
          >
            <ProductCard status={status} onToggleCart={toggleCart} />
          </div>
        </div>
        <Header
          cartOpen={cartOpen || inCollection || !!view || items.length > 0}
          cartCount={cartCount}
          bump={bump}
          cartRef={cartRef}
          panelOpen={panelOpen}
          logoVisible={logoVisible}
          onCartClick={() => setPanelOpen((v) => !v)}
        />
        {/* 2px cream inner edge: hides the thin seam where cream shapes meet the rounded corners */}
        <div className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] ring-2 ring-inset ring-[color:var(--surface)]" />
      </div>
      {/* Cart panel: the page frame narrows from the right (nothing is cropped, the layout re-fits) */}
      <CartPanel
        open={panelOpen}
        items={items}
        onClose={() => setPanelOpen(false)}
        onQty={(id, d) =>
          setItems((list) => list.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.qty + d) } : i)))
        }
        onRemove={removeItem}
      />
      {/* Deep brown only in the void outside the rounded bottom-left corner (radius 28 / 40 / 56 + 4px frame) */}
      <div
        aria-hidden
        style={{ transform: 'translate(calc((1 - var(--sweep, 1)) * -64px), calc((1 - var(--sweep, 1)) * 64px))' }}
        className="pointer-events-none absolute bottom-0 left-0 z-50 h-8 w-8 bg-[radial-gradient(circle_at_100%_0,transparent_26px,#2a1a10_26.5px)] sm:h-11 sm:w-11 sm:bg-[radial-gradient(circle_at_100%_0,transparent_38px,#2a1a10_38.5px)] lg:h-[60px] lg:w-[60px] lg:bg-[radial-gradient(circle_at_100%_0,transparent_54px,#2a1a10_54.5px)]"
      />
      <MaskCapture ref={captureRef} />
      {/* Rail sits in front of the left and bottom frame line */}
      <SideRail onSearchLift={setSearchLift} view={view} onView={openView} />
      <StoryDock ref={dockRef} onView={openView} />
    </main>
    </div>
  )
}
