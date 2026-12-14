import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import AddToBag from './AddToBag'
import { catalog, categories, type Product } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

function ShopCard({ item, index, open, onAdd }: { item: Product; index: number; open: boolean; onAdd: (p: Product) => void }) {
  const img = useRef<HTMLImageElement>(null)
  return (
    <article
      className={`group flex min-w-0 flex-col rounded-[28px] bg-white/[0.07] p-3 ring-1 ring-white/10 transition-[opacity,translate] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? 'translate-y-0 opacity-100 duration-700' : 'translate-y-8 opacity-0 duration-300'
      }`}
      style={{ transitionDelay: open ? `${0.12 + index * 0.07}s` : '0s' }}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[20px]"
        style={{ background: 'radial-gradient(closest-side, rgba(255,214,160,0.3), rgba(255,214,160,0) 100%)' }}
      >
        <img
          ref={img}
          src={item.image}
          alt={item.title}
          draggable={false}
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            item.id === 'aria' ? 'object-cover' : 'object-contain p-2'
          }`}
        />
      </div>
      <h3 className="mt-3 text-[clamp(0.9rem,1.1cqw,1.1rem)] font-bold leading-tight tracking-[-0.01em]">{item.title}</h3>
      <p className="mt-0.5 text-[12px] font-medium text-[#f5eee0]/55">{item.blurb}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[clamp(1rem,1.25cqw,1.3rem)] font-extrabold tracking-[-0.02em]">{naira(item.price)}</span>
        <AddToBag imgRef={img} label={`Add ${item.title} to bag`} onAdd={() => onAdd(item)} />
      </div>
    </article>
  )
}

// The shop: every piece in one place, filtered by category. Opens over the page inside the frame
// (below the header, beside the side rail) and closes with the X, Escape or the Home icon.
export default function Shop({
  open,
  category,
  onCategory,
  onClose,
  onAdd,
}: {
  open: boolean
  category: string | null
  onCategory: (c: string | null) => void
  onClose: () => void
  onAdd: (p: Product) => void
}) {
  // The page behind does not scroll while the shop is open
  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('shop-open')
    return () => document.documentElement.classList.remove('shop-open')
  }, [open])

  const items = category ? catalog.filter((p) => p.category === category) : catalog

  return (
    <section
      id="shop-section"
      data-page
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
          <p className="mt-2 flex flex-wrap gap-y-1 text-[clamp(11px,0.85cqw,14px)] font-medium text-[#f5eee0]/40">
            {[null, ...categories].map((c, k) => (
              <span key={c ?? 'all'}>
                <button
                  type="button"
                  data-fx="none"
                  onClick={() => onCategory(c)}
                  className={`transition-colors hover:text-[#f5eee0] ${c === category ? 'font-bold text-[#f5eee0]' : ''}`}
                >
                  {c ?? 'All'}
                </button>
                {k < categories.length && <span className="px-1.5">/</span>}
              </span>
            ))}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close shop"
          onClick={onClose}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f5eee0] text-[#2f1d10] transition hover:scale-105 hover:bg-white"
        >
          <X size={20} strokeWidth={2.4} />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 pb-2 sm:grid-cols-3 xl:grid-cols-5 xl:gap-[0.9cqw]">
        {items.map((item, i) => (
          <ShopCard key={item.id} item={item} index={i} open={open} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
