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
function Fillet({ pos }: { pos: 'top' | 'bottom' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 18 18"
      className={`absolute left-0 block h-[18px] w-[18px] ${
        pos === 'top' ? 'bottom-[calc(100%-1px)]' : 'top-[calc(100%-1px)]'
      }`}
    >
      <path d={pos === 'top' ? 'M0 0V18H18A18 18 0 0 1 0 0Z' : 'M0 18V0H18A18 18 0 0 0 0 18Z'} fill={CREAM} />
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
          : 'bg-[#ebe0cb] text-ink/55 hover:bg-[#e4d7bd] hover:text-ink'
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

// Left rail that grows out of the wall: stepped pills, then a deep curve that sweeps
// down into the bottom edge. Desktop only, like the header notch.
export default function SideRail() {
  const [page, setPage] = useState('home')
  const [mode, setMode] = useState<'light' | 'dark'>('light')

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none absolute bottom-0 left-0 top-[92px] z-20 hidden animate-slide flex-col justify-between xl:flex"
      style={{ animationDelay: '0.5s' }}
    >
      {/* Pill 1: pages */}
      <div className="pointer-events-auto relative flex w-20 flex-col items-center gap-2 rounded-r-[32px] bg-[#f5eee0] py-3">
        <Fillet pos="top" />
        {nav.map(({ id, label, icon }) => (
          <Round key={id} icon={icon} label={label} active={page === id} onClick={() => setPage(id)} />
        ))}
        <Fillet pos="bottom" />
      </div>

      <div className="flex flex-col">
        {/* Pill 2: profile + alerts */}
        <div className="pointer-events-auto relative flex w-[92px] flex-col items-center gap-2 rounded-r-[32px] bg-[#f5eee0] py-3.5">
          <Fillet pos="top" />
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
            className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full text-ink transition hover:bg-ink/10"
          >
            <Bell size={18} strokeWidth={1.9} />
          </button>
        </div>

        {/* Pill 3: settings + theme, then the sweep into the bottom edge */}
        <div className="pointer-events-auto relative flex w-[100px] flex-col items-center gap-2 rounded-tr-[32px] bg-[#f5eee0] py-3.5">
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
          viewBox="0 0 170 70"
          className="pointer-events-none -mt-px block h-[70px] w-[170px]"
        >
          <path d="M0 0H100C100 34 122 70 170 70H0Z" fill={CREAM} />
        </svg>
      </div>
    </nav>
  )
}
