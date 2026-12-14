import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react'

export type FlowItem = {
  id: string
  label: string
  crumb: string
  sub: string
  image: string
  cover?: boolean
  bg: string
  dark?: boolean
}
export type Insets = { top: number; right: number; bottom: number; left: number }

// Card sizes in units of the centre card's height (H), measured from the reference:
// width, height, sideways shift, lift and turn (degrees) for the centre card, its neighbours and the outer cards
const G = [
  { w: 0.572, h: 1, x: 0, y: 0, r: 0 },
  { w: 0.43, h: 0.93, x: 0.53, y: -0.17, r: 24 },
  { w: 0.38, h: 0.82, x: 0.968, y: -0.19, r: 34 },
]
const EASE = 'cubic-bezier(0.22,1,0.36,1)'

// A page of the shop that follows the "bestsellers" reference: a small heading, categories as a
// breadcrumb, a row of tilted cards that keeps switching (centre card in front), and two round
// arrows. Clicking a card hands it to onPick.
export default function FlowPage({
  open,
  title,
  items,
  pickIcon,
  paused = false,
  sheet,
  onPick,
  children,
}: {
  open: boolean
  title: string
  items: FlowItem[]
  pickIcon: 'bag' | 'arrow'
  paused?: boolean
  // When given, the page is a scroll section: it grows out of a card (see sheetStyle) instead of fading in
  sheet?: CSSProperties
  onPick: (item: FlowItem, from: Insets, index: number) => void
  children?: ReactNode
}) {
  const n = items.length
  const [a, setA] = useState(Math.floor(n / 2))
  const [hold, setHold] = useState(false)
  const root = useRef<HTMLElement>(null)
  const go = (d: number) => setA((v) => (((v + d) % n) + n) % n)

  // They keep switching on their own while the page is open and nobody is pointing at them
  useEffect(() => {
    if (!open || paused || hold || n < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => go(1), 3800)
    return () => window.clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, paused, hold, n])

  useEffect(() => {
    if (!open || paused) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, paused, n])

  const crumbs = Array.from(new Set(items.map((i) => i.crumb)))
  const activeCrumb = items[a]?.crumb

  const pick = (item: FlowItem, i: number, el: HTMLElement) => {
    const o = root.current?.getBoundingClientRect()
    if (!o) return
    const r = el.getBoundingClientRect()
    setA(i)
    onPick(item, { top: r.top - o.top, left: r.left - o.left, right: o.right - r.right, bottom: o.bottom - r.bottom }, i)
  }

  return (
    <section
      ref={root}
      data-page
      aria-label={title}
      aria-hidden={!open}
      style={sheet}
      className={`absolute inset-0 z-[28] flex flex-col overflow-hidden bg-[#f2f2f2] px-5 pb-5 pt-[216px] text-[#222] sm:px-8 sm:pt-[170px] xl:pl-[112px] xl:pr-8 xl:pt-[100px] ${
        sheet
          ? ''
          : `transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-6 opacity-0'
            }`
      }`}
    >
      <div className="sec-item">
        <h2 className="text-[clamp(13px,1.15cqw,18px)] font-normal uppercase tracking-[0.03em] text-[#2a2a2a]">{title}</h2>
        <p className="mt-2 flex flex-wrap gap-y-1 text-[clamp(10px,0.75cqw,12px)] text-[#b9b9b9]">
          {crumbs.map((c, k) => (
            <span key={c}>
              <button
                type="button"
                data-fx="none"
                onClick={() => setA(Math.max(0, items.findIndex((i) => i.crumb === c)))}
                className={`transition-colors hover:text-[#222] ${c === activeCrumb ? 'font-semibold text-[#222]' : ''}`}
              >
                {c}
              </button>
              {k < crumbs.length - 1 && <span className="px-1.5">/</span>}
            </span>
          ))}
        </p>
      </div>

      {/* The cards: --h is the height of the centre card */}
      <div
        className="sec-item relative min-h-0 flex-1 [container-type:size]"
        style={{ ['--d' as string]: 0.08 }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
        onPointerLeave={() => setHold(false)}
      >
        <div className="absolute inset-0" style={{ ['--h' as string]: 'min(68cqh, 36cqw)', perspective: 'calc(var(--h) * 3.6)' }}>
          {items.map((it, i) => {
            let d = (((i - a) % n) + n) % n
            if (d > n / 2) d -= n
            const k = Math.min(2, Math.abs(d))
            const g = G[k]
            const s = Math.sign(d)
            const shown = Math.abs(d) <= 2
            const front = d === 0
            return (
              <button
                key={it.id}
                type="button"
                data-fx="none"
                tabIndex={shown ? 0 : -1}
                aria-label={it.label}
                onClick={(e) => pick(it, i, e.currentTarget)}
                className="absolute left-1/2 top-1/2 overflow-hidden text-left will-change-transform"
                style={{
                  width: `calc(var(--h) * ${g.w})`,
                  height: `calc(var(--h) * ${g.h})`,
                  borderRadius: 'clamp(14px, calc(var(--h) * 0.085), 28px)',
                  background: it.bg,
                  zIndex: 3 - k,
                  opacity: shown ? 1 : 0,
                  pointerEvents: shown ? 'auto' : 'none',
                  fontSize: 'clamp(8px, calc(var(--h) * 0.034), 14px)',
                  transform: `translate(-50%, -50%) translate(calc(var(--h) * ${s * g.x}), calc(var(--h) * ${g.y + 0.067})) rotateY(${s * g.r}deg)`,
                  transition: `transform 0.85s ${EASE}, width 0.85s ${EASE}, height 0.85s ${EASE}, opacity 0.5s ease`,
                }}
              >
                {it.cover ? (
                  <img src={it.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <>
                    <span
                      aria-hidden
                      className="absolute bottom-[12%] left-1/2 h-[6%] w-[70%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-[6px]"
                    />
                    <img
                      src={it.image}
                      alt=""
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-contain object-bottom px-[7%] pb-[15%] pt-[9%]"
                    />
                  </>
                )}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/45 to-transparent" />

                {front ? (
                  <span className="absolute inset-x-[7%] bottom-[5%] flex items-end justify-between gap-2 text-white">
                    <span className="min-w-0">
                      <span className="block text-[0.72em] font-medium uppercase leading-tight tracking-[0.04em]">{it.label}</span>
                      <span className="mt-[0.35em] block text-[1em] font-bold leading-none">{it.sub}</span>
                    </span>
                    <span className="grid h-[2.6em] w-[2.6em] shrink-0 place-items-center rounded-[0.8em] bg-[#1b1b1b] text-white">
                      {pickIcon === 'bag' ? <ShoppingBag size={14} strokeWidth={2.2} /> : <ArrowUpRight size={14} strokeWidth={2.2} />}
                    </span>
                  </span>
                ) : (
                  <span
                    className="absolute bottom-[7%] left-[9%] block origin-bottom-left text-[0.6em] font-medium uppercase leading-tight tracking-[0.04em] text-white"
                    style={{ transform: `rotate(${s < 0 ? -9 : 9}deg)`, maxWidth: '88%' }}
                  >
                    {it.label}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="sec-item flex justify-center gap-2 pt-2" style={{ ['--d' as string]: 0.16 }}>
        <button
          type="button"
          aria-label="Previous"
          onClick={() => go(-1)}
          className="grid h-9 w-9 place-items-center rounded-full bg-[#d9dbe4] text-white transition hover:bg-[#c3c6d3]"
        >
          <ArrowLeft size={15} strokeWidth={2.4} />
        </button>
        <button
          type="button"
          aria-label="Next"
          onClick={() => go(1)}
          className="grid h-9 w-9 place-items-center rounded-full bg-[#1b1b1b] text-white transition hover:bg-black"
        >
          <ArrowRight size={15} strokeWidth={2.4} />
        </button>
      </div>

      {children}
    </section>
  )
}
