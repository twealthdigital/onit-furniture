import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, Check, MoveHorizontal } from 'lucide-react'
import { FRAMES, frameStyle, pieces, type Piece } from '../pieces'

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`
const wrap = (n: number) => ((n % FRAMES) + FRAMES) % FRAMES

// Drag sideways (mouse or finger) to turn a piece. `dragged` lets a card ignore the click that
// ends a drag.
function useTurn(turn: (steps: number) => void) {
  const last = useRef<number | null>(null)
  const dragged = useRef(false)
  return {
    dragged,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        last.current = e.clientX
        dragged.current = false
      },
      onPointerMove: (e: PointerEvent) => {
        if (last.current === null || !(e.buttons & 1)) return
        const steps = Math.trunc((e.clientX - last.current) / 9)
        if (!steps) return
        if (!dragged.current) (e.currentTarget as Element).setPointerCapture(e.pointerId)
        dragged.current = true
        last.current += steps * 9
        turn(steps)
      },
      onPointerUp: () => (last.current = null),
    },
  }
}

function Card({
  piece,
  index,
  frame,
  selected,
  onSelect,
  onTurn,
}: {
  piece: Piece
  index: number
  frame: number
  selected: boolean
  onSelect: () => void
  onTurn: (steps: number) => void
}) {
  const { dragged, handlers } = useTurn(onTurn)
  return (
    <div className="story-item min-w-[138px] flex-1" style={{ transitionDelay: `${0.12 + index * 0.09}s` }}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Show ${piece.title}`}
        data-fx="subtle"
        onClick={() => !dragged.current && onSelect()}
        {...handlers}
        className={`group flex h-full w-full cursor-grab touch-pan-y select-none flex-col overflow-hidden rounded-[26px] p-[clamp(0.7rem,1.1cqw,1.2rem)] text-left text-ink transition duration-500 hover:-translate-y-2 active:cursor-grabbing ${
          selected ? 'bg-gradient-to-b from-[#f5eee0] to-[#dccdb0]' : 'bg-gradient-to-b from-white to-[#e4dccd]'
        }`}
      >
        <span className="flex items-start justify-between">
          <span className="text-[clamp(1.1rem,1.6cqw,1.8rem)] font-extrabold leading-none tracking-[-0.03em]">
            {piece.name}
          </span>
          <span className="text-[11px] font-semibold text-ink/45">0{index + 1}</span>
        </span>
        <span className="mt-1.5 text-[clamp(0.68rem,0.78cqw,0.85rem)] font-medium leading-snug text-ink/60">
          {piece.blurb}
        </span>
        <span className="relative my-2 block min-h-0 flex-1 [container-type:size]">
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 block aspect-[6/7] w-[min(135cqw,96cqh)] max-w-none -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 group-hover:scale-105"
            style={frameStyle(piece.sheet, frame)}
          />
        </span>
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center self-center rounded-full text-[#f5eee0] transition duration-300 group-hover:rotate-45 ${
            selected ? 'bg-[#621c10]' : 'bg-[#2f1d10]'
          }`}
        >
          <ArrowUpRight size={17} strokeWidth={2.3} />
        </span>
      </button>
    </div>
  )
}

// Section two: "new collection". Pick a card to put that piece in the spotlight.
export default function Collection({ onAdd }: { onAdd: (piece: Piece) => void }) {
  const [current, setCurrent] = useState(0)
  const [frames, setFrames] = useState<number[]>(() => pieces.map(() => 0))
  const [added, setAdded] = useState<string | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const turn = (i: number) => (steps: number) =>
    setFrames((f) => f.map((v, k) => (k === i ? wrap(v + steps) : v)))
  const piece = pieces[current]
  const stage = useTurn(turn(current))

  return (
    <section
      id="collection"
      aria-label="New collection"
      className="story-collection absolute inset-0 z-[25] flex flex-col px-5 pb-4 pt-[216px] text-[#f5eee0] sm:px-8 sm:pt-[170px] xl:pb-6 xl:pl-[124px] xl:pr-8 xl:pt-[88px]"
    >
      <div className="story-item">
        <h2 className="text-[clamp(2.6rem,min(9cqw,15vh),9rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
          new collection
        </h2>
        <p className="mt-2 text-[clamp(0.8rem,1cqw,1rem)] font-medium text-[#f5eee0]/55">
          Four pieces. Drag to turn them around.
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 pt-3 xl:flex-row xl:gap-8">
        {/* The spotlight */}
        <div className="story-item flex min-h-0 flex-1 flex-col xl:flex-none xl:basis-[36%]" style={{ transitionDelay: '0.06s' }}>
          <div
            {...stage.handlers}
            tabIndex={0}
            role="img"
            aria-label={`${piece.title}. Use the left and right arrow keys to turn it.`}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') turn(current)(-1)
              if (e.key === 'ArrowRight') turn(current)(1)
            }}
            className="relative min-h-0 flex-1 [container-type:size] cursor-grab touch-pan-y select-none rounded-[32px] outline-none focus-visible:ring-2 focus-visible:ring-[#f5eee0]/40 active:cursor-grabbing"
            style={{ background: 'radial-gradient(closest-side, rgba(255,214,160,0.2), rgba(255,214,160,0) 100%)' }}
          >
            <span
              key={piece.id}
              aria-hidden
              className="absolute inset-0 m-auto block aspect-[6/7] h-fit w-[min(100cqw,85.7cqh)] animate-pop"
              style={frameStyle(piece.sheet, frames[current])}
            />
            <MoveHorizontal aria-hidden size={18} className="absolute bottom-1 right-2 text-[#f5eee0]/40" />
          </div>
          <div className="flex items-end justify-between gap-3 xl:block">
            <div className="min-w-0">
              <h3 className="text-[clamp(1.05rem,1.5cqw,1.6rem)] font-bold tracking-[-0.02em]">{piece.title}</h3>
              <p className="mt-0.5 text-[clamp(0.7rem,0.8cqw,0.85rem)] font-medium text-[#f5eee0]/55">{piece.specs}</p>
              <p className="mt-1.5 text-[clamp(1.1rem,1.5cqw,1.5rem)] font-extrabold tracking-[-0.02em]">
                {naira(piece.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onAdd(piece)
                setAdded(piece.id)
                window.clearTimeout(timer.current)
                timer.current = window.setTimeout(() => setAdded(null), 1600)
              }}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#f5eee0] px-6 text-[14px] font-bold text-ink transition hover:bg-white xl:mt-3"
            >
              {added === piece.id && <Check size={16} strokeWidth={2.6} />}
              {added === piece.id ? 'Added' : 'Add to bag'}
            </button>
          </div>
        </div>

        {/* The four cards */}
        <div className="flex h-[38%] shrink-0 items-stretch gap-3 overflow-x-auto pt-2 [scrollbar-width:none] xl:h-full xl:min-w-0 xl:flex-1 xl:shrink xl:max-h-[62vh] xl:self-end xl:gap-[1cqw] xl:overflow-visible">
          {pieces.map((p, i) => (
            <Card
              key={p.id}
              piece={p}
              index={i}
              frame={frames[i]}
              selected={i === current}
              onSelect={() => setCurrent(i)}
              onTurn={turn(i)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
