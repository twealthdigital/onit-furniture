import { useCallback, useEffect, useRef, useState } from 'react'
import MaskCapture, { type MaskCaptureHandle } from './components/MaskCapture'
import CartPanel, { type CartItem } from './components/CartPanel'
import Collection from './components/Collection'
import StoryDock from './components/StoryDock'
import { hero as heroPiece, type Piece, type Product } from './pieces'
import Shop from './components/Shop'
import CategoriesPage from './components/CategoriesPage'
import type { View } from './views'
import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import ProductCard from './components/ProductCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair-night.webp'
import { useScrollStory } from './useScrollStory'
import { EXTRA, scrollToStory } from './scrollStory'
import { sheetStyle } from './sheet'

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
  // Past the hero -> collection story the page keeps scrolling: 0 = collection, 1 = categories, 2 = shop
  const [stage, setStage] = useState(0)
  const [shopLive, setShopLive] = useState(false)
  const [on1, setOn1] = useState(false)
  const [on2, setOn2] = useState(false)
  const [shopCat, setShopCat] = useState<string | null>(null)
  const cartRef = useRef<HTMLButtonElement>(null)
  const captureRef = useRef<MaskCaptureHandle>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const dockRef = useRef<HTMLElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  useScrollStory(wrapRef, mainRef, frameRef, dockRef, sheetRef, setInCollection)

  // The section the page is on right now (null while still on the hero)
  const view: View | null = inCollection ? (['collections', 'categories', 'shop'] as const)[stage] : null

  // Beyond the story the page keeps scrolling for EXTRA more screens: the categories grow out of a
  // card over the collection, then the shop over the categories (--e1 / --e2, 0..1). The progress
  // is smoothed like the hero story, so it glides instead of following the wheel step by step.
  useEffect(() => {
    const main = mainRef.current
    const wrap = wrapRef.current
    if (!main || !wrap) return
    const clamp = (v: number) => Math.min(1, Math.max(0, v))
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let target = 0
    let cur = 0
    let raf = 0
    let last = 0
    const paint = () => {
      // per section: --u = stretch up to the top, --s = spread sideways (see sheet.ts)
      const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
      for (const k of [1, 2]) {
        const t = clamp(cur - (k - 1))
        main.style.setProperty(`--u${k}`, ease(seg(t, 0, 0.6)).toFixed(4))
        main.style.setProperty(`--s${k}`, ease(seg(t, 0.5, 1)).toFixed(4))
      }
      // Wide screens: the hero's own side rail (separate round icons + account pill) comes back on the
      // categories and shop pages. The dock pill hands over to it once the sheet has reached the top.
      const wide = window.matchMedia('(min-width: 1280px)').matches
      let sep = 0 // dock pill -> account pill of the rail
      let rsep = 0 // the round icons of the rail slid back in
      if (wide) {
        if (cur < 1) {
          sep = ease(seg(cur, 0.5, 0.62))
          rsep = cur < 0.5 ? 0 : ease(seg(cur, 0.5, 0.7))
        } else {
          // the shop uses the collection's single side panel again: the rail slides out, the dock is back at once
          const t = cur - 1
          sep = 1 - ease(seg(t, 0, 0.08))
          rsep = 1 - ease(seg(t, 0, 0.3))
        }
      }
      main.style.setProperty('--sep', sep.toFixed(3))
      main.style.setProperty('--rsep', rsep.toFixed(3))
      main.style.setProperty('--rst', (0.4 * Math.sin(Math.PI * rsep)).toFixed(3))
      main.classList.toggle('story-railin', rsep > 0.01)
      main.classList.toggle('story-pillin', sep > 0.001)
      main.classList.toggle('story-sep', sep > 0.5)
      // the dock's own icons slide out while the sheet stretches (on narrow screens they come back one by one)
      for (let i = 0; i < 5; i++) {
        let v = 1
        if (wide) v = cur < 1 ? 1 - ease(seg(cur, 0, 0.3)) : ease(seg(cur - 1, 0.5 + i * 0.07, 0.7 + i * 0.07))
        else
          for (const k of [1, 2]) {
            const t = cur - (k - 1)
            if (t <= 0 || t >= 1) continue
            const a = 0.5 + i * 0.07
            v = Math.min(v, t < 0.3 ? 1 - ease(seg(t, 0, 0.3)) : ease(seg(t, a, a + 0.2)))
          }
        main.style.setProperty(`--dk${i}`, v.toFixed(3))
      }
      // the side panel stretches while a section grows over the last one (0 -> 1 -> 0 per section)
      const w = (t: number) => Math.sin(Math.PI * clamp(t))
      main.style.setProperty('--dst', Math.max(w(cur), w(cur - 1)).toFixed(3))
      // hidden until the sheet has really started, so its starting card never lingers at the bottom
      setOn1(ease(seg(clamp(cur), 0, 0.6)) > 0.001)
      setOn2(ease(seg(clamp(cur - 1), 0, 0.6)) > 0.001)
    }
    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16.7
      last = now
      cur += (target - cur) * (1 - Math.pow(0.86, dt / 16.7))
      if (Math.abs(target - cur) < 0.0004) cur = target
      paint()
      raf = cur === target ? 0 : requestAnimationFrame(tick)
      if (!raf) last = 0
    }
    const update = () => {
      const vh = window.innerHeight
      const storyEnd = wrap.offsetHeight - vh - EXTRA * vh
      target = Math.min(EXTRA, Math.max(0, (window.scrollY - storyEnd) / vh))
      setStage(target < 0.5 ? 0 : target < 1.5 ? 1 : 2)
      setShopLive(target > 1.97)
      if (reduce) {
        cur = target
        paint()
      } else if (!raf) raf = requestAnimationFrame(tick)
    }
    update()
    cur = target
    paint()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Frame colours per section. Set with classList, not in JSX: a re-render that changes main's
  // className would wipe the classes the scroll story toggles on it (story-s2, story-dock-on …)
  useEffect(() => {
    const m = mainRef.current
    if (!m) return
    m.classList.toggle('theme-brown', view === 'categories')
  }, [view])

  // Every icon / button that opens a section glides the page to it
  const openView = useCallback((v: View | null) => {
    scrollToStory(v === null ? 0 : v === 'collections' ? 1 : v === 'categories' ? 2 : 3)
  }, [])
  // Any "#shop" link on the page (header Shop button) glides down to the shop
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash !== '#shop') return
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      openView('shop')
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [openView])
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
    <div ref={wrapRef} style={{ height: `calc(max(100svh, 620px) + 240vh + ${EXTRA * 100}vh)` }}>
    {/* The cream padding is the thin frame line around the whole screen */}
    <main ref={mainRef} className={`sticky top-0 flex h-svh min-h-[620px] w-full overflow-hidden bg-[color:var(--surface)] p-[4px]`}>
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
        <CategoriesPage
          open={view === 'categories'}
          sheet={sheetStyle('--u1', '--s1', on1, 1, '#f2f2f2', '--u2')}
          onAdd={addProduct}
        />
        <Shop
          open={view === 'shop'}
          live={shopLive}
          sheet={sheetStyle('--u2', '--s2', on2, 2, '#160d07')}
          category={shopCat}
          onCategory={setShopCat}
          onAdd={addProduct}
        />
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
      <StoryDock ref={dockRef} active={view ?? 'collections'} onView={openView} />
    </main>
    </div>
  )
}
