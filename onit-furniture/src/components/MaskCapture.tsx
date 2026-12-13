import { forwardRef, useImperativeHandle, useRef } from 'react'
import hero from '../assets/hero-chair-night.webp'

export type MaskCaptureHandle = {
  /**
   * CapCut-style mask: the whole page goes dark around a rounded window that starts as the full
   * screen and shrinks onto the chair, snaps a "screenshot", then carries the chair (still inside
   * the mask) over to the cart icon. Rects are in viewport pixels.
   */
  play: (o: { frame: DOMRect; target: DOMRect; onLand?: () => void }) => Promise<void>
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

// Timeline in ms
const T_SHRINK = 850
const T_HOLD = 80
const T_SNAP = 330
const T_CARRY = 900
const T_FADE = 560
const DIM = 0.74

const MaskCapture = forwardRef<MaskCaptureHandle>(function MaskCapture(_, ref) {
  const winRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const running = useRef(false)

  useImperativeHandle(ref, () => ({
    play: async ({ frame, target, onLand }) => {
      const win = winRef.current
      const img = imgRef.current
      const flash = flashRef.current
      if (!win || !img || !flash || running.current) return
      running.current = true

      win.style.display = 'block'
      if (!img.naturalWidth) await img.decode().catch(() => undefined)

      // Where the photo sits on screen (object-cover, 65% 50%) and where the chair is in it
      const sc = Math.max(frame.width / img.naturalWidth, frame.height / img.naturalHeight)
      const iw = img.naturalWidth * sc
      const ih = img.naturalHeight * sc
      const ox = frame.left + (frame.width - iw) * 0.65
      const oy = frame.top + (frame.height - ih) * 0.5
      // The chair's box measured on the photo itself (fractions of the image, with a little air
      // around it), so the mask hugs the whole chair on any screen size instead of a fixed spot.
      const CHAIR = { l: 0.425, r: 0.905, t: 0.18, b: 0.93 }
      const pad = 8
      const minX = Math.max(frame.left, ox + CHAIR.l * iw)
      const maxX = Math.min(frame.right, ox + CHAIR.r * iw)
      const minY = Math.max(frame.top, oy + CHAIR.t * ih)
      const maxY = Math.min(frame.bottom, oy + CHAIR.b * ih)
      const cx = Math.max(frame.left + pad, minX)
      const cy = Math.max(frame.top + pad, minY)
      const cw = Math.min(frame.right - pad, maxX) - cx
      const ch = Math.min(frame.bottom - pad, maxY) - cy
      const c0x = cx + cw / 2 - ox // image pixel at the centre of the chair crop
      const c0y = cy + ch / 2 - oy

      const S = { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight, r: 0 }
      const C = { x: cx, y: cy, w: cw, h: ch, r: 40 }
      const tcx = target.left + target.width / 2
      const tcy = target.top + target.height / 2

      const draw = (
        x: number,
        y: number,
        w: number,
        h: number,
        r: number,
        dim: number,
        ring: number,
        snap: number,
        flashA: number,
      ) => {
        win.style.left = `${x}px`
        win.style.top = `${y}px`
        win.style.width = `${w}px`
        win.style.height = `${h}px`
        win.style.borderRadius = `${Math.min(r, Math.min(w, h) / 2)}px`
        win.style.boxShadow = `0 0 0 2px rgba(255,255,255,${ring}), 0 0 0 300vmax rgba(8,4,2,${dim})`
        // The captured chair, kept "cover"-fitted inside the window as it changes shape
        const s = Math.max(w / cw, h / ch)
        img.style.width = `${iw * s}px`
        img.style.height = `${ih * s}px`
        img.style.left = `${w / 2 - c0x * s}px`
        img.style.top = `${h / 2 - c0y * s}px`
        img.style.opacity = `${snap}`
        flash.style.opacity = `${flashA}`
      }

      const tSnap = T_SHRINK + T_HOLD
      const tCarry = tSnap + T_SNAP
      const tLand = tCarry + T_CARRY
      const tEnd = tLand + T_FADE
      let landed = false

      await new Promise<void>((resolve) => {
        const t0 = performance.now()
        const frameFn = (now: number) => {
          const t = now - t0

          if (t < tSnap) {
            // 1. The screen shrinks onto the chair; everything outside goes dark
            const p = easeIO(clamp01(t / T_SHRINK))
            const ring = clamp01((p - 0.5) / 0.5) * 0.9
            draw(lerp(S.x, C.x, p), lerp(S.y, C.y, p), lerp(S.w, C.w, p), lerp(S.h, C.h, p), lerp(S.r, C.r, p), DIM, ring, 0, 0)
          } else if (t < tCarry) {
            // 2. Screenshot: flash, a small snap, and the chair is captured inside the mask
            const u = clamp01((t - tSnap) / T_SNAP)
            const g = Math.sin(Math.PI * u) * 0.03
            const w = C.w * (1 + g)
            const h = C.h * (1 + g)
            draw(C.x - (w - C.w) / 2, C.y - (h - C.h) / 2, w, h, C.r, DIM, 0.9, 1, 0.95 * (1 - easeOut(u)))
          } else if (t < tLand) {
            // 3. The mask, with the chair in it, is carried to the cart icon
            const u = clamp01((t - tCarry) / T_CARRY)
            const p = easeIO(u)
            const w = lerp(C.w, target.width, p)
            const h = lerp(C.h, target.height, p)
            const mx = lerp(C.x + C.w / 2, tcx, p)
            const my = lerp(C.y + C.h / 2, tcy, p) - Math.sin(Math.PI * p) * 70
            draw(mx - w / 2, my - h / 2, w, h, lerp(C.r, target.height / 2, p), DIM, 0.9, 1, 0)
          } else {
            // 4. Landed: the chair melts into the cart and the page lights back up
            if (!landed) {
              landed = true
              onLand?.()
            }
            const u = clamp01((t - tLand) / T_FADE)
            const snap = 1 - easeOut(clamp01(u / 0.45))
            const dim = DIM * (1 - easeIO(clamp01((u - 0.2) / 0.8)))
            const ring = 0.9 * (1 - easeOut(clamp01(u / 0.5)))
            draw(target.left, target.top, target.width, target.height, target.height / 2, dim, ring, snap, 0)
          }

          if (t < tEnd) requestAnimationFrame(frameFn)
          else resolve()
        }
        requestAnimationFrame(frameFn)
      })

      win.style.display = 'none'
      running.current = false
    },
  }))

  return (
    <div
      ref={winRef}
      aria-hidden
      className="pointer-events-none fixed z-[80] hidden overflow-hidden"
      style={{ display: 'none' }}
    >
      <img
        ref={imgRef}
        src={hero}
        alt=""
        draggable={false}
        className="absolute max-w-none select-none opacity-0"
      />
      <div ref={flashRef} className="absolute inset-0 bg-white opacity-0" />
    </div>
  )
})

export default MaskCapture
