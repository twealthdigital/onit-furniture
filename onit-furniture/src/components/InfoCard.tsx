import { ArrowUpRight } from 'lucide-react'
import hero from '../assets/hero-chair-night.webp'

const CREAM = '#f5eee0'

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
      <path d="M36 0V36H0A36 36 0 0 0 36 0Z" style={{ fill: `var(--cream, ${CREAM})` }} />
    </svg>
  )
}

// Bottom-left card, sits beside the rail. Its width follows where the chair starts.
export default function InfoCard() {
  return (
    <aside
      data-info-card
      className="absolute bottom-0 left-[114px] z-20 hidden animate-rise xl:block"
      style={{
        width: 'min(518px, calc(min(43.8cqw, 65cqw - 37.7vh) - 138px))',
        animationDelay: '0.65s',
        animationFillMode: 'backwards',
        opacity: 'calc(1 - var(--cardgone, 0))',
      }}
    >
            <Foot side="r" />
      <div className="rounded-t-[56px] rounded-bl-[64px] bg-[var(--cream,#f5eee0)] px-[clamp(1.6rem,2.4cqw,2.6rem)] pb-[clamp(1.6rem,2.3cqw,2.5rem)] pt-[clamp(1.2rem,1.7cqw,1.9rem)]">
        <div style={{ opacity: 'calc(1 - var(--cardfade, 0))' }}>
        <h2 className="text-[clamp(0.95rem,1.08cqw,1.3rem)] font-bold tracking-[-0.01em] text-ink">
          Find The Perfect Piece
        </h2>
        <p className="mt-1.5 max-w-[30em] text-[clamp(0.7rem,0.76cqw,0.88rem)] font-medium leading-snug text-ink/65">
          Our collection brings you handcrafted furniture made for comfort, style and everyday
          living, at fair prices.
        </p>

        <div className="mt-[clamp(0.8rem,1.2cqw,1.4rem)] flex items-end justify-between gap-4">
          <div className="leading-none">
            <div className="text-[clamp(1.9rem,2.5cqw,3rem)] font-extrabold tracking-[-0.03em] text-ink">
              10K+
            </div>
            <div className="mt-1.5 text-[clamp(0.7rem,0.76cqw,0.88rem)] font-medium text-ink/65">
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
                  className={`block h-[clamp(2.1rem,2.5cqw,3rem)] w-[clamp(2.1rem,2.5cqw,3rem)] rounded-full ring-[3px] ring-[#f5eee0] ${
                    i ? '-ml-3' : ''
                  }`}
                  style={{
                    backgroundImage: `url(${hero})`,
                    backgroundSize: '350% auto',
                    backgroundPosition: t.pos,
                  }}
                />
              ))}
            </div>
            <a
              href="#shop"
              aria-label="Browse the collection"
              data-fx="full"
              className="-ml-1 grid h-[clamp(2.1rem,2.5cqw,3rem)] w-[clamp(2.1rem,2.5cqw,3rem)] place-items-center rounded-full bg-white text-ink shadow-[0_8px_18px_-8px_rgba(47,29,16,0.5)] transition hover:scale-105"
            >
              <ArrowUpRight size={18} strokeWidth={2.2} />
            </a>
          </div>
        </div>
        </div>
      </div>
    </aside>
  )
}
