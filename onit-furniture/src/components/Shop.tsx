import { useEffect, useRef, useState } from 'react'
import { Check, ShoppingBag, X } from 'lucide-react'
import { flyToCart } from '../flyToCart'
import { hero, pieces, type Piece } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

type Item = {
  id: string
  title: string
  blurb: string
  price: number
  image: string
  cover?: boolean
  add: () => void
}
type Status = 'idle' | 'loading' | 'flying' | 'added'

function ShopCard({ item, index, open }: { item: Item; index: number; open: boolean }) {
  const [status, setStatus] = useState<Status>('idle')
  const img = useRef<HTMLImageElement>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // Same moves as the new collection: the button rolls into a spinner, the picture flies to the
  // cart, then it is counted
  const add = async () => {
    if (status !== 'idle' || !img.current) return
    setStatus('loading')
    await wait(700)
    if (!alive.current || !img.current) return
    setStatus('flying')
    await flyToCart(img.current)
    item.add()
    setStatus('added')
    await wait(1100)
    if (alive.current) setStatus('idle')
  }
  const busy = status === 'loading' || status === 'flying'

  return (
    <article
      className={`group flex min-w-0 flex-col rounded-[28px] bg-white/[0.07] p-3 ring-1 ring-white/10 transition-[opacity,translate] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? 'translate-y-0 opacity-100 duration-700' : 'translate-y-8 opacity-0 duration-300'
      }`}
      style={{ transitionDelay: open ? `${0.12 + index * 0.07}s` : '0s' }}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[20px]"
        style={{ background: 'radial-gradient(closest-side, rgba(255,214,160,0.2), rgba(255,214,160,0) 100%)' }}
      >
        <img
          ref={img}
          src={item.image}
          alt={item.title}
          draggable={false}
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            item.cover ? 'object-cover' : 'object-contain p-2'
          }`}
        />
      </div>
      <h3 className="mt-3 text-[clamp(0.9rem,1.1cqw,1.1rem)] font-bold leading-tight tracking-[-0.01em]">{item.title}</h3>
      <p className="mt-0.5 text-[12px] font-medium text-[#f5eee0]/55">{item.blurb}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[clamp(1rem,1.25cqw,1.3rem)] font-extrabold tracking-[-0.02em]">{naira(item.price)}</span>
        <div className="flex h-10 w-[112px] shrink-0 justify-end">
          <button
            type="button"
            onClick={add}
            aria-busy={busy}
            aria-label={busy ? 'Adding to bag' : status === 'added' ? 'Added to bag' : `Add ${item.title} to bag`}
            className={`relative flex h-10 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full text-[13px] font-bold transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              busy ? 'w-10 bg-[#2f1d10] text-[#f5eee0] ring-1 ring-[#f5eee0]/20' : 'w-[112px] bg-[#f5eee0] text-ink hover:bg-white'
            }`}
          >
            {busy ? (
              <>
                <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 h-full w-full animate-spin [animation-duration:0.85s]">
                  <circle cx="24" cy="24" r="21.5" fill="none" stroke="#f5eee0" strokeOpacity="0.22" strokeWidth="2.5" />
                  <circle cx="24" cy="24" r="21.5" fill="none" stroke="#f5eee0" strokeWidth="3" strokeLinecap="round" strokeDasharray="45 91" />
                </svg>
                <ShoppingBag size={15} />
              </>
            ) : (
              <>
                {status === 'added' && <Check size={14} strokeWidth={2.6} />}
                {status === 'added' ? 'Added' : 'Add to bag'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

// The shop: every piece in one place. Opens over the page inside the rounded frame (below the
// header, beside the side rail) and closes with the X, Escape or the Home icon.
export default function Shop({
  open,
  onClose,
  onAddPiece,
  onAddHero,
}: {
  open: boolean
  onClose: () => void
  onAddPiece: (p: Piece) => void
  onAddHero: () => void
}) {
  // The page behind does not scroll while the shop is open
  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('shop-open')
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('shop-open')
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const items: Item[] = [
    { ...hero, cover: true, add: onAddHero },
    ...pieces.map((p) => ({
      id: p.id,
      title: p.title,
      blurb: p.blurb,
      price: p.price,
      image: p.image,
      add: () => onAddPiece(p),
    })),
  ]

  return (
    <section
      id="shop-section"
      aria-label="Shop"
      aria-hidden={!open}
      className={`absolute inset-0 z-[28] overflow-y-auto overscroll-contain bg-[#120b07] px-5 pb-6 pt-[216px] text-[#f5eee0] transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [scrollbar-width:none] sm:px-8 sm:pt-[170px] xl:pl-[112px] xl:pr-8 xl:pt-[92px] [&::-webkit-scrollbar]:hidden ${
        open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-6 opacity-0'
      }`}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[clamp(2.4rem,min(6.4cqw,12vh),7rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
            shop
          </h2>
          <p className="mt-2 text-[clamp(0.75rem,0.9cqw,0.95rem)] font-medium text-[#f5eee0]/55">
            {items.length} pieces · handcrafted furniture at fair prices
          </p>
        </div>
        <button
          type="button"
          aria-label="Close shop"
          onClick={onClose}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f5eee0] text-ink transition hover:scale-105 hover:bg-white"
        >
          <X size={20} strokeWidth={2.4} />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 pb-2 sm:grid-cols-3 xl:grid-cols-5 xl:gap-[0.9cqw]">
        {items.map((item, i) => (
          <ShopCard key={item.id} item={item} index={i} open={open} />
        ))}
      </div>
    </section>
  )
}
