import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check, type LucideIcon } from 'lucide-react'

type Props = {
  icon: LucideIcon
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  align?: 'left' | 'center' | 'right'
}

const alignClass = {
  left: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  right: 'right-0',
}

export default function FilterDropdown({
  icon: Icon,
  label,
  options,
  value,
  onChange,
  align = 'left',
}: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        data-fx="subtle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-start gap-2 rounded-2xl px-2.5 py-1.5 text-left transition hover:bg-white/50"
      >
        <Icon size={16} strokeWidth={1.8} className="mt-[2px] hidden shrink-0 text-ink sm:block" />
        <span className="flex flex-col leading-tight">
          <span className="text-[12.5px] font-medium text-ink/60">{label}</span>
          <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.005em] text-ink sm:text-[16.5px]">
            {value}
          </span>
        </span>
        <ChevronDown
          size={16}
          strokeWidth={2.1}
          className={`mb-[1px] ml-1.5 shrink-0 self-end text-ink transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute top-[calc(100%+14px)] z-50 min-w-[220px] animate-pop rounded-3xl bg-[color:var(--surface)] p-2 shadow-glass ${alignClass[align]}`}
        >
          {options.map((opt) => {
            const active = opt === value
            return (
              <li key={opt} role="option" aria-selected={active}>
                <button
                  type="button"
                  data-fx="subtle"
                  onClick={() => {
                    onChange(opt)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center justify-between gap-6 rounded-2xl px-3.5 py-2.5 text-left text-[14px] font-semibold transition hover:bg-ink/10 ${
                    active ? 'bg-ink/10 text-ink' : 'text-ink/80'
                  }`}
                >
                  {opt}
                  {active && <Check size={16} strokeWidth={2.6} />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
