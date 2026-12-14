import { useRef, useState, type CSSProperties } from 'react'
import { Check, Clock, ShieldCheck, TreePine, Truck } from 'lucide-react'
import AddToBag from './AddToBag'
import { catalog, categories, type Product } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

// Big bento containers (like the reference): the first piece is the large one, the next two sit under
// the title container, the rest come in pairs
function span(i: number, total: number) {
  if (i === 0) return 'xl:col-[span_14] xl:row-span-2'
  if (i <= 2) return 'xl:col-[span_5]'
  return total - 1 === i && (total - 3) % 2 === 1 ? 'xl:col-[span_24]' : 'xl:col-[span_12]'
}

// The hero's liquid-glass container, laid across the big armchair photo: clear tinted body, a soft
// sheen and a thin bright edge. Different content here: tag, story, fabric swatches and the perks.
const SWATCHES = [
  { name: 'Sand', color: '#d9c3a0' },
  { name: 'Olive', color: '#6d7440' },
  { name: 'Charcoal', color: '#3a3a3c' },
  { name: 'Terracotta', color: '#b4623f' },
]
function GlassPanel() {
  const [pick, setPick] = useState(0)
  return (
    <aside
      aria-label="Walnut Armchair details"
      className="absolute bottom-[4%] right-[3%] z-10 hidden w-[min(47%,26em)] text-[#2f1d10] xl:block"
      style={{ fontSize: 'clamp(12px, 0.95cqw, 16px)' }}
    >
      <div
        aria-hidden
        className="absolute inset-0 rounded-[2.6em] bg-[#fff7ea]/30 backdrop-blur-[14px] backdrop-brightness-105 backdrop-saturate-[1.3]"
      />
      <div
        aria-hidden
        className="absolute inset-0 rounded-[2.6em] ring-1 ring-white/60"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.38), rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.16))',
          boxShadow: 'inset 0 1.5px 1px rgba(255,255,255,0.9), inset 0 -8px 14px rgba(255,255,255,0.18), 0 16px 34px -16px rgba(30,15,5,0.6)',
        }}
      />
      <div className="relative p-[1.6em]">
        <span className="inline-flex items-center gap-[0.5em] rounded-full bg-[#2f1d10] px-[0.9em] py-[0.35em] text-[0.72em] font-extrabold uppercase tracking-[0.12em] text-[#f5eee0]">
          <span className="h-[0.5em] w-[0.5em] rounded-full bg-[#e9b872]" />
          Bestseller
        </span>
        <p className="mt-[0.7em] text-[1.35em] font-extrabold leading-[1.1] tracking-[-0.03em]">Made to be sat in for decades</p>
        <p className="mt-[0.5em] text-[0.82em] font-bold leading-[1.45] text-[#2f1d10]/75">
          A curved walnut frame wraps deep, channel-stitched cushions, lifted on slim legs with brass tips.
        </p>

        <div className="mt-[1em] flex items-center gap-[0.6em]">
          <span className="text-[0.75em] font-extrabold uppercase tracking-[0.1em] text-[#2f1d10]/70">Fabric</span>
          {SWATCHES.map((c, i) => (
            <button
              key={c.name}
              type="button"
              data-fx="none"
              aria-label={c.name}
              aria-pressed={pick === i}
              onClick={() => setPick(i)}
              className={`grid h-[1.9em] w-[1.9em] place-items-center rounded-full ring-2 transition ${
                pick === i ? 'scale-110 ring-[#2f1d10]' : 'ring-white/70 hover:scale-105'
              }`}
              style={{ background: c.color }}
            >
              {pick === i && <Check className="h-[1em] w-[1em] text-white" strokeWidth={3} />}
            </button>
          ))}
          <span className="text-[0.78em] font-extrabold">{SWATCHES[pick].name}</span>
        </div>

        <ul className="mt-[1em] flex flex-wrap gap-x-[1.2em] gap-y-[0.4em] text-[0.74em] font-extrabold text-[#2f1d10]/85">
          <li className="flex items-center gap-[0.4em]"><TreePine className="h-[1.2em] w-[1.2em]" />Solid walnut</li>
          <li className="flex items-center gap-[0.4em]"><Truck className="h-[1.2em] w-[1.2em]" />Free delivery</li>
          <li className="flex items-center gap-[0.4em]"><Clock className="h-[1.2em] w-[1.2em]" />Ships in 3–5 days</li>
          <li className="flex items-center gap-[0.4em]"><ShieldCheck className="h-[1.2em] w-[1.2em]" />5-year frame warranty</li>
        </ul>
      </div>
    </aside>
  )
}

