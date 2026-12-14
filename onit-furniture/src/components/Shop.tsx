import { useRef, type CSSProperties } from 'react'
import AddToBag from './AddToBag'
import { catalog, categories, type Product } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

function ShopCard({ item, index, onAdd }: { item: Product; index: number; onAdd: (p: Product) => void }) {
  const img = useRef<HTMLImageElement>(null)
  return (
    <article
      className="sec-item group flex min-w-0 flex-col rounded-[28px] bg-white p-3 text-[#2f1d10] shadow-[0_10px_30px_-18px_rgba(47,29,16,0.45)] ring-1 ring-[#2f1d10]/10"
      style={{ ['--d' as string]: 0.06 + Math.min(index, 8) * 0.04 }}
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
      <p className="mt-0.5 text-[12px] font-medium text-[#2f1d10]/55">{item.blurb}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[clamp(1rem,1.25cqw,1.3rem)] font-extrabold tracking-[-0.02em]">{naira(item.price)}</span>
        <AddToBag imgRef={img} tone="dark" compact label={`Add ${item.title} to bag`} onAdd={() => onAdd(item)} />
      </div>
    </article>
  )
}

// The shop: every piece in one place, filtered by category. It is the last scroll section:
// `sheet` grows it out of a card over the categories, and once it is fully in (`live`) its own list scrolls.
export default function Shop({
  open,
  live,
  sheet,
  category,
  onCategory,
  onAdd,
}: {
  open: boolean
  live: boolean
  sheet: CSSProperties
  category: string | null
  onCategory: (c: string | null) => void
  onAdd: (p: Product) => void
}) {
  const items = category ? catalog.filter((p) => p.category === category) : catalog

  return (
    <section
      id="shop-section"
      data-page
      aria-label="Shop"
      aria-hidden={!open}
      style={{ ...sheet, ['--ink' as string]: '245 238 224' }}
      className={`absolute inset-0 z-[29] px-5 pb-6 pt-[216px] text-[#f5eee0] [scrollbar-width:none] sm:px-8 sm:pt-[170px] xl:pl-[112px] xl:pr-8 xl:pt-[92px] [&::-webkit-scrollbar]:hidden ${
        live ? 'overflow-y-auto' : 'overflow-hidden'
      }`}
    >
      <div className="sec-item">
        <h2 className="text-[clamp(2.4rem,min(6.4cqw,12vh),7rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
          shop
        </h2>
        <p className="mt-2 flex flex-wrap gap-y-1 text-[clamp(11px,0.85cqw,14px)] font-medium text-[#f5eee0]/45">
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

      <div className="mt-6 grid grid-cols-2 gap-3 pb-2 sm:grid-cols-3 xl:grid-cols-5 xl:gap-[0.9cqw]">
        {items.map((item, i) => (
          <ShopCard key={item.id} item={item} index={i} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
