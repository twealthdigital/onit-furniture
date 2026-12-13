import { useEffect, type CSSProperties } from 'react'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'

export type CartItem = {
  id: string
  name: string
  sub: string
  price: number
  qty: number
  thumb: CSSProperties
}

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

// Slides in on the right while the page frame narrows to make room. The panel sits straight on the
// cream page background; its content has a fixed width so nothing reflows while the width animates.
export default function CartPanel({
  open,
  items,
  onClose,
  onQty,
  onRemove,
}: {
  open: boolean
  items: CartItem[]
  onClose: () => void
  onQty: (id: string, delta: number) => void
  onRemove: (id: string) => void
}) {
  const total = items.reduce((n, i) => n + i.price * i.qty, 0)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const W = 'clamp(300px, 28vw, 440px)'

  return (
    <aside
      aria-label="Cart"
      aria-hidden={!open}
      className={`h-full shrink-0 overflow-hidden bg-[#f5eee0] text-ink transition-[width,visibility] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-sm:fixed max-sm:inset-0 max-sm:z-[90] max-sm:!w-auto ${
        open ? 'visible' : 'invisible max-sm:hidden'
      }`}
      style={{ width: open ? W : 0 }}
    >
      <div className="flex h-full flex-col px-5 pb-5 pt-5 max-sm:w-full sm:pl-5 sm:pr-3" style={{ width: 'min(100%, ' + W + ')', minWidth: 300 }}>
        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-extrabold tracking-[-0.02em]">Your cart</h2>
          <button
            type="button"
            aria-label="Close cart"
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-full bg-[#2f1d10] text-[#f5eee0] transition hover:scale-105"
          >
            <X size={20} strokeWidth={2.4} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="grid flex-1 place-items-center text-center">
            <div>
              <ShoppingBag className="mx-auto text-ink/40" size={34} />
              <p className="mt-3 text-[15px] font-semibold text-ink/70">Your cart is empty</p>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 flex-1 space-y-3 overflow-y-auto">
              {items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-[28px] bg-white/55 p-3 shadow-[0_10px_28px_-18px_rgba(47,29,16,0.5)]">
                <div aria-hidden className="relative h-[104px] w-[118px] shrink-0 overflow-hidden rounded-[20px] bg-[#2a1a10]">
                  {item.id === 'aria' ? (
                    <div className="absolute inset-0" style={item.thumb} />
                  ) : (
                    <div className="absolute inset-y-0 left-1/2 aspect-[6/7] -translate-x-1/2" style={item.thumb} />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <h3 className="text-[16px] font-bold leading-tight">{item.name}</h3>
                    <p className="mt-0.5 text-[12.5px] font-medium text-ink/60">{item.sub}</p>
                    <p className="mt-1 text-[16px] font-extrabold tracking-[-0.02em]">{naira(item.price)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 rounded-full bg-[#ece0c8] p-1">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        data-fx="subtle"
                        onClick={() => onQty(item.id, -1)}
                        className="grid h-7 w-7 place-items-center rounded-full bg-[#f5eee0] transition hover:bg-white"
                      >
                        <Minus size={14} strokeWidth={2.6} />
                      </button>
                      <span className="min-w-[1.2ch] text-center text-[14px] font-bold">{item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        data-fx="subtle"
                        onClick={() => onQty(item.id, 1)}
                        className="grid h-7 w-7 place-items-center rounded-full bg-[#f5eee0] transition hover:bg-white"
                      >
                        <Plus size={14} strokeWidth={2.6} />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove from cart"
                      onClick={() => onRemove(item.id)}
                      className="grid h-9 w-9 place-items-center rounded-full text-ink/60 transition hover:bg-black/5 hover:text-ink"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-[14px] font-medium">
              <div className="flex justify-between text-ink/70">
                <span>Subtotal</span>
                <span>{naira(total)}</span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between pt-1 text-[18px] font-extrabold tracking-[-0.02em]">
                <span>Total</span>
                <span>{naira(total)}</span>
              </div>
            </div>
            <button
              type="button"
              className="mt-4 h-[56px] rounded-full bg-[#2f1d10] text-[16px] font-bold text-[#f5eee0] shadow-[0_12px_26px_-12px_rgba(20,10,4,0.8)] transition hover:brightness-125"
            >
              Checkout
            </button>
          </>
        )}
      </div>
    </aside>
  )
}
