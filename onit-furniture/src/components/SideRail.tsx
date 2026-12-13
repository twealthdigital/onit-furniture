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
          ? 'bg-hi text-ink shadow-[0_6px_14px_-6px_rgba(47,29,16,0.45)]'
          : 'bg-cream text-ink/60 shadow-[0_6px_14px_-8px_rgba(47,29,16,0.5)] hover:bg-hi hover:text-ink'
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
export default function SideRail({
  mode,
  setMode,
}: {
  mode: 'light' | 'dark'
  setMode: (mode: 'light' | 'dark') => void
}) {
  const [page, setPage] = useState('home')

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
          <div className="flex flex-col items-center gap-2 rounded-full bg-cream p-2 shadow-[0_12px_26px_-12px_rgba(47,29,16,0.6)]">
            <button
              type="button"
              aria-label="Profile"
              className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a2693c] to-[#5b3720] text-[#f5eee0] ring-[3px] ring-hi transition hover:brightness-110"
            >
              <User size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-cream2 text-ink/60 transition hover:bg-hi hover:text-ink"
            >
              <Bell size={18} strokeWidth={1.9} />
            </button>
          </div>
        </div>

        {/* Pill 3: settings + theme, then the sweep into the bottom edge */}
        <div className="pointer-events-auto relative flex w-[100px] flex-col items-center gap-2 rounded-t-[48px] bg-cream py-3.5">
          <Round icon={Settings} label="Settings" />
          <div className="relative flex flex-col gap-1 rounded-full bg-cream2 p-1">
            {(
              [
                ['dark', Moon, 'Dark mode'],
                ['light', Sun, 'Light mode'],
              ] as const
            ).map(([target, Icon, label]) => (
              <button
                key={target}
                type="button"
                aria-label={label}
                aria-pressed={mode === target}
                onClick={() => setMode(target)}
                className={`group relative grid h-[38px] w-[38px] place-items-center rounded-full ${
                  mode === target ? 'text-ink' : 'text-ink/60 hover:text-ink'
                }`}
              >
                {/* Resting circle under each icon; the knob glides over it */}
                <span
                  aria-hidden
                  className={`absolute inset-0 rounded-full bg-cream shadow-[0_6px_14px_-8px_rgba(47,29,16,0.5)] ${
                    mode === target ? 'opacity-0' : 'group-hover:bg-hi'
                  }`}
                />
                <Icon size={18} strokeWidth={mode === target ? 2.3 : 1.9} className="relative z-20" />
              </button>
            ))}
            {/* One highlight circle that glides between moon and sun */}
            <span
              aria-hidden
              className="theme-knob pointer-events-none absolute left-1 top-1 z-10 h-[38px] w-[38px] rounded-full bg-hi shadow-[0_6px_14px_-6px_rgba(47,29,16,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ transform: `translateY(${mode === 'dark' ? 0 : 42}px)` }}
            />
          </div>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 210 78"
          className="pointer-events-none -mt-px block h-[78px] w-[210px]"
        >
          <path d="M0 0H100A110 78 0 0 0 210 78H0Z" className="fill-cream" />
        </svg>
      </div>
    </nav>
  )
}
