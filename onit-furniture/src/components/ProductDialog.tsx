import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Palette, Ruler, TreePine, Truck, X } from 'lucide-react'
import AddToBag from './AddToBag'
import { details, type Product } from '../pieces'

export type Box = { top: number; left: number; width: number; height: number }
const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

// The clicked card grows into a dialog: it opens from the card's own box to `to`, and the page behind
// is faded and blurred.
export default function ProductDialog({
  item,
  from,
  to,
  onClose: onDone,
  onAdd,
}: {
  item: Product
  from: Box
  to: Box
  onClose: () => void
  onAdd: (p: Product) => void
}) {
  const [shown, setShown] = useState(false)
  const closing = useRef(false)
  // Plays the opening backwards (box shrinks to the card, page sharpens) and only then goes away
  const onClose = useCallback(() => {
    if (closing.current) return
    closing.current = true
    setShown(false)
    window.setTimeout(onDone, 650)
  }, [onDone])
  const img = useRef<HTMLImageElement>(null)
  const d = details[item.id]
  const photo = item.photo ?? item.image

  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])

  const b = shown ? to : from
  return createPortal(
    <div className="fixed inset-0 z-[200]" role="dialog" aria-modal aria-label={item.title}>
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#140c06]/55 backdrop-blur-md transition-opacity duration-500"
        style={{ opacity: shown ? 1 : 0 }}
      />
      <article
        className="absolute flex flex-col overflow-hidden rounded-[34px] bg-white p-3 text-[#2f1d10] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] transition-[top,left,width,height] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:flex-row"
        style={{ top: b.top, left: b.left, width: b.width, height: b.height, containerType: 'inline-size' }}
      >
        <div
          className="relative h-[40%] shrink-0 overflow-hidden rounded-[26px] sm:h-auto sm:w-[46%]"
          style={{ background: item.photoBg ?? '#f2efe9' }}
        >
          <img
            ref={img}
            src={photo}
            alt={item.title}
            draggable={false}
            className={`absolute inset-0 h-full w-full ${item.id === 'aria' || item.extras ? 'object-cover' : 'object-contain'}`}
          />
        </div>

        <div
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-4 transition-opacity duration-500 sm:p-6 [scrollbar-width:none]"
          style={{ opacity: shown ? 1 : 0, transitionDelay: shown ? '0.3s' : '0s' }}
        >
          <span className="w-fit rounded-full bg-[#2f1d10]/8 px-3 py-1 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#2f1d10]/65">
            {item.category}
          </span>
          <h3 className="mt-3 text-[clamp(1.7rem,4.4cqw,3rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">{item.title}</h3>
          <p className="mt-2 text-[clamp(1.4rem,3.4cqw,2.3rem)] font-extrabold tracking-[-0.03em]">{naira(item.price)}</p>
          <p className="mt-3 text-[clamp(13px,1.9cqw,16px)] font-medium leading-relaxed text-[#2f1d10]/70">{d?.about ?? item.specs}</p>

          {d && (
            <>
              <ul className="mt-4 space-y-2 text-[clamp(13px,1.8cqw,15px)] font-semibold">
                <li className="flex items-center gap-2.5"><Ruler size={17} className="shrink-0" />{d.dims}</li>
                <li className="flex items-center gap-2.5"><TreePine size={17} className="shrink-0" />{d.material}</li>
                <li className="flex items-center gap-2.5"><Palette size={17} className="shrink-0" />{d.finish}</li>
                <li className="flex items-center gap-2.5"><Truck size={17} className="shrink-0" />{d.delivery}</li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {d.features.map((f) => (
                  <span key={f} className="rounded-full bg-[#f2efe9] px-3 py-1.5 text-[12.5px] font-bold">{f}</span>
                ))}
              </div>
            </>
          )}

          <div className="mt-auto flex justify-end pt-5">
            <AddToBag imgRef={img} tone="dark" withText label={`Add ${item.title} to bag`} onAdd={() => onAdd(item)} />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          data-fx="none"
          className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-[#2f1d10] text-[#f5eee0] transition hover:scale-105"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
      </article>
    </div>,
    document.body,
  )
}
