import { forwardRef, type CSSProperties } from 'react'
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

  return (
    <nav
      ref={ref}
      aria-label="Sections"
      className="invisible absolute z-[61] overflow-hidden bg-[color:var(--surface)]"
    >
      <div className="absolute inset-x-0 top-4 flex flex-col items-center gap-3">
        <span
          aria-hidden
          className="absolute top-0 h-11 w-11 rounded-full bg-[color:var(--drop)] transition-transform duration-500 ease-[cubic-bezier(0.3,1.2,0.5,1)]"
          style={{ transform: `translateY(${ai * 56}px)`, opacity: 'var(--in0, 0)' }}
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

      {/* Only while the dock is still the hero's profile pill; they leave as it grows into the nav */}
      <div
        data-dock-account
        aria-hidden
        className="absolute inset-x-0 flex flex-col items-center gap-2.5"
        style={{ bottom: 'var(--pad, 8px)', transform: 'translateX(var(--nudge, 2px))', opacity: 'var(--acct, 1)' }}
      >
        <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a2693c] to-[#5b3720] text-[#f5eee0] ring-[3px] ring-white">
          <User size={20} strokeWidth={2} />
        </span>
        <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[color:var(--surface2)] text-ink/60">
          <Bell size={18} strokeWidth={1.9} />
        </span>
        <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[color:var(--surface2)] text-ink/60">
          <Settings size={18} strokeWidth={1.9} />
        </span>
      </div>
    </nav>
  )
})

export default StoryDock
