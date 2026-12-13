import { useState } from 'react'
import {
  Bell,
  House,
  LayoutGrid,
  MessageSquare,
  Search,
  Settings,
  User,
  type LucideIcon,
} from 'lucide-react'

const CREAM = '#f5eee0'

function Round({
  icon: Icon,
  label,
  active = false,
  onClick,
  size = 'h-[42px] w-[42px]',
}: {
  icon: LucideIcon
  label: string
  active?: boolean
  onClick?: () => void
  size?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`grid shrink-0 place-items-center rounded-full transition duration-200 ${size} ${
        active
          ? 'bg-white text-ink shadow-[0_6px_14px_-6px_rgba(47,29,16,0.45)]'
          : 'bg-[#f5eee0] text-ink/60 shadow-[0_6px_14px_-8px_rgba(47,29,16,0.5)] hover:bg-white hover:text-ink'
      }`}
    >
      <Icon size={18} strokeWidth={active ? 2.3 : 1.9} />
    </button>
  )
}

const nav: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'browse', label: 'Browse', icon: LayoutGrid },
  { id: 'chat', label: 'Messages', icon: MessageSquare },
]

// Thin strip following the screen's bottom-left corner, measured from that corner.
// It is cut out of the cream so the photo shows along the edge; the cream shape itself is unchanged.
const EDGE =
  'M2.0 -132.0 2.1 -128.2 2.4 -124.4 2.6 -120.6 2.9 -116.8 3.2 -113.0 3.4 -109.2 3.8 -105.4 4.1 -101.6 4.4 -97.8 4.7 -94.0 5.0 -90.2 5.4 -86.4 5.7 -82.6 6.0 -78.8 6.3 -75.0 6.6 -71.2 6.9 -67.4 7.1 -63.6 7.4 -59.8 7.6 -56.0 7.9 -53.5 8.2 -51.0 8.7 -48.5 9.3 -46.1 10.0 -43.7 10.8 -41.3 11.7 -39.0 12.8 -36.8 13.9 -34.6 15.2 -32.4 16.5 -30.3 17.9 -28.3 19.5 -26.4 21.1 -24.5 22.8 -22.8 24.5 -21.1 26.4 -19.5 28.3 -17.9 30.3 -16.5 32.4 -15.2 34.6 -13.9 36.8 -12.8 39.0 -11.7 41.3 -10.8 43.7 -10.0 46.1 -9.3 48.5 -8.7 51.0 -8.2 53.5 -7.9 56.0 -7.6 59.8 -7.4 63.6 -7.1 67.4 -6.9 71.2 -6.6 75.0 -6.3 78.8 -6.0 82.6 -5.7 86.4 -5.4 90.2 -5.0 94.0 -4.7 97.8 -4.4 101.6 -4.1 105.4 -3.8 109.2 -3.4 113.0 -3.2 116.8 -2.9 120.6 -2.6 124.4 -2.4 128.2 -2.1 132.0 -2.0V0H56A56 56 0 0 1 0 -56V-132Z'
const EDGE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -213 210 213' preserveAspectRatio='none'><path fill-rule='evenodd' d='M0 -213H210V0H0Z${EDGE}'/></svg>`,
)}")`

// Left rail: standalone round buttons at the top; below them two cream pills that grow out
// of the wall (big concave blends) and a deep curve that sweeps into the bottom edge. Desktop only, like the header notch.
export default function SideRail() {
  const [page, setPage] = useState('home')

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none absolute bottom-0 left-0 top-[clamp(104px,16vh,150px)] z-20 hidden animate-slide flex-col justify-between xl:flex"
      style={{ animationDelay: '0.5s' }}
    >
      {/* Standalone round buttons: no shared background, each floats on its own */}
      <div className="pointer-events-auto mt-[clamp(28px,10vh,96px)] flex w-[92px] flex-col items-center gap-2.5">
        {nav.map(({ id, label, icon }) => (
          <Round
            key={id}
            icon={icon}
            label={label}
            active={page === id}
            onClick={() => setPage(id)}
            size="h-[44px] w-[44px]"
          />
        ))}
      </div>

      <div
        className="flex flex-col"
        style={{
          maskImage: EDGE_MASK,
          WebkitMaskImage: EDGE_MASK,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      >
        {/* Profile, alerts and settings share one pill, then the sweep into the bottom edge */}
        <div className="pointer-events-auto relative -mb-11 flex w-[100px] flex-col items-center gap-2.5 rounded-t-[50px] bg-[#f5eee0] pb-2 pt-3.5">
          <button
            type="button"
            aria-label="Profile"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a2693c] to-[#5b3720] text-[#f5eee0] ring-[3px] ring-white transition hover:brightness-110"
          >
            <User size={20} strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[#ebe0cb] text-ink/60 transition hover:bg-[#e4d7bd] hover:text-ink"
          >
            <Bell size={18} strokeWidth={1.9} />
          </button>
          <button
            type="button"
            aria-label="Settings"
            className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[#ebe0cb] text-ink/60 transition hover:bg-[#e4d7bd] hover:text-ink"
          >
            <Settings size={18} strokeWidth={1.9} />
          </button>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 210 78"
          className="pointer-events-none -mt-px block h-[78px] w-[210px]"
        >
          <path d="M0 0H100A110 78 0 0 0 210 78H0Z" fill={CREAM} />
        </svg>
      </div>
    </nav>
  )
}
