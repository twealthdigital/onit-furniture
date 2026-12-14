import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Bell, House, LayoutGrid, Search, Settings, Sofa, Store, User } from 'lucide-react'
import { scrollToStory } from '../scrollStory'
import type { View } from '../views'

// Dock-style wave around the hovered icon (same as the home rail): it swells and bulges out to
// the right, its neighbours follow by less and less
function wave(i: number, h: number | null) {
  const d = h === null ? 99 : i - h
  const pull = Math.exp(-(d * d) / 1.1)
  return { shift: pull * 8, scale: 1 + pull * 0.24 }
}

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
  const [hover, setHover] = useState<number | null>(null)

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
      // Stretches like liquid while the page moves from one section to the next
      style={{
        transform: 'scale(calc(1 - var(--dst, 0) * 0.08), calc(1 + var(--dst, 0) * 0.1))',
        // hands over to the side rail's own account pill on the categories / shop pages
        opacity: 'calc(1 - var(--sep, 0))',
        transformOrigin: '50% 100%',
      }}
      onMouseLeave={() => setHover(null)}
    >
      <div className="absolute inset-x-0 top-4 flex flex-col items-center gap-3">
        {(() => {
          const w = wave(ai, hover)
          const grow = 22 * (w.scale - 1)
          return (
            <span
              aria-hidden
              className="absolute left-1/2 rounded-full bg-[color:var(--drop)]"
              style={{
                marginLeft: -22 + w.shift - grow,
                width: 44 + 2 * grow,
                top: ai * 56 - grow,
                bottom: (nav.length - 1 - ai) * 56 - grow,
                opacity: `calc(var(--in0, 0) * var(--dk${ai}, 1))`,
                transform: `scaleX(${travel ? 0.88 : 1})`,
                transition: `top ${travel === 'down' ? trail : travel === 'up' ? lead : norm}, bottom ${
                  travel === 'down' ? lead : travel === 'up' ? trail : norm
                }, margin-left ${norm}, width ${norm}, transform 200ms ease`,
              }}
            />
          )
        })()}
        {nav.map(({ id, label, icon: Icon }, i) => (
          <div
            key={id}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            style={
              {
                opacity: `calc(var(--in${i}, 0) * var(--dk${i}, 1))`,
                transform: `translateX(calc((1 - var(--in${i}, 0)) * -76px + (1 - var(--dk${i}, 1)) * -76px))`,
              } as CSSProperties
            }
          >
            <div
              style={{
                transform: `translateX(${wave(i, hover).shift}px) scale(${wave(i, hover).scale})`,
                transition: 'transform 300ms cubic-bezier(0.3,1.2,0.5,1)',
              }}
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
