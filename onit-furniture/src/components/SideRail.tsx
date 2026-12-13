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

// Concave corner that melts the container's foot into the bottom edge
function Foot({ side }: { side: 'l' | 'r' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={`absolute bottom-0 block h-5 w-5 ${
        side === 'l' ? 'right-[calc(100%-1px)]' : 'left-[calc(100%-1px)] [transform:scaleX(-1)]'
      }`}
    >
      <path d="M20 0V20H0A20 20 0 0 0 20 0Z" fill={CREAM} />
    </svg>
  )
}

// Left rail: standalone round buttons at the top; below them one standalone cream container
// (same shape language as the info card) that blends only into the ground. Desktop only, like the header notch.
export default function SideRail() {
  const [page, setPage] = useState('home')

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none absolute bottom-0 left-0 top-[clamp(104px,16vh,150px)] z-20 hidden animate-slide flex-col justify-between xl:flex"
      style={{ animationDelay: '0.5s' }}
    >
      {/* Standalone round buttons: no shared background, each floats on its own */}
      <div className="pointer-events-auto mt-[clamp(28px,10vh,96px)] flex w-[112px] flex-col items-center gap-2.5">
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

      {/* Standalone container: rounded top, flat on the ground, concave feet blend into the bottom edge only */}
      <div className="pointer-events-auto relative ml-5 flex w-[72px] flex-col items-center gap-2.5 rounded-t-[36px] bg-[#f5eee0] pb-4 pt-3.5">
        <Foot side="l" />
        <Foot side="r" />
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
    </nav>
  )
}
