import { useEffect, useRef, useState, type CSSProperties } from 'react'
import AddToBag from './AddToBag'
import ProductDialog, { type Box } from './ProductDialog'
import { catalog, categories, extraItems, type Product } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

// Big bento containers (like the reference): the first piece is the large one, the next two sit under
// the title container, the rest come in pairs
function span(i: number, total: number) {
  if (i === 0) return 'xl:col-[span_14] xl:row-span-2'
  if (i <= 2) return 'xl:col-[span_5]'
  return total - 1 === i && (total - 3) % 2 === 1 ? 'xl:col-[span_24]' : 'xl:col-[span_12]'
}

// The hero's liquid-glass container, laid over the corner of the big armchair photo so it sits half on
// the picture and half over the white below it: clear tinted body, soft sheen, thin bright edge.
// Just a promotional line in bold type, nothing to click.
function GlassPanel({ shown }: { shown: boolean }) {
  return (
    <aside
      aria-hidden
      className="pointer-events-none absolute bottom-[14%] right-[10%] z-10 hidden h-[40%] w-[34%] text-[#2f1d10] xl:block"
      // Rises into the card from below every time the shop page is reached (movement only: fading it
      // would switch off the glass blur)
      style={{
        fontSize: 'clamp(12px, 1cqw, 17px)',
        transform: shown ? 'translateY(0)' : 'translateY(160%)',
        transition: shown ? 'transform 1.1s cubic-bezier(0.22,1,0.36,1) 0.1s' : 'none',
      }}
    >
      <div
        className="absolute inset-0 rounded-[3em] bg-[#fff3df]/30 backdrop-blur-[16px] backdrop-brightness-105 backdrop-saturate-[1.3]"
        style={{
          boxShadow:
            'inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -10px 18px rgba(255,255,255,0.22), 0 0 0 1px rgba(47,29,16,0.1), 0 22px 40px -18px rgba(30,15,5,0.55)',
        }}
      />
      <div
        className="absolute inset-0 rounded-[3em]"
        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.2))' }}
      />
      <div className="relative flex h-full flex-col justify-between p-[1.5em]">
        <p className="text-[0.8em] font-extrabold uppercase tracking-[0.22em] text-[#2f1d10]/70">The Aria Experience</p>
        <div>
          <p className="text-[2.7em] font-extrabold leading-[0.92] tracking-[-0.06em]">
            Sit in
            <br />
            the glow.
          </p>
        </div>
      </div>
    </aside>
  )
}

