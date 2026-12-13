import { useRef, useState } from 'react'
import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import ProductCard from './components/ProductCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair-night.webp'

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function App() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'added'>('idle')
  const [cartOpen, setCartOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [bump, setBump] = useState(0)
  const cartRef = useRef<HTMLButtonElement>(null)
  const flyRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  // The chair lifts out of the photo, stretches along a curve and shrinks into the cart icon
  const flyChair = () =>
    new Promise<void>((resolve) => {
      const el = flyRef.current
      const cart = cartRef.current
      if (!el || !cart) return resolve()
      const r = cart.getBoundingClientRect()
      const S = 150
      const sx = window.innerWidth * 0.79
      const sy = window.innerHeight * 0.5
      const tx = r.left + r.width / 2
      const ty = r.top + r.height / 2
      const cx = sx
      const cy = ty
      const pt = (t: number) => ({
        x: (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * tx,
        y: (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ty,
      })
      const tf = (x: number, y: number, a: number, k: number, st: number) =>
        `translate(${x - S / 2}px, ${y - S / 2}px) rotate(${a}deg) scale(${k * st}, ${k / st})`
      const lift = 0.22
      const frames: Keyframe[] = [
        { offset: 0, transform: tf(sx, sy, 0, 0.25, 1), opacity: 0 },
        { offset: lift, transform: tf(sx, sy, 0, 1, 1), opacity: 1 },
      ]
      const N = 16
      for (let i = 1; i <= N; i++) {
        const t = ease(i / N)
        const p = pt(t)
        const q = pt(Math.min(1, t + 0.01))
        const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
        const k = 1 - 0.68 * t
        const st = 1 + 0.65 * Math.sin(Math.PI * t)
        frames.push({
          offset: lift + (1 - lift) * (i / N),
          transform: tf(p.x, p.y, ang, k, st),
          opacity: i / N > 0.9 ? 1 - (i / N - 0.9) * 10 : 1,
        })
      }
      el.animate(frames, { duration: 1500, easing: 'linear', fill: 'forwards' }).onfinish = () => {
        el.style.opacity = '0'
        resolve()
      }
    })

  const toggleCart = async () => {
    if (busy.current) return
    busy.current = true
    try {
      if (status === 'added') {
        // Out again: badge pops away, then the cart slides back and Shop returns
        setCartCount(0)
        await wait(300)
        setCartOpen(false)
        setStatus('idle')
        await wait(650)
      } else {
        setStatus('loading')
        await wait(1100)
        setCartOpen(true)
        await wait(700)
        await flyChair()
        setCartCount(1)
        setBump((b) => b + 1)
        setStatus('added')
      }
    } finally {
      busy.current = false
    }
  }

  return (
    // The cream padding is the thin frame line around the whole screen
    <main className="h-svh min-h-[620px] w-full relative overflow-hidden bg-[#f5eee0] p-[4px]">
      <div className="relative h-full w-full overflow-hidden rounded-[28px] sm:rounded-[40px] lg:rounded-[56px]">
        <img
          src={hero}
          alt="Walnut framed armchair in a warm, marble lined living room"
          className="absolute inset-0 h-full w-full animate-settle object-cover"
          style={{ objectPosition: '65% 50%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

        <HeroText />
        <InfoCard />
        <ProductCard status={status} onToggleCart={toggleCart} />
        <Header cartOpen={cartOpen} cartCount={cartCount} bump={bump} cartRef={cartRef} />
        {/* 2px cream inner edge: hides the thin seam where cream shapes meet the rounded corners */}
        <div className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] ring-2 ring-inset ring-[#f5eee0]" />
      </div>
      {/* Deep brown only in the void outside the rounded bottom-left corner (radius 28 / 40 / 56 + 4px frame) */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 z-50 h-8 w-8 bg-[radial-gradient(circle_at_100%_0,transparent_26px,#2a1a10_26.5px)] sm:h-11 sm:w-11 sm:bg-[radial-gradient(circle_at_100%_0,transparent_38px,#2a1a10_38.5px)] lg:h-[60px] lg:w-[60px] lg:bg-[radial-gradient(circle_at_100%_0,transparent_54px,#2a1a10_54.5px)]"
      />
      {/* The chair that flies into the cart */}
      <div
        ref={flyRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] h-[150px] w-[150px] rounded-full opacity-0 shadow-[0_18px_40px_-12px_rgba(20,10,4,0.7)] ring-[3px] ring-white"
        style={{ backgroundImage: `url(${hero})`, backgroundSize: '350% auto', backgroundPosition: '74% 50%' }}
      />
      {/* Rail sits in front of the left and bottom frame line */}
      <SideRail />
    </main>
  )
}
