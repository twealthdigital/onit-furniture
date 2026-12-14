import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import {
  Bell,
  House,
  LayoutGrid,
  Search,
  Settings,
  Sofa,
  Store,
  User,
  type LucideIcon,
} from 'lucide-react'

import { views, type View } from '../views'

const CREAM = '#f5eee0'
const SIZE = 44
const GAP = 'clamp(8px,2.2vh,22px)'
const SPRING = 'cubic-bezier(0.3,1.2,0.5,1)'
const SEARCH = 1

const nav: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'collections', label: 'Collections', icon: Sofa },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'shop', label: 'Shop', icon: Store },
]

// Dock-style wave around the hovered icon: it swells and bulges out to the right, its neighbours
// follow by less and less, so the straight column bends into a curve.
function wave(i: number, h: number | null) {
  const d = h === null ? 99 : i - h
  const pull = Math.exp(-(d * d) / 1.1)
  return { shift: pull * 16, scale: 1 + pull * 0.3 }
}

type Geo = { tops: number[]; left: number; height: number }

// Left rail: standalone round buttons at the top; below them one cream pill that sits in front of the
// screen frame (left + bottom outline) with its own rounded corner, then a curve that sweeps into the bottom edge.
// Rendered at <main> level (not inside the clipped photo) so it can cover the frame. Desktop only, like the header notch.
//
// The active icon is a single deep brown "drop" that stretches from the old icon to the new one.
// Search is special: the headline lifts, then a glass bar grows out of the search icon.
export default function SideRail({
  onSearchLift,
  view = null,
  onView,
}: {
  onSearchLift?: (lifted: boolean) => void
  view?: View | null
  onView?: (view: View | null) => void
}) {
  const [page, setPage] = useState('home')
  const [hover, setHover] = useState<number | null>(null)
  const [bar, setBar] = useState(false)
  const [travel, setTravel] = useState<'up' | 'down' | null>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [ready, setReady] = useState(false)

  const boxRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])
  const beforeRef = useRef('home')

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  // Where each icon sits inside the column (the drop and the bar are placed from these)
  const measure = useCallback(() => {
    const box = boxRef.current
    if (!box) return
    setGeo({
      tops: nav.map((_, i) => itemRefs.current[i]?.offsetTop ?? 0),
      left: itemRefs.current[0]?.offsetLeft ?? 0,
      height: box.offsetHeight,
    })
  }, [])
  useLayoutEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])
  useEffect(() => {
    const r = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(r)
  }, [])

  useEffect(() => {
    if (!bar) return
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 220)
    return () => window.clearTimeout(t)
  }, [bar])

  const goTo = (from: number, id: string) => {
    const to = nav.findIndex((n) => n.id === id)
    setTravel(to > from ? 'down' : 'up')
    setPage(id)
    later(() => setTravel(null), 600)
  }

  const select = (id: string, silent = false) => {
    const from = nav.findIndex((n) => n.id === page)
    if (id === page) {
      if (id === 'search' && bar) inputRef.current?.focus()
      return
    }
    clearTimers()
    // A page of the shop is open exactly while its icon is the active one
    if (!silent) onView?.(views.includes(id) ? (id as View) : null)
    if (page === 'search') {
      // The bar tucks back into the icon first, then the drop moves on and the headline settles
      setBar(false)
      later(() => {
        goTo(from, id)
        onSearchLift?.(false)
      }, 200)
    } else if (id === 'search') {
      // The drop slides to search, the headline lifts and the bar is already coming out of the
      // icon at the same time (no waiting for the headline to finish)
      beforeRef.current = views.includes(page) ? 'home' : page
      goTo(from, id)
      onSearchLift?.(true)
      later(() => setBar(true), 40)
    } else {
      goTo(from, id)
    }
  }

  // Click anywhere outside the rail while search is open: the bar tucks away and the page you
  // came from becomes active again
  const selectRef = useRef(select)
  selectRef.current = select

  // The pages can also be opened or closed from elsewhere (header Shop button, X, Escape, dock):
  // the active icon follows
  useEffect(() => {
    if (view && page !== view) selectRef.current(view, true)
    else if (!view && views.includes(page)) selectRef.current('home', true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view])
  useEffect(() => {
    if (page !== 'search') return
    const onDown = (e: PointerEvent) => {
      if (boxRef.current?.contains(e.target as Node)) return
      selectRef.current(beforeRef.current)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [page])

  const ai = nav.findIndex((n) => n.id === page)
  // While the bar is open the icons above and below stay swollen, as if search were hovered
  const eh = hover ?? (bar ? SEARCH : null)

  // Drop: follows the active icon (including its hover swell). Top and bottom edges move on their
  // own timing while travelling, the leading edge first and the trailing edge a beat later.
  let drop: CSSProperties | null = null
  if (geo) {
    const a = wave(ai, eh)
    const grow = (SIZE / 2) * (a.scale - 1)
    const lead = '230ms cubic-bezier(0.3,1.15,0.5,1)'
    const trail = '330ms cubic-bezier(0.3,1.15,0.5,1) 60ms'
    const norm = `300ms ${SPRING}`
    drop = {
      left: geo.left + a.shift - grow,
      width: SIZE + 2 * grow,
      top: geo.tops[ai] - grow,
      bottom: geo.height - (geo.tops[ai] + SIZE + grow),
      background: 'var(--drop)',
      // Cream outline so the brown stays visible on the dark photo
      boxShadow: '0 0 0 3px var(--surface), 0 10px 22px -10px rgba(47,29,16,0.75)',
      transform: `scaleX(${travel ? 0.9 : 1})`,
      transition: ready
        ? `top ${travel === 'down' ? trail : travel === 'up' ? lead : norm}, bottom ${
            travel === 'down' ? lead : travel === 'up' ? trail : norm
          }, left ${norm}, width ${norm}, transform 200ms ease`
        : 'none',
    }
  }

  // Search bar: same box as the search icon, then it grows to the right
  let bx: { left: number; top: number; h: number } | null = null
  if (geo) {
    const s = wave(SEARCH, eh)
    const grow = (SIZE / 2) * (s.scale - 1)
    bx = { left: geo.left + s.shift - grow, top: geo.tops[SEARCH] - grow, h: SIZE + 2 * grow }
  }

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none absolute bottom-0 left-0 top-[calc(clamp(104px,16vh,150px)+4px)] z-[60] hidden animate-slide flex-col justify-between xl:flex"
      // Fill "backwards" only: a lingering finished fade makes the page behind the glass search bar
      // un-blurrable (it shows through sharp)
      style={{ animationDelay: '0.5s', animationFillMode: 'backwards' }}
    >
      <div
        ref={boxRef}
        data-rail-box
        className="pointer-events-auto relative mt-[clamp(14px,6vh,96px)] flex w-[104px] flex-col items-center pl-1"
        // Scroll story: the icons slide away to the left, stretching a little like liquid
        style={{
          gap: GAP,
          transform:
            'translateX(calc(var(--rail, 0) * (1 - var(--rsep, 0)) * -170px)) scaleX(calc(var(--railS, 1) + var(--rst, 0)))',
          transformOrigin: '100% 50%',
        }}
        onMouseLeave={() => setHover(null)}
      >
        {/* Layer 1: the cream disc behind every icon */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col items-center pl-1"
          style={{ gap: GAP }}
        >
          {nav.map(({ id }, i) => {
            const w = wave(i, eh)
            const active = i === ai
            return (
              <div key={id} className="h-[44px] w-[44px] shrink-0">
                <div
                  className="h-[44px] w-[44px] rounded-full"
                  style={{
                    transform: `translateX(${w.shift}px) scale(${w.scale})`,
                    background: hover === i ? 'var(--hover)' : 'var(--surface)',
                    opacity: active ? 0 : 1,
                    boxShadow: '0 6px 14px -8px rgba(47,29,16,0.5)',
                    transition: `transform 300ms ${SPRING}, opacity 200ms ease ${
                      active ? 0 : 180
                    }ms, background-color 200ms ease`,
                  }}
                />
              </div>
            )
          })}
        </div>

        {/* Layer 2: glass search bar, grows out of the search icon */}
        {bx && (
          <div
            className="absolute"
            style={{
              left: bx.left,
              top: bx.top,
              height: bx.h,
              width: bar ? 'min(37vw, 520px)' : bx.h,
              pointerEvents: bar ? 'auto' : 'none',
              transition: `left 300ms ${SPRING}, top 300ms ${SPRING}, height 300ms ${SPRING}, width ${
                bar ? '420ms cubic-bezier(0.3,1.1,0.5,1)' : '220ms cubic-bezier(0.55,0,0.25,1)'
              }`,
            }}
            onMouseEnter={() => setHover(SEARCH)}
          >
            <div
              aria-hidden
              className="absolute inset-0 rounded-full bg-[color:var(--surface)] shadow-[0_10px_28px_-10px_rgba(47,29,16,0.45)]"
              style={{ opacity: bar ? 1 : 0, transition: bar ? 'opacity 100ms' : 'opacity 120ms 140ms' }}
            />
            <input
              ref={inputRef}
              type="text"
              aria-label="Search furniture"
              placeholder="Search chairs, sofas, tables…"
              autoComplete="off"
              spellCheck={false}
              tabIndex={bar ? 0 : -1}
              onKeyDown={(e) => e.key === 'Escape' && select('home')}
              className="absolute inset-y-0 bg-transparent text-[15px] font-semibold text-ink outline-none placeholder:text-ink/50"
              style={{
                // Text starts a clear step after the icon's edge, not right against it
                left: bx.h + 18,
                right: 24,
                opacity: bar ? 1 : 0,
                transition: bar ? 'opacity 200ms 140ms' : 'opacity 90ms',
              }}
            />
          </div>
        )}

        {/* Layer 3: the brown drop that carries the active state */}
        {drop && <div aria-hidden className="absolute rounded-full" style={drop} />}

        {/* Layer 4: icons and the hover wave. The outer box keeps its size and catches the hover,
            so the growing icon never flickers */}
        {nav.map(({ id, label, icon: Icon }, i) => {
          const w = wave(i, eh)
          const active = page === id
          return (
            <div
              key={id}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              className="h-[44px] w-[44px] shrink-0"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              <div
                className="relative motion-reduce:transition-none"
                style={{
                  transform: `translateX(${w.shift}px) scale(${w.scale})`,
                  transition: `transform 300ms ${SPRING}`,
                }}
              >
                <button
                  type="button"
                  aria-label={label}
                  aria-pressed={active}
                  onClick={() => select(id)}
                  className={`grid h-[44px] w-[44px] place-items-center rounded-full transition-colors duration-300 ${
                    active ? 'text-[color:var(--ondrop)]' : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <Icon size={18} strokeWidth={active ? 2.3 : 1.9} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* The clip only rounds the bottom-left corner (like before); the top is left open so the three
          icons can rise out of the pill while scrolling */}
      <div className="flex flex-col [clip-path:inset(-9999px_-9999px_0_0_round_0_0_0_60px)]">
        {/* Profile, alerts and settings share one pill, then the sweep into the bottom edge */}
        <div
          data-rail-pill
          className="pointer-events-auto relative z-10 -mb-11 flex w-[104px] flex-col items-center rounded-t-[52px] bg-[var(--cream,#f5eee0)] pb-2 pl-1 pt-3.5"
        >
          <div data-rail-icons className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              aria-label="Profile"
              className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a2693c] to-[#5b3720] text-[#f5eee0] ring-[3px] ring-white transition hover:brightness-110"
            >
              <User size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[color:var(--surface2)] text-ink/60 transition hover:bg-[color:var(--hover)] hover:text-ink"
            >
              <Bell size={18} strokeWidth={1.9} />
            </button>
            <button
              type="button"
              aria-label="Settings"
              className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[color:var(--surface2)] text-ink/60 transition hover:bg-[color:var(--hover)] hover:text-ink"
            >
              <Settings size={18} strokeWidth={1.9} />
            </button>
          </div>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 196 82"
          className="pointer-events-none -mt-px block h-[82px] w-[196px]"
          // Sinks into the ground as the icons lift off into their own pill (no see-through fade)
          style={{ transform: 'translateY(calc((1 - var(--sweep, 1)) * (1 - var(--sep, 0)) * 90px))' }}
        >
          <path d="M0 0H104A92 78 0 0 0 196 78V82H0Z" style={{ fill: `var(--cream, ${CREAM})` }} />
        </svg>
      </div>
    </nav>
  )
}
