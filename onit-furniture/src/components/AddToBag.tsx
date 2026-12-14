import { useEffect, useRef, useState, type RefObject } from 'react'
import { Check, Plus, ShoppingBag } from 'lucide-react'
import { flyToCart } from '../flyToCart'

type Status = 'idle' | 'loading' | 'flying' | 'added'
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

// The button rolls into a spinning circle, the picture flies to the cart, then it is counted
export default function AddToBag({
  imgRef,
  onAdd,
  label,
  size = 'sm',
  tone = 'cream',
  compact = false,
  withText = false,
}: {
  imgRef: RefObject<HTMLImageElement>
  onAdd: () => void
  label: string
  size?: 'sm' | 'lg'
  tone?: 'cream' | 'dark'
  // Just a round "+" (a tick once added), for tight cards
  compact?: boolean
  // "Add to cart" text followed by the "+" icon
  withText?: boolean
}) {
  const [status, setStatus] = useState<Status>('idle')
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const add = async () => {
    const img = imgRef.current
    if (status !== 'idle' || !img) return
    setStatus('loading')
    await wait(size === 'lg' ? 900 : 700)
    if (!alive.current || !imgRef.current) return
    setStatus('flying')
    await flyToCart(imgRef.current)
    onAdd()
    setStatus('added')
    await wait(1100)
    if (alive.current) setStatus('idle')
  }
  const busy = status === 'loading' || status === 'flying'
  const h = size === 'lg' ? 'h-12' : 'h-10'
  const w = withText ? 'w-[170px]' : compact ? 'w-10' : size === 'lg' ? 'w-[152px]' : 'w-[112px]'
  const circle = size === 'lg' ? 'w-12' : 'w-10'
  const text = tone === 'dark' ? 'bg-[#2f1d10] text-[#f5eee0] hover:bg-[#44291a]' : 'bg-[#f5eee0] text-[#2f1d10] hover:bg-white'

  return (
    <div className={`flex ${h} ${w} shrink-0 justify-end`}>
      <button
        type="button"
        onClick={add}
        aria-busy={busy}
        aria-label={busy ? 'Adding to bag' : status === 'added' ? 'Added to bag' : label}
        className={`relative flex ${h} items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full ${
          size === 'lg' ? 'text-[14px]' : 'text-[13px]'
        } font-bold transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          busy ? `${circle} bg-[#2f1d10] text-[#f5eee0] ring-1 ring-[#f5eee0]/20` : `${w} ${text}`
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
            {withText ? (
              <>
                {status === 'added' ? 'Added' : 'Add to cart'}
                {status !== 'added' && <Plus size={18} strokeWidth={2.6} />}
              </>
            ) : compact ? status !== 'added' && <Plus size={18} strokeWidth={2.6} /> : status === 'added' ? 'Added' : 'Add to bag'}
          </>
        )}
      </button>
    </div>
  )
}
