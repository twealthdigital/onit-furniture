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
  MessageSquare,
  Search,
  Settings,
  User,
  type LucideIcon,
} from 'lucide-react'

const CREAM = '#f5eee0'
const BROWN = '#2f1d10'
const SIZE = 44
const GAP = 'clamp(14px,3.2vh,26px)'
const SPRING = 'cubic-bezier(0.34,1.45,0.64,1)'
const SEARCH = 1

const nav: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'browse', label: 'Browse', icon: LayoutGrid },
  { id: 'chat', label: 'Messages', icon: MessageSquare },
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
export default function SideRail({ onSearchLift }: { onSearchLift?: (lifted: boolean) => void }) {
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
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 450)
    return () => window.clearTimeout(t)
  }, [bar])

  const goTo = (from: number, id: string) => {
    const to = nav.findIndex((n) => n.id === id)
    setTravel(to > from ? 'down' : 'up')
    setPage(id)
    later(() => setTravel(null), 900)
  }

  const select = (id: string) => {
    const from = nav.findIndex((n) => n.id === page)
    if (id === page) {
      if (id === 'search' && bar) inputRef.current?.focus()
      return
    }
    clearTimers()
    if (page === 'search') {
      // The bar tucks back into the icon first, then the drop moves on and the headline settles
      setBar(false)
      later(() => {
        goTo(from, id)
        onSearchLift?.(false)
      }, 380)
    } else if (id === 'search') {
      // The drop slides to search while the headline lifts, then the bar grows out of the icon
      goTo(from, id)
      onSearchLift?.(true)
      later(() => setBar(true), 560)
    } else {
      goTo(from, id)
    }
  }

  const ai = nav.findIndex((n) => n.id === page)
  // While the bar is open the icons above and below stay swollen, as if search were hovered
  const eh = hover ?? (bar ? SEARCH : null)

  // Drop: follows the active icon (including its hover swell). Top and bottom edges move on their
  // own timing while travelling, the leading edge first and the trailing edge a beat later.
  let drop: CSSProperties | null = null
  if (geo) {
    const a = wave(ai, eh)
    const grow = (SIZE / 2) * (a.scale - 1)
    const lead = '380ms cubic-bezier(0.3,1.25,0.5,1)'
    const trail = '580ms cubic-bezier(0.3,1.25,0.5,1) 120ms'
    const norm = `450ms ${SPRING}`
    drop = {
      left: geo.left + a.shift - grow,
      width: SIZE + 2 * grow,
      top: geo.tops[ai] - grow,
      bottom: geo.height - (geo.tops[ai] + SIZE + grow),
      background: BROWN,
      boxShadow: '0 10px 22px -10px rgba(47,29,16,0.75)',
      transform: `scaleX(${travel ? 0.84 : 1})`,
      transition: ready
        ? `top ${travel === 'down' ? trail : travel === 'up' ? lead : norm}, bottom ${
            travel === 'down' ? lead : travel === 'up' ? trail : norm
          }, left ${norm}, width ${norm}, transform 320ms ease`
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
      style={{ animationDelay: '0.5s' }}
    >
      <div
        ref={boxRef}
        className="pointer-events-auto relative mt-[clamp(28px,10vh,96px)] flex w-[104px] flex-col items-center pl-1"
        style={{ gap: GAP }}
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
                    background: hover === i ? '#fff' : CREAM,
                    opacity: active ? 0 : 1,
                    boxShadow: '0 6px 14px -8px rgba(47,29,16,0.5)',
                    transition: `transform 450ms ${SPRING}, opacity 200ms ease ${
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
              transition: `left 450ms ${SPRING}, top 450ms ${SPRING}, height 450ms ${SPRING}, width ${
                bar ? `800ms cubic-bezier(0.34,1.2,0.64,1)` : '420ms cubic-bezier(0.55,0,0.25,1)'
              }`,
            }}
            onMouseEnter={() => setHover(SEARCH)}
          >
            <div
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#fff7ea]/30 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.75),0_16px_34px_-16px_rgba(20,10,4,0.65)] ring-1 ring-white/55 backdrop-blur-[14px] backdrop-brightness-105 backdrop-saturate-[1.3]"
              style={{ opacity: bar ? 1 : 0, transition: bar ? 'opacity 120ms' : 'opacity 160ms 300ms' }}
            />
            {/* The brown of the icon melts into the glass so the two read as one piece */}
            <div
              aria-hidden
              className="absolute inset-y-0 rounded-full"
              style={{
                left: bx.h / 2,
                width: 130,
                background: 'linear-gradient(90deg, rgba(47,29,16,0.62), rgba(47,29,16,0))',
                opacity: bar ? 1 : 0,
                transition: bar ? 'opacity 120ms' : 'opacity 160ms 300ms',
              }}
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
              className="absolute inset-y-0 bg-transparent text-[15px] font-semibold text-white outline-none [text-shadow:0_1px_8px_rgba(30,16,6,0.55)] placeholder:text-white/70"
              style={{
                left: bx.h + 4,
                right: 24,
                opacity: bar ? 1 : 0,
                transition: bar ? 'opacity 300ms 380ms' : 'opacity 110ms',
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
                  transition: `transform 450ms ${SPRING}`,
                }}
              >
                <button
                  type="button"
                  aria-label={label}
                  aria-pressed={active}
                  onClick={() => select(id)}
                  className={`grid h-[44px] w-[44px] place-items-center rounded-full transition-colors duration-300 ${
                    active ? 'text-[#f5eee0]' : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <Icon size={18} strokeWidth={active ? 2.3 : 1.9} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col overflow-hidden rounded-bl-[60px]">
        {/* Profile, alerts and settings share one pill, then the sweep into the bottom edge */}
        <div className="pointer-events-auto relative -mb-11 flex w-[104px] flex-col items-center gap-2.5 rounded-t-[52px] bg-[#f5eee0] pb-2 pl-1 pt-3.5">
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
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[#ebe0cb] text-ink/60 transition hover:bg-[#e4d7bd] hover:text-ink"
          >
            <Bell size={18} strokeWidth={1.9} />
          </button>
          <button
            type="button"
            aria-label="Settings"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[#ebe0cb] text-ink/60 transition hover:bg-[#e4d7bd] hover:text-ink"
          >
            <Settings size={18} strokeWidth={1.9} />
          </button>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 196 82"
          className="pointer-events-none -mt-px block h-[82px] w-[196px]"
        >
          <path d="M0 0H104A92 78 0 0 0 196 78V82H0Z" fill={CREAM} />
        </svg>
      </div>
    </nav>
  )
}