function ShopCard({
  item,
  index,
  total,
  rise,
  onAdd,
  onOpen,
}: {
  item: Product
  index: number
  total: number
  rise: boolean
  onAdd: (p: Product) => void
  onOpen: (p: Product, from: HTMLElement, card: HTMLElement, small: boolean) => void
}) {
  const img = useRef<HTMLImageElement>(null)
  const big = index === 0
  // Wide cards further down hold the piece beside its details, so tall pieces (the lamp) get a big,
  // properly proportioned photo instead of a sliver
  const row = index >= 3
  const photo = item.photo ?? item.image
  const small = index === 1 || index === 2
  const open = (e: { currentTarget: HTMLElement }) => {
    const card = e.currentTarget.closest('article') as HTMLElement
    onOpen(item, card, card, small)
  }
  const openExtra = (extra: Product) => (e: { currentTarget: HTMLElement }) =>
    onOpen(extra, e.currentTarget, e.currentTarget.closest('article') as HTMLElement, false)
  return (
    <article
      data-small={small ? '' : undefined}
      className={`sec-item group relative flex min-h-[220px] min-w-0 ${row ? 'flex-col sm:flex-row' : 'flex-col'} overflow-hidden rounded-[34px] bg-white p-3 text-[#2f1d10] shadow-[0_14px_40px_-22px_rgba(0,0,0,0.7)] max-xl:col-span-1 ${span(index, total)}`}
      style={{ ['--d' as string]: 0.06 + Math.min(index, row ? 2 : 8) * 0.05 }}
    >
      <div
        onClick={open}
        className={`relative cursor-zoom-in overflow-hidden rounded-[26px] ${
          row ? 'h-[clamp(320px,52vh,560px)] w-full sm:w-[46%] sm:shrink-0' : 'min-h-[160px] flex-1'
        }`}
        style={{ background: item.photoBg ?? '#f2efe9' }}
      >
        <img
          ref={img}
          src={photo}
          alt={item.title}
          draggable={false}
          className={`absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            item.id === 'aria' || row ? 'object-cover' : 'object-contain'
          }`}
        />
      </div>
      {big && <GlassPanel shown={rise} />}
      <div className={row ? 'flex min-w-0 flex-col sm:flex-1 sm:pl-3' : ''}>
        {row && extraItems[item.id] && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-0 sm:flex-1">
            {extraItems[item.id].map((x) => (
              <div key={x.id} onClick={openExtra(x)} aria-label={`View ${x.title}`} className="relative cursor-zoom-in aspect-[3/4] overflow-hidden rounded-[22px] bg-[#f2efe9] sm:aspect-auto sm:min-h-[150px]">
                <img src={x.image} alt={x.title} draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
            ))}
          </div>
        )}
        <div className={`flex gap-3 px-2 pb-1 pt-3 ${row ? 'flex-col sm:pt-5' : 'items-end justify-between'}`}>
          <div className={`min-w-0 ${row ? 'flex flex-col gap-1' : ''}`}>
            <h3
              className={`font-extrabold leading-tight tracking-[-0.03em] ${
                big
                  ? 'text-[clamp(1.3rem,2.1cqw,2.4rem)]'
                  : row
                    ? 'text-[clamp(1.6rem,2.6cqw,3rem)] sm:whitespace-nowrap'
                    : 'text-[clamp(1rem,1.25cqw,1.5rem)]'
              }`}
            >
              {item.title}
            </h3>
            {big && <p className="mt-0.5 truncate text-[clamp(11px,0.9cqw,15px)] font-bold text-[#2f1d10]/55">{item.blurb}</p>}
            {!row && (
              <p className={`mt-1 font-extrabold tracking-[-0.03em] ${big ? 'text-[clamp(1.3rem,1.9cqw,2.3rem)]' : 'text-[clamp(1rem,1.2cqw,1.5rem)]'}`}>
                {naira(item.price)}
              </p>
            )}
          </div>
          {row ? (
            <div className="flex items-center justify-between gap-3">
              <p className="font-extrabold tracking-[-0.03em] text-[clamp(1.4rem,2.2cqw,2.6rem)]">{naira(item.price)}</p>
              <AddToBag imgRef={img} tone="dark" withText label={`Add ${item.title} to bag`} onAdd={() => onAdd(item)} />
            </div>
          ) : (
            <AddToBag imgRef={img} tone="dark" compact label={`Add ${item.title} to bag`} onAdd={() => onAdd(item)} />
          )}
        </div>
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
  // While the shop is fully in, its own list scrolls. The browser then "latches" a wheel / trackpad
  // gesture onto that list, so scrolling up at the top of the list did not carry on to the page (the
  // categories) until the gesture stopped. At the top of the list, hand upward scrolling to the page.
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = section.current
    if (!el || !live) return
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0 && el.scrollTop <= 1 && !e.ctrlKey) {
        e.preventDefault()
        window.scrollBy(0, e.deltaY)
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [live])
  const [opened, setOpened] = useState<{ item: Product; from: Box; to: Box } | null>(null)
  const rectOf = (r: DOMRect): Box => ({ top: r.top, left: r.left, width: r.width, height: r.height })
  // Cards open as their own box. The two small ones open as the "shop" box and their boxes together.
  const openCard = (item: Product, fromEl: HTMLElement, card: HTMLElement, small: boolean) => {
    const from = rectOf(fromEl.getBoundingClientRect())
    let to = rectOf(card.getBoundingClientRect())
    const vw = window.innerWidth
    if (vw < 1280) {
      to = { top: 16, left: 12, width: vw - 24, height: window.innerHeight - 32 }
    } else if (small) {
      const els = [document.querySelector<HTMLElement>('[data-shop-title]'), ...document.querySelectorAll<HTMLElement>('[data-small]')]
      const rs = els.filter((e): e is HTMLElement => !!e).map((e) => e.getBoundingClientRect())
      const top = Math.min(...rs.map((r) => r.top))
      const left = Math.min(...rs.map((r) => r.left))
      to = { top, left, width: Math.max(...rs.map((r) => r.right)) - left, height: Math.max(...rs.map((r) => r.bottom)) - top }
    }
    setOpened({ item, from, to })
  }
  const items = category ? catalog.filter((p) => p.category === category) : catalog

  // The glass card rises once the page is fully in, and is put away again when the page is left
  const [rise, setRise] = useState(false)
  useEffect(() => {
    if (live) setRise(true)
    else if (!open) setRise(false)
  }, [live, open])

  return (
    <section
      ref={section}
      id="shop-section"
      data-page
      aria-label="Shop"
      aria-hidden={!open}
      style={sheet}
      className={`absolute inset-0 z-[29] px-5 pb-6 pt-[216px] text-[#2f1d10] [container-type:inline-size] [scrollbar-width:none] sm:px-8 sm:pt-[170px] xl:pl-[112px] xl:pr-8 xl:pt-[92px] [&::-webkit-scrollbar]:hidden ${
        live ? 'overflow-y-auto' : 'overflow-hidden'
      }`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(24,minmax(0,1fr))] xl:auto-rows-[minmax(clamp(220px,24vh,270px),auto)] xl:gap-4">
        {/* The title container: big bold "shop" with the categories as bold pills */}
        <div
          data-shop-title
          className="sec-item flex min-w-0 flex-col justify-between rounded-[34px] bg-[#ececec] p-[clamp(1rem,1.4cqw,1.75rem)] max-xl:min-h-[200px] sm:col-span-2 xl:col-[span_10]"
        >
          <h2 className="text-[clamp(2.8rem,min(8cqw,13vh),8rem)] font-extrabold leading-[0.9] tracking-[-0.06em]">shop</h2>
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
          <ShopCard key={item.id} item={item} index={i} total={items.length} rise={rise} onAdd={onAdd} onOpen={openCard} />
        ))}
      </div>
      {opened && <ProductDialog item={opened.item} from={opened.from} to={opened.to} onClose={() => setOpened(null)} onAdd={onAdd} />}
    </section>
  )
}
