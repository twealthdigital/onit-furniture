import { useCallback, useState, type ReactNode } from 'react'
import {
  Armchair,
  ArrowUpRight,
  Bookmark,
  Check,
  Heart,
  Ruler,
  Share2,
  ShoppingBag,
  TreePine,
} from 'lucide-react'
import ShareDialog from './ShareDialog'

// Card outline on a 340 x 320 grid: very round corners (76) and a smooth S-curve bite in the
// bottom-left where the round cart button sits
const SHAPE =
  'M76 0H264A76 76 0 0 1 340 76V244A76 76 0 0 1 264 320H154A48 48 0 0 1 106 272' +
  'A58 58 0 0 0 48 214A48 48 0 0 1 0 166V76A76 76 0 0 1 76 0Z'

// The outline as a mask. (A clip-path pointing at an SVG leaves the blur showing as a box.)
const svgUri = (inner: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 340 320' preserveAspectRatio='none'>${inner}</svg>`,
  )}")`
const MASK = svgUri(`<path d='${SHAPE}'/>`)
// Sizes below are in em, 16 units = 1em, so the whole card scales with the screen
const em = (n: number) => `${n / 16}em`

function Action({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string
  pressed?: boolean
  onClick: () => void
  children: ReactNode
}) {
  // Each click bumps the counter; the keyed elements below remount and replay their animation
  const [tick, setTick] = useState(0)
  return (
    <button
      type="button"
      aria-pressed={pressed}
      data-fx="none"
      onClick={() => {
        setTick((t) => t + 1)
        onClick()
      }}
      className="group flex flex-col items-center"
      style={{ width: em(54), gap: em(5) }}
    >
      <span
        className={`relative grid place-items-center rounded-full ring-1 transition-[background-color,color,box-shadow,transform] duration-300 ease-out group-active:scale-90 ${
          pressed
            ? 'bg-[#2f1d10] text-[#f5eee0] shadow-[0_8px_18px_-8px_rgba(20,10,4,0.75)] ring-[#f5eee0]/60'
            : 'bg-white/35 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.9),inset_0_-5px_9px_rgba(255,255,255,0.28),0_6px_14px_-8px_rgba(47,29,16,0.55)] ring-white/55 group-hover:bg-white/70'
        }`}
        style={{ width: em(46), height: em(46) }}
      >
        {tick > 0 && (
          <span
            key={`ring-${tick}`}
            aria-hidden
            className="action-ring pointer-events-none absolute inset-0 rounded-full ring-2 ring-[#2f1d10]/45"
          />
        )}
        <span key={`icon-${tick}`} className={`grid place-items-center ${tick > 0 ? 'action-pop' : ''}`}>
          {children}
        </span>
      </span>
      <span className="font-semibold text-ink/70" style={{ fontSize: '0.69em' }}>
        {label}
      </span>
    </button>
  )
}

