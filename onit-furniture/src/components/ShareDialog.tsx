import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check, Copy, Facebook, Mail, MessageCircle, Send, Share2, Twitter, X } from 'lucide-react'
import hero from '../assets/hero-chair-night.webp'

// Must match the exit animation length in index.css
const EXIT_MS = 400

// Chair box on the photo (fractions of the image), used for the thumbnail crop
const BOX = { l: 0.425, w: 0.48, t: 0.18, h: 0.75 }

const TITLE = 'Aria Lounge Chair'
const PRICE = '₦485,000'

const glassButton =
  'grid place-items-center rounded-full bg-white/40 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.9),inset_0_-5px_9px_rgba(255,255,255,0.28),0_6px_14px_-8px_rgba(47,29,16,0.55)] ring-1 ring-white/60 transition group-hover:scale-105 group-hover:bg-white/75'

function Target({
  label,
  href,
  onClick,
  children,
}: {
  label: string
  href?: string
  onClick?: () => void
  children: ReactNode
}) {
  const inner = (
    <>
      <span className={`${glassButton} h-14 w-14`}>{children}</span>
      <span className="text-[11.5px] font-semibold text-ink/75">{label}</span>
    </>
  )
  const cls = 'group flex flex-col items-center gap-1.5'
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`Share on ${label}`}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls} aria-label={label}>
      {inner}
    </button>
  )
}

// Liquid-glass share sheet. It pops out of the middle of the screen with a small bounce while the
// page behind it blurs and dims, and it eases back out the same way.
export default function ShareDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const [copied, setCopied] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      setMounted(true)
      setClosing(false)
      return
    }
    setClosing(true)
    const t = window.setTimeout(() => {
      setMounted(false)
      setClosing(false)
      setCopied(false)
    }, EXIT_MS)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!mounted) return null

  const url = window.location.href
  const text = `Check out the ${TITLE} (${PRICE}) at Onit Furniture`
  const enc = encodeURIComponent
  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator
  const state = closing ? 'out' : 'in'

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // Older browsers / blocked clipboard: fall back to a hidden textarea
      const ta = document.createElement('textarea')
      ta.value = url
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        /* nothing else to try */
      }
      ta.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title: TITLE, text, url })
    } catch {
      /* share sheet dismissed */
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[120] grid place-items-center p-5">
      {/* Blurs and dims everything behind the dialog */}
      <div className="share-backdrop absolute inset-0" data-state={state} onClick={onClose} aria-hidden />

      {/* Wrapper animates transform only; the glass layers fade on their own so the blur stays on */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Share ${TITLE}`}
        tabIndex={-1}
        data-state={state}
        className="share-panel relative w-[min(92vw,400px)] text-ink outline-none"
      >
        {/* Liquid glass body */}
        <div
          aria-hidden
          className="share-fade absolute inset-0 rounded-[40px] bg-[#fff7ea]/35 shadow-[0_30px_70px_-24px_rgba(20,10,4,0.65),inset_0_2px_2px_rgba(255,255,255,0.85),inset_0_-10px_22px_rgba(255,255,255,0.18)] ring-1 ring-white/60 backdrop-blur-[22px] backdrop-brightness-105 backdrop-saturate-[1.35]"
          data-state={state}
        />
        <div
          aria-hidden
          className="share-fade pointer-events-none absolute inset-0 rounded-[40px] bg-gradient-to-br from-white/45 via-white/[0.04] to-white/20"
          data-state={state}
        />

        <div className="share-fade relative p-6" data-state={state}>
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-extrabold tracking-[-0.02em]">Share this piece</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={`${glassButton} h-10 w-10 hover:scale-105 hover:bg-white/75`}
            >
              <X size={18} strokeWidth={2.4} />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-[26px] bg-white/35 p-2.5 ring-1 ring-white/50">
            <div
              aria-hidden
              className="h-[64px] w-[74px] shrink-0 rounded-[18px] bg-[#2a1a10]"
              style={{
                backgroundImage: `url(${hero})`,
                backgroundSize: `${100 / BOX.w}% auto`,
                backgroundPosition: `${(BOX.l / (1 - BOX.w)) * 100}% ${(BOX.t / (1 - BOX.h)) * 100}%`,
                backgroundRepeat: 'no-repeat',
              }}
            />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold leading-tight">{TITLE}</p>
              <p className="mt-0.5 text-[12px] font-medium text-ink/65">Living room collection</p>
              <p className="mt-0.5 text-[15px] font-extrabold tracking-[-0.02em]">{PRICE}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-between gap-y-4">
            <Target label="WhatsApp" href={`https://wa.me/?text=${enc(`${text} ${url}`)}`}>
              <MessageCircle size={22} />
            </Target>
            <Target label="Facebook" href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}>
              <Facebook size={22} />
            </Target>
            <Target label="X" href={`https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`}>
              <Twitter size={22} />
            </Target>
            <Target label="Telegram" href={`https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`}>
              <Send size={22} />
            </Target>
            <Target label="Email" href={`mailto:?subject=${enc(TITLE)}&body=${enc(`${text}\n${url}`)}`}>
              <Mail size={22} />
            </Target>
            {canNativeShare && (
              <Target label="More" onClick={nativeShare}>
                <Share2 size={22} />
              </Target>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-full bg-white/40 p-1.5 pl-4 ring-1 ring-white/55">
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink/70">{url}</span>
            <button
              type="button"
              onClick={copy}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#2f1d10] px-4 text-[13px] font-bold text-[#f5eee0] shadow-[0_8px_18px_-8px_rgba(20,10,4,0.8)] transition hover:brightness-125"
            >
              {copied ? <Check size={16} strokeWidth={2.6} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