function ShopCard({
  item,
  index,
  total,
  onAdd,
}: {
  item: Product
  index: number
  total: number
  onAdd: (p: Product) => void
}) {
  const img = useRef<HTMLImageElement>(null)
  const big = index === 0
  return (
    <article
      className={`sec-item group relative flex min-h-[300px] min-w-0 flex-col overflow-hidden rounded-[34px] bg-white p-3 text-[#2f1d10] shadow-[0_14px_40px_-22px_rgba(0,0,0,0.7)] max-xl:col-span-1 ${span(index, total)}`}
      style={{ ['--d' as string]: 0.06 + Math.min(index, 8) * 0.05 }}
    >
      <div
        className="relative min-h-[170px] flex-1 overflow-hidden rounded-[26px]"
        style={{ background: 'radial-gradient(closest-side, rgba(255,214,160,0.35), rgba(255,214,160,0) 100%), #f2efe9' }}
      >
        <img
          ref={img}
          src={item.image}
          alt={item.title}
          draggable={false}
          className={`absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            item.id === 'aria' ? 'object-cover' : 'object-contain p-4'
          }`}
        />
        {big && <GlassPanel />}
      </div>
      <div className="flex items-end justify-between gap-3 px-2 pb-1 pt-3">
        <div className="min-w-0">
          <h3
            className={`font-extrabold leading-tight tracking-[-0.03em] ${
              big ? 'text-[clamp(1.4rem,2.4cqw,2.8rem)]' : 'text-[clamp(1.05rem,1.5cqw,1.8rem)]'
            }`}
          >
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-[clamp(11px,0.9cqw,15px)] font-bold text-[#2f1d10]/55">{item.blurb}</p>
          <p
            className={`mt-1 font-extrabold tracking-[-0.03em] ${
              big ? 'text-[clamp(1.4rem,2.2cqw,2.6rem)]' : 'text-[clamp(1.05rem,1.4cqw,1.7rem)]'
            }`}
          >
            {naira(item.price)}
          </p>
        </div>
        <AddToBag imgRef={img} tone="dark" compact label={`Add ${item.title} to bag`} onAdd={() => onAdd(item)} />
      </div>
    </article>
  )
}

// The shop: every piece in one place, as big containers in a bento layout, filtered by category.
// It is the last scroll section: `sheet` grows it out of the side panel over the categories, and once
// it is fully in (`live`) its own list scrolls.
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
      style={sheet}
      className={`absolute inset-0 z-[29] px-5 pb-6 pt-[216px] text-[#2f1d10] [container-type:inline-size] [scrollbar-width:none] sm:px-8 sm:pt-[170px] xl:pl-[112px] xl:pr-8 xl:pt-[92px] [&::-webkit-scrollbar]:hidden ${
        live ? 'overflow-y-auto' : 'overflow-hidden'
      }`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(24,minmax(0,1fr))] xl:auto-rows-[minmax(clamp(300px,31vh,360px),auto)] xl:gap-4">
        {/* The title container: big bold "shop" with the categories as bold pills */}
        <div
          className="sec-item flex min-w-0 flex-col justify-between rounded-[34px] bg-[#ececec] p-[clamp(1rem,1.6cqw,2rem)] max-xl:min-h-[200px] sm:col-span-2 xl:col-[span_10]"
        >
          <h2 className="text-[clamp(3rem,min(9cqw,17vh),9rem)] font-extrabold leading-[0.9] tracking-[-0.06em]">shop</h2>
          <div className="flex flex-wrap gap-2">
            {[null, ...categories].map((c) => (
              <button
                key={c ?? 'all'}
                type="button"
                data-fx="none"
                onClick={() => onCategory(c)}
                className={`rounded-full px-[clamp(0.9rem,1.3cqw,1.5rem)] py-[clamp(0.45rem,0.8cqw,0.9rem)] text-[clamp(12px,1.05cqw,17px)] font-extrabold transition-colors ${
                  c === category ? 'bg-[#2f1d10] text-[#f5eee0]' : 'bg-white text-[#2f1d10] hover:bg-[#2f1d10]/10'
                }`}
              >
                {c ?? 'All'}
              </button>
            ))}
          </div>
        </div>

        {items.map((item, i) => (
          <ShopCard key={item.id} item={item} index={i} total={items.length} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
