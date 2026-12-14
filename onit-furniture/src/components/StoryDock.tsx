import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Bell, House, LayoutGrid, Search, Settings, Sofa, Store, User } from 'lucide-react'
import { scrollToStory } from '../scrollStory'
import type { View } from '../views'

const nav = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'collections', label: 'Collections', icon: Sofa },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'shop', label: 'Shop', icon: Store },
]

const quiet =
  'grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[color:var(--surface2)] text-ink/60 transition hover:bg-[color:var(--hover)] hover:text-ink'

// The side container of the sections. It starts exactly where the hero's profile pill is, comes
// down as its own pill, grows taller, and the five page icons slide in (home, search, collections,
// categories, shop). useScrollStory sets its size and the --in0…4 values every frame.
// `active` follows the scroll: the section the page is on right now.
type Props = { active: View; onView?: (view: View | null) => void }

const StoryDock = forwardRef<HTMLElement, Props>(function StoryDock({ active, onView }, ref) {
  const press = (id: string) => {
    if (id === 'home') return onView?.(null)
    if (id === 'search') {
      // Back up to the hero, then open the search bar there
      return scrollToStory(0, () =>
        window.setTimeout(
          () => document.querySelector<HTMLButtonElement>('[data-rail-box] [aria-label="Search"]')?.click(),
          700,
        ),
      )
    }
    onView?.(id as View)
  }

  const ai = nav.findIndex((n) => n.id === active)

  // Liquid drop: when the active icon changes, the edge that leads the way moves first and the
  // trailing edge follows a beat later, so the drop stretches between icons and squeezes back
  const prev = useRef(ai)
  const [travel, setTravel] = useState<'up' | 'down' | null>(null)
  useEffect(() => {
    if (prev.current === ai) return
    setTravel(ai > prev.current ? 'down' : 'up')
    prev.current = ai
    const t = window.setTimeout(() => setTravel(null), 600)
    return () => window.clearTimeout(t)
  }, [ai])
  const lead = '230ms cubic-bezier(0.3,1.15,0.5,1)'
  const trail = '330ms cubic-bezier(0.3,1.15,0.5,1) 60ms'
  const norm = '300ms cubic-bezier(0.3,1.2,0.5,1)'

  return (
    <nav
      ref={ref}
      aria-label="Sections"
      className="invisible absolute z-[61] overflow-hidden bg-[color:var(--surface)]"
    >
      <div className="absolute inset-x-0 top-4 flex flex-col items-center gap-3">
        <span
          aria-hidden
          className="absolute left-1/2 -ml-[22px] w-11 rounded-full bg-[color:var(--drop)]"
          style={{
            top: ai * 56,
            bottom: (nav.length - 1 - ai) * 56,
            opacity: 'var(--in0, 0)',
            transform: `scaleX(${travel ? 0.88 : 1})`,
            transition: `top ${travel === 'down' ? trail : travel === 'up' ? lead : norm}, bottom ${
              travel === 'down' ? lead : travel === 'up' ? trail : norm
            }, transform 200ms ease`,
          }}
        />
        {nav.map(({ id, label, icon: Icon }, i) => (
          <div
            key={id}
            style={
              {
                opacity: `var(--in${i}, 0)`,
                transform: `translateX(calc((1 - var(--in${i}, 0)) * -76px))`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              aria-label={label}
              aria-pressed={active === id}
              onClick={() => press(id)}
              className={`relative grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 ${
                active === id ? 'text-[color:var(--ondrop)]' : 'text-ink/60 hover:bg-[color:var(--surface2)] hover:text-ink'
              }`}
            >
              <Icon size={18} strokeWidth={active === id ? 2.3 : 1.9} />
            </button>
          </div>
        ))}
      </div>

      <span aria-hidden className="absolute left-1/2 h-px w-8 -translate-x-1/2 bg-ink/15" style={{ top: 16 + 268 + 8, opacity: 'var(--in4, 0)' }} />

      {/* Profile, notifications and settings stay on every page */}
      <div
        data-dock-account
        className="absolute inset-x-0 flex flex-col items-center gap-2.5"
        style={{ bottom: 'var(--pad, 8px)', transform: 'translateX(var(--nudge, 2px))' }}
      >
        <button
          type="button"
          aria-label="Profile"
          className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a2693c] to-[#5b3720] text-[#f5eee0] ring-[3px] ring-white transition hover:brightness-110"
        >
          <User size={20} strokeWidth={2} />
        </button>
        <button type="button" aria-label="Notifications" className={quiet}>
          <Bell size={18} strokeWidth={1.9} />
        </button>
        <button type="button" aria-label="Settings" className={quiet}>
          <Settings size={18} strokeWidth={1.9} />
        </button>
      </div>
    </nav>
  )
})

export default StoryDock