export default function ProductCard({
  status,
  onToggleCart,
}: {
  status: 'idle' | 'loading' | 'added'
  onToggleCart: () => void
}) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const closeShare = useCallback(() => setShareOpen(false), [])

  const icon = { width: '1.2em', height: '1.2em' }

  return (
    <aside
      aria-label="Featured piece"
      className="glass-card-in absolute bottom-[14px] right-[14px] z-20 hidden text-ink xl:block"
      style={{
        width: em(340),
        height: em(320),
        fontSize: 'clamp(13px, min(0.9cqw, 1.9vh), 16px)',
      }}
    >
      {/* Liquid glass: clear, lightly tinted body */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[#fff7ea]/30 backdrop-blur-[14px] backdrop-brightness-105 backdrop-saturate-[1.3]"
        style={{
          maskImage: MASK,
          WebkitMaskImage: MASK,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      />
      {/* Specular light: soft sheen across the body, faint glow inside the edge and a thin edge line */}
      <svg aria-hidden viewBox="0 0 340 320" className="absolute inset-0 h-full w-full">
        <defs>
          <clipPath id="lg-clip">
            <path d={SHAPE} />
          </clipPath>
          <linearGradient id="lg-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.32" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="0.62" stopColor="#fff" stopOpacity="0.08" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.75" />
          </linearGradient>
          <linearGradient id="lg-sheen" x1="0" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
          </linearGradient>
          <filter id="lg-soft" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <g clipPath="url(#lg-clip)">
          <path d={SHAPE} fill="url(#lg-sheen)" />
          <path
            d={SHAPE}
            fill="none"
            stroke="url(#lg-rim)"
            strokeWidth="7"
            opacity="0.3"
            filter="url(#lg-soft)"
          />
          <path d={SHAPE} fill="none" stroke="url(#lg-rim)" strokeWidth="2" opacity="0.85" />
        </g>
        <path d={SHAPE} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.8" />
      </svg>

      <div className="relative" style={{ padding: `${em(30)} ${em(28)} 0 ${em(30)}` }}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-bold leading-tight tracking-[-0.01em]" style={{ fontSize: '1.3em' }}>
              Aria Lounge Chair
            </h2>
            <p
              className="flex items-center font-medium text-ink/70"
              style={{ marginTop: em(4), gap: em(5), fontSize: '0.8em' }}
            >
              <Armchair style={{ width: '1.15em', height: '1.15em' }} />
              Living room collection
            </p>
            <p
              className="font-extrabold tracking-[-0.02em]"
              style={{ marginTop: em(8), fontSize: '1.25em' }}
            >
              ₦485,000
            </p>
          </div>
          <a
            href="#shop"
            aria-label="View the Aria Lounge Chair"
            data-fx="full"
            className="grid shrink-0 place-items-center rounded-full bg-white/45 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.95),inset_0_-6px_10px_rgba(255,255,255,0.3),0_8px_18px_-8px_rgba(47,29,16,0.6)] ring-1 ring-white/60 transition hover:scale-105 hover:bg-white/75"
            style={{ width: em(52), height: em(52) }}
          >
            <ArrowUpRight style={icon} />
          </a>
        </div>

        <p
          className="font-medium text-ink/75"
          style={{ marginTop: em(8), fontSize: '0.78em', lineHeight: 1.5 }}
        >
          A curved walnut frame wraps deep, channel-stitched cushions, lifted on slim legs with
          brass tips.
        </p>

        <ul
          className="flex flex-wrap font-semibold text-ink/80"
          style={{ marginTop: em(10), fontSize: '0.75em', columnGap: '1.4em', rowGap: '0.35em' }}
        >
          <li className="flex items-center gap-[0.45em]">
            <Ruler style={{ width: '1.2em', height: '1.2em' }} />
            82 × 86 × 90 cm
          </li>
          <li className="flex items-center gap-[0.45em]">
            <TreePine style={{ width: '1.2em', height: '1.2em' }} />
            Solid walnut
          </li>
        </ul>
      </div>

      <div
        className="absolute flex justify-center"
        style={{ left: em(106), right: 0, bottom: em(16), gap: em(10) }}
      >
        <Action label="Like" pressed={liked} onClick={() => setLiked((v) => !v)}>
          <Heart style={icon} fill={liked ? 'currentColor' : 'none'} />
        </Action>
        <Action label="Save" pressed={saved} onClick={() => setSaved((v) => !v)}>
          <Bookmark style={icon} fill={saved ? 'currentColor' : 'none'} />
        </Action>
        <Action label="Share" onClick={() => setShareOpen(true)}>
          <Share2 style={icon} />
        </Action>
      </div>

      {/* The round button in the bite: add to cart */}
      <button
        type="button"
        aria-pressed={status === 'added'}
        aria-busy={status === 'loading'}
        data-fx="full"
        onClick={onToggleCart}
        className="absolute bottom-0 left-0 flex flex-col items-center justify-center rounded-full bg-[#2f1d10] text-[#f5eee0] shadow-[inset_0_2px_3px_rgba(255,255,255,0.28),inset_0_-5px_10px_rgba(0,0,0,0.35),0_10px_24px_-10px_rgba(20,10,4,0.7)] transition hover:scale-105"
        style={{ width: em(96), height: em(96), gap: em(4) }}
      >
        {/* Circle outline that rolls around the button while the item is being added */}
        {status === 'loading' && (
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle cx="50" cy="50" r="45" fill="none" stroke="#f5eee0" strokeOpacity="0.22" strokeWidth="3" />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#f5eee0"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="95 188"
              className="animate-spin"
              style={{ transformOrigin: '50% 50%', animationDuration: '0.85s' }}
            />
          </svg>
        )}
        {status === 'added' ? (
          <Check style={{ width: '1.7em', height: '1.7em' }} />
        ) : (
          <ShoppingBag
            className={status === 'loading' ? 'animate-pulse' : ''}
            style={{ width: '1.7em', height: '1.7em' }}
          />
        )}
        <span className="font-semibold" style={{ fontSize: '0.72em' }}>
          {status === 'added' ? 'Added' : status === 'loading' ? 'Adding…' : 'Add to cart'}
        </span>
      </button>

      <ShareDialog open={shareOpen} onClose={closeShare} />
    </aside>
  )
}
