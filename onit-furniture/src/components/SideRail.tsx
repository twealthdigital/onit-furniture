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

// Left rail: standalone round buttons at the top; below them one cream pill that sits in front of the
// screen frame (left + bottom outline) with its own rounded corner, then a curve that sweeps into the bottom edge.
// Rendered at <main> level (not inside the clipped photo) so it can cover the frame. Desktop only, like the header notch.
export default function SideRail() {
  const [page, setPage] = useState('home')
  const [hover, setHover] = useState<number | null>(null)

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none absolute bottom-0 left-0 top-[calc(clamp(104px,16vh,150px)+4px)] z-[60] hidden animate-slide flex-col justify-between xl:flex"
      style={{ animationDelay: '0.5s' }}
    >
      {/* Standalone round buttons: no shared background, each floats on its own */}
      <div
        className="pointer-events-auto mt-[clamp(28px,10vh,96px)] flex w-[104px] flex-col pl-1 items-center gap-[clamp(14px,3.2vh,26px)]"
        onMouseLeave={() => setHover(null)}
      >
        {nav.map(({ id, label, icon }, i) => {
          // Dock-style wave: the hovered icon swells and bulges out to the right, its neighbours
          // follow by less and less, so the straight column bends into a curve.
          const d = hover === null ? 99 : i - hover
          const pull = Math.exp(-(d * d) / 1.1)
          const shift = pull * 16
          const scale = 1 + pull * 0.3
          return (
            // Outer box keeps its size and catches the hover, so the growing icon never flickers
            <div
              key={id}
              className="h-[44px] w-[44px] shrink-0"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              <div
                className="transition-transform duration-[450ms] ease-[cubic-bezier(0.34,1.45,0.64,1)] motion-reduce:transition-none"
                style={{ transform: `translateX(${shift}px) scale(${scale})` }}
              >
                <Round
                  icon={icon}
                  label={label}
                  active={page === id}
                  onClick={() => setPage(id)}
                  size="h-[44px] w-[44px]"
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col overflow-hidden rounded-bl-[60px]">
        {/* Profile, alerts and settings share one pill, then the sweep into the bottom edge */}
        <div className="pointer-events-auto relative -mb-11 flex w-[104px] flex-col items-center gap-2.5 rounded-t-[52px] bg-[#f5eee0] pb-2 pl-1 pt-3.5">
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
          viewBox="0 0 196 82"
          className="pointer-events-none -mt-px block h-[82px] w-[196px]"
        >
          <path d="M0 0H104A92 78 0 0 0 196 78V82H0Z" fill={CREAM} />
        </svg>
      </div>
    </nav>
  )
}
