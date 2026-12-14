import { forwardRef, useState, type CSSProperties } from 'react'
import { Bell, House, LayoutGrid, Search, Settings, Sofa, Store, User } from 'lucide-react'
import { scrollToStory } from '../scrollStory'
import { views, type View } from '../views'

const nav = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'collections', label: 'Collections', icon: Sofa },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'shop', label: 'Shop', icon: Store },
]

const quiet =
  'grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[color:var(--surface2)] text-ink/60 transition hover:bg-[color:var(--hover)] hover:text-ink'

// The side container of the next section. It starts exactly where the hero's profile pill is,
// comes down as its own pill, grows taller, and the four page icons slide in above the account
// icons. useScrollStory sets its size and the --in0…3 values every frame.
type Props = { onView?: (view: View | null) => void }

const StoryDock = forwardRef<HTMLElement, Props>(function StoryDock({ onView }, ref) {
  const [active, setActive] = useState('collections')

  const press = (id: string) => {
    if (id === 'home') {
      onView?.(null)
      return scrollToStory(0)
    }
    if (id === 'search') {
      onView?.(null)
      // Back up to the hero, then open the search bar there
      return scrollToStory(0, () =>
        window.setTimeout(
          () => document.querySelector<HTMLButtonElement>('[data-rail-box] [aria-label="Search"]')?.click(),
          700,
        ),
      )
    }
    setActive(id)
    if (views.includes(id)) onView?.(id as View)
  }

  const ai = nav.findIndex((n) => n.id === active)

  return (
    <nav
      ref={ref}
      aria-label="Collection"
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
        <span aria-hidden className="mt-1 h-px w-8 bg-ink/15" style={{ opacity: 'var(--in4, 0)' }} />
      </div>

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
