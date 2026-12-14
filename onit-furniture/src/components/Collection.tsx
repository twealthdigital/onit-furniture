import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, Check, ShoppingBag } from 'lucide-react'
import { flyToCart } from '../flyToCart'
import { pieces, type Piece } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

// The price rolls from the old figure to the new one when another piece is picked
function useCountUp(value: number, ms = 900) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = from.current
    if (start === value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value
      setShown(value)
      return
    }
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      const k = 1 - Math.pow(1 - t, 4)
      const v = t < 1 ? Math.round(start + (value - start) * k) : value
      from.current = v
      setShown(v)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return shown
}

function Card({
  piece,
  index,
  selected,
  onSelect,
}: {
  piece: Piece
  index: number
  selected: boolean
  onSelect: () => void
}) {
  return (
    <div className="story-item min-w-[138px] flex-1 xl:min-w-0" style={{ transitionDelay: `${0.12 + index * 0.09}s` }}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Show ${piece.title}`}
        data-fx="subtle"
        onClick={onSelect}
        className={`group flex h-full w-full flex-col overflow-hidden rounded-[24px] p-[clamp(0.65rem,0.9cqw,1.1rem)] text-left text-ink transition-transform duration-500 hover:-translate-y-2 ${
          selected ? 'bg-gradient-to-b from-[#f5eee0] to-[#dccdb0]' : 'bg-gradient-to-b from-white to-[#e4dccd]'
        }`}
      >
        <span className="flex items-start justify-between">
          <span className="text-[clamp(0.9rem,1.1cqw,1.3rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            {piece.title}
          </span>
          <span className="ml-2 shrink-0 text-[11px] font-semibold text-ink/45">0{index + 1}</span>
        </span>
        <span className="mt-1.5 text-[clamp(0.66rem,0.76cqw,0.85rem)] font-medium leading-snug text-ink/60">
          {piece.blurb}
        </span>
        <span className="my-2 block min-h-0 flex-1">
          <img
            src={piece.image}
            alt=""
            draggable={false}
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </span>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center self-center rounded-full text-[#f5eee0] transition-transform duration-300 group-hover:rotate-45 ${
            selected ? 'bg-[#621c10]' : 'bg-[#2f1d10]'
          }`}
        >
          <ArrowUpRight size={16} strokeWidth={2.3} />
        </span>
      </button>
    </div>
  )
}

type Status = 'idle' | 'loading' | 'flying' | 'added'
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

