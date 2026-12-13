import { useState } from 'react'
import {
  Bell,
  House,
  LayoutGrid,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  User,
  type LucideIcon,
} from 'lucide-react'

const CREAM = '#f5eee0'

// Small concave corner that melts a pill into the left wall (same trick as the header notch)
function Fillet({ pos, r = 18 }: { pos: 'top' | 'bottom'; r?: number }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${r} ${r}`}
      style={{ width: r, height: r }}
      className={`absolute left-0 block ${
        pos === 'top' ? 'bottom-[calc(100%-1px)]' : 'top-[calc(100%-1px)]'
      }`}
    >
      <path
        d={
          pos === 'top'
            ? `M0 0V${r}H${r}A${r} ${r} 0 0 1 0 0Z`
            : `M0 ${r}V0H${r}A${r} ${r} 0 0 0 0 ${r}Z`
        }
        fill={CREAM}
      />
    </svg>
  )
}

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
          : 'bg-[#f5eee0]/75 text-ink/60 shadow-[0_6px_14px_-8px_rgba(47,29,16,0.5)] backdrop-blur-md hover:bg-[#f5eee0] hover:text-ink'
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

// Left rail: standalone round buttons at the top; below them two cream pills that grow out
// of the wall (big concave blends) and a deep curve that sweeps into the bottom edge. Desktop only, like the header notch.
export default function SideRail() {
  const [page, setPage] = useState('home')
  const [mode, setMode] = useState<'light' | 'dark'>('light')

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none absolute bottom-0 left-0 top-[clamp(104px,16vh,150px)] z-20 hidden animate-slide flex-col justify-between xl:flex"
      style={{ animationDelay: '0.5s' }}
    >
      {/* Standalone round buttons: no shared background, each floats on its own */}
      <div className="pointer-events-auto flex w-[92px] flex-col items-center gap-2.5">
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

      <div className="flex flex-col">
        {/* Profile + alerts: two standalone circles inside one shared capsule */}
        <div className="pointer-events-auto mb-7 flex w-[92px] justify-center">
          <div className="flex flex-col items-center gap-2 rounded-full bg-[#f5eee0] p-2 shadow-[0_12px_26px_-12px_rgba(47,29,16,0.6)]">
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
          </div>
        </div>

        {/* Pill 3: settings + theme, then the sweep into the bottom edge */}
        <div className="pointer-events-auto relative flex w-[100px] flex-col items-center gap-2 rounded-tr-[32px] bg-[#f5eee0] py-3.5">
          <Fillet pos="top" r={22} />
          <Round icon={Settings} label="Settings" />
          <div className="flex flex-col gap-1 rounded-full bg-[#ebe0cb] p-1">
            <Round
              icon={Moon}
              label="Dark mode"
              active={mode === 'dark'}
              onClick={() => setMode('dark')}
              size="h-[38px] w-[38px]"
            />
            <Round
              icon={Sun}
              label="Light mode"
              active={mode === 'light'}
              onClick={() => setMode('light')}
              size="h-[38px] w-[38px]"
            />
          </div>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 170 60"
          className="pointer-events-none -mt-px block h-[60px] w-[170px]"
        >
          <path d="M0 0H100C100 30 124 60 170 60H0Z" fill={CREAM} />
        </svg>
      </div>
    </nav>
  )
}
