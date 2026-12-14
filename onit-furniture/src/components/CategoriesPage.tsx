import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { X } from 'lucide-react'
import FlowPage, { type FlowItem, type Insets } from './FlowPage'
import AddToBag from './AddToBag'
import { catalog, type Product } from '../pieces'
import { useCountUp } from '../useCountUp'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`
const items: FlowItem[] = catalog.map((p) => ({
  id: p.id,
  label: p.title,
  crumb: p.category,
  sub: naira(p.price),
  image: p.image,
  cover: p.id === 'aria',
  bg: p.bg,
  dark: p.dark,
}))

// The opened piece: grows out of the card you clicked until it fills the page
function Detail({
  product,
  from,
  shown,
  onClose,
  onAdd,
}: {
  product: Product
  from: Insets
  shown: boolean
  onClose: () => void
  onAdd: (p: Product) => void
}) {
  const img = useRef<HTMLImageElement>(null)
  const price = useCountUp(product.price, 1200, true)
  const tone = product.dark ? 'text-[#f5eee0]' : 'text-[#2f1d10]'
  return (
    <div
      className={`absolute inset-0 z-10 overflow-hidden ${tone}`}
      style={{
        background: product.bg,
        clipPath: shown
          ? 'inset(0px 0px 0px 0px round 0px)'
          : `inset(${from.top}px ${from.right}px ${from.bottom}px ${from.left}px round 24px)`,
        transition: 'clip-path 0.75s cubic-bezier(0.22,1,0.36,1)',
      }}
    >
      <div
        className="flex h-full flex-col px-5 pb-6 pt-[216px] sm:px-8 sm:pt-[170px] xl:grid xl:grid-cols-2 xl:gap-8 xl:pl-[112px] xl:pr-8 xl:pt-[100px]"
        style={{ opacity: shown ? 1 : 0, transition: shown ? 'opacity 0.5s ease 0.35s' : 'opacity 0.2s ease' }}
      >
        <div className="relative min-h-0 flex-1">
          <img
            ref={img}
            src={product.image}
            alt={product.title}
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain"
          />
        </div>
        <div className="flex flex-col justify-center pt-4 xl:pt-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] opacity-60">{product.category}</p>
          <h3 className="mt-2 text-[clamp(2rem,4.2cqw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">{product.title}</h3>
          <p className="mt-3 max-w-[30em] text-[clamp(0.8rem,1cqw,1.05rem)] font-medium opacity-65">{product.specs}</p>
          <p className="mt-4 text-[clamp(1.5rem,2.4cqw,2.6rem)] font-extrabold tabular-nums tracking-[-0.02em]">{naira(price)}</p>
          <div className="mt-5">
            <AddToBag
              imgRef={img}
              size="lg"
              tone={product.dark ? 'cream' : 'dark'}
              label={`Add ${product.title} to bag`}
              onAdd={() => onAdd(product)}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute right-5 top-[150px] z-10 grid h-12 w-12 place-items-center rounded-full transition hover:scale-105 sm:right-8 xl:top-[96px] ${
          product.dark ? 'bg-[#f5eee0] text-[#2f1d10]' : 'bg-[#2f1d10] text-[#f5eee0]'
        }`}
      >
        <X size={20} strokeWidth={2.4} />
      </button>
    </div>
  )
}

// Categories: the tilted carousel, and each piece opens into its details. It is a scroll section:
// `sheet` grows it out of a card over the collection.
export default function CategoriesPage({ open, sheet, onAdd }: { open: boolean; sheet: CSSProperties; onAdd: (p: Product) => void }) {
  const [detail, setDetail] = useState<{ p: Product; from: Insets } | null>(null)
  const [shown, setShown] = useState(false)
  const timer = useRef(0)

  const close = () => {
    setShown(false)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setDetail(null), 750)
  }
  const pick = (item: FlowItem, from: Insets) => {
    const p = catalog.find((c) => c.id === item.id)
    if (!p) return
    window.clearTimeout(timer.current)
    setDetail({ p, from })
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
  }

  // Page closed: put the details away
  useEffect(() => {
    if (!open) {
      setShown(false)
      const t = window.setTimeout(() => setDetail(null), 600)
      return () => window.clearTimeout(t)
    }
  }, [open])

  // Escape first closes the details (the page itself stays)
  useEffect(() => {
    if (!detail) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      close()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [detail])

  return (
    <FlowPage open={open} sheet={sheet} title="Categories" items={items} pickIcon="bag" paused={!!detail} onPick={pick}>
      {detail && <Detail product={detail.p} from={detail.from} shown={shown} onClose={close} onAdd={onAdd} />}
    </FlowPage>
  )
}