// Section two: "new collection". Pick a card to put that piece up large.
export default function Collection({ onAdd }: { onAdd: (piece: Piece) => void }) {
  const [current, setCurrent] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const big = useRef<HTMLImageElement>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const piece = pieces[current]
  const price = useCountUp(piece.price)

  // The big picture leans after the mouse and settles back when it leaves. The style is set
  // directly, so moving the mouse does not re-render the section.
  const tilt = useRef<HTMLDivElement>(null)
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    const el = tilt.current
    if (!el || e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transitionDuration = '0.2s'
    el.style.transform = `perspective(900px) rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 20).toFixed(2)}deg) translate3d(${(x * 18).toFixed(1)}px, ${(y * 12).toFixed(1)}px, 0) scale(1.03)`
  }
  const rest = () => {
    const el = tilt.current
    if (!el) return
    el.style.transitionDuration = '0.7s'
    el.style.transform = ''
  }

  // Button rolls into a spinning circle, the picture flies to the cart, then it is counted
  const add = async () => {
    if (status !== 'idle' || !big.current) return
    const chosen = piece
    setStatus('loading')
    await wait(900)
    if (!alive.current || !big.current) return
    setStatus('flying')
    await flyToCart(big.current)
    onAdd(chosen)
    setStatus('added')
    await wait(1100)
    if (alive.current) setStatus('idle')
  }

  const busy = status === 'loading' || status === 'flying'

  return (
    <section
      id="collection"
      aria-label="New collection"
      className="story-collection absolute inset-0 z-[25] flex flex-col px-5 pb-4 pt-[216px] text-[#f5eee0] sm:px-8 sm:pt-[170px] xl:grid xl:grid-cols-2 xl:grid-rows-[auto_auto_minmax(0,1fr)] xl:gap-x-6 xl:pb-6 xl:pl-[112px] xl:pr-8 xl:pt-[92px]"
    >
      <div className="story-item xl:col-start-2 xl:row-start-1">
        <h2 className="text-[clamp(2.4rem,min(6.4cqw,12vh),7rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
          new collection
        </h2>
      </div>

      {/* The chosen piece, as large as the screen allows */}
      <div
        onPointerMove={lean}
        onPointerLeave={rest}
        className="story-item relative min-h-0 flex-1 xl:col-start-1 xl:row-span-3 xl:row-start-1"
        style={{
          transitionDelay: '0.06s',
          background: 'radial-gradient(closest-side, rgba(255,214,160,0.22), rgba(255,214,160,0) 100%)',
        }}
      >
        <div ref={tilt} className="absolute inset-0 transition-transform ease-out will-change-transform">
          <img
            key={piece.id}
            ref={big}
            src={piece.image}
            alt={piece.title}
            draggable={false}
            className="absolute inset-0 h-full w-full animate-pop object-contain"
          />
        </div>
      </div>

      <div className="story-item flex items-end justify-between gap-3 xl:col-start-2 xl:row-start-2 xl:pt-3" style={{ transitionDelay: '0.1s' }}>
        <div className="min-w-0">
          <h3 className="text-[clamp(1.05rem,1.6cqw,1.7rem)] font-bold tracking-[-0.02em]">{piece.title}</h3>
          <p className="mt-0.5 text-[clamp(0.7rem,0.85cqw,0.9rem)] font-medium text-[#f5eee0]/55">{piece.specs}</p>
          <p className="mt-1 text-[clamp(1.15rem,1.7cqw,1.7rem)] font-extrabold tabular-nums tracking-[-0.02em]">
            {naira(price)}
          </p>
        </div>
        {/* Fixed-size slot so nothing shifts when the button becomes a circle */}
        <div className="flex h-12 w-[152px] shrink-0 justify-end">
          <button
            type="button"
            onClick={add}
            aria-busy={busy}
            aria-label={busy ? 'Adding to bag' : status === 'added' ? 'Added to bag' : 'Add to bag'}
            className={`relative flex h-12 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full text-[14px] font-bold transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              busy ? 'w-12 bg-[#2f1d10] text-[#f5eee0]' : 'w-[152px] bg-[#f5eee0] text-ink hover:bg-white'
            }`}
          >
            {busy ? (
              <>
                <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 h-full w-full animate-spin [animation-duration:0.85s]">
                  <circle cx="24" cy="24" r="21.5" fill="none" stroke="#f5eee0" strokeOpacity="0.22" strokeWidth="2.5" />
                  <circle cx="24" cy="24" r="21.5" fill="none" stroke="#f5eee0" strokeWidth="3" strokeLinecap="round" strokeDasharray="45 91" />
                </svg>
                <ShoppingBag size={17} />
              </>
            ) : (
              <>
                {status === 'added' && <Check size={16} strokeWidth={2.6} />}
                {status === 'added' ? 'Added' : 'Add to bag'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* The four cards */}
      <div className="mt-3 flex h-[30%] shrink-0 items-stretch gap-3 overflow-x-auto pt-2 [scrollbar-width:none] xl:col-start-2 xl:row-start-3 xl:mt-2 xl:h-auto xl:min-h-0 xl:gap-[0.8cqw] xl:overflow-visible">
        {pieces.map((p, i) => (
          <Card key={p.id} piece={p} index={i} selected={i === current} onSelect={() => setCurrent(i)} />
        ))}
      </div>
    </section>
  )
}
