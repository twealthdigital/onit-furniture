import { ArrowUpRight } from 'lucide-react'
import hero from '../assets/hero-chair.webp'
import night from '../assets/hero-chair-night.webp'

// Round crops taken from the hero photo (chair, plant, flowers)
const thumbs = [
  { pos: '74% 50%', label: 'Armchair' },
  { pos: '4% 30%', label: 'Planter' },
  { pos: '100% 9%', label: 'Accent decor' },
]

// Concave corner that melts the card's foot into the bottom edge
function Foot({ side }: { side: 'l' | 'r' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 36 36"
      className={`absolute bottom-0 block h-9 w-9 ${
        side === 'l' ? 'right-[calc(100%-1px)]' : 'left-[calc(100%-1px)] [transform:scaleX(-1)]'
      }`}
    >
      <path d="M36 0V36H0A36 36 0 0 0 36 0Z" className="fill-cream" />
    </svg>
  )
}

// Bottom-left card, sits beside the rail. Its width follows where the chair starts.
export default function InfoCard() {
  return (
    <aside
      className="absolute bottom-0 left-[132px] z-20 hidden animate-rise xl:block"
      style={{
        width: 'min(518px, calc(min(43.8vw, 65vw - 37.7vh) - 156px))',
        animationDelay: '0.65s',
      }}
    >
            <Foot side="r" />
      <div className="rounded-t-[64px] rounded-bl-[78px] bg-cream px-[clamp(1.4rem,2vw,2.2rem)] pb-[clamp(1.3rem,1.9vw,2.1rem)] pt-[clamp(1.3rem,1.9vw,2.1rem)]">
        <h2 className="text-[clamp(1.05rem,1.25vw,1.45rem)] font-bold tracking-[-0.01em] text-ink">
          Find The Perfect Piece
        </h2>
        <p className="mt-2 max-w-[30em] text-[clamp(0.75rem,0.85vw,0.95rem)] font-medium leading-snug text-ink/65">
          Our collection brings you handcrafted furniture made for comfort, style and everyday
          living, at fair prices.
        </p>

        <div className="mt-[clamp(0.9rem,1.4vw,1.6rem)] flex items-end justify-between gap-4">
          <div className="leading-none">
            <div className="text-[clamp(2.2rem,3.1vw,3.6rem)] font-extrabold tracking-[-0.03em] text-ink">
              10K+
            </div>
            <div className="mt-1 text-[clamp(0.75rem,0.85vw,0.95rem)] font-medium text-ink/65">
              Pieces
            </div>
          </div>

          <div className="flex items-center">
            <div className="flex">
              {thumbs.map((t, i) => (
                <span
                  key={t.label}
                  role="img"
                  aria-label={t.label}
                  className={`relative block h-[clamp(2.4rem,3vw,3.4rem)] w-[clamp(2.4rem,3vw,3.4rem)] overflow-hidden rounded-full ring-[3px] ring-cream ${
                    i ? '-ml-3' : ''
                  }`}
                >
                  <span
                    className="absolute inset-0"
                    style={{
                      backgroundImage: `url(${hero})`,
                      backgroundSize: '350% auto',
                      backgroundPosition: t.pos,
                    }}
                  />
                  <span
                    className="absolute inset-0 opacity-0 transition-opacity duration-700 dark:opacity-100"
                    style={{
                      backgroundImage: `url(${night})`,
                      backgroundSize: '350% auto',
                      backgroundPosition: t.pos,
                    }}
                  />
                </span>
              ))}
            </div>
            <a
              href="#shop"
              aria-label="Browse the collection"
              className="-ml-1 grid h-[clamp(2.4rem,3vw,3.4rem)] w-[clamp(2.4rem,3vw,3.4rem)] place-items-center rounded-full bg-hi text-ink shadow-[0_8px_18px_-8px_rgba(47,29,16,0.5)] transition hover:scale-105"
            >
              <ArrowUpRight size={20} strokeWidth={2.2} />
            </a>
          </div>
        </div>
      </div>
    </aside>
  )
}
