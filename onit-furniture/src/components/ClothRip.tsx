import { forwardRef, useImperativeHandle, useRef } from 'react'
import hero from '../assets/hero-chair-night.webp'

export type ClothRipHandle = {
  /** Rips the background off in torn strips and drags them into (x, y), in viewport pixels */
  play: (target: { x: number; y: number }) => Promise<void>
}

// Sits between the photo and the UI. While idle it is invisible. On play() the photo is
// copied into jagged strips (the "cloth") that peel away one after another and get pulled
// into the cart icon, leaving a dark underlayer that then fades back to the photo.
const ClothRip = forwardRef<ClothRipHandle>(function ClothRip(_, ref) {
  const layerRef = useRef<HTMLDivElement>(null)
  const underRef = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    play: async (target) => {
      const layer = layerRef.current
      const under = underRef.current
      if (!layer || !under) return
      const box = layer.getBoundingClientRect()
      const W = box.width
      const H = box.height
      const tx = target.x - box.left
      const ty = target.y - box.top

      const N = 7
      const U = W + H
      const steps = 16

      // Jagged tear lines running diagonally; strip k sits between line k and k + 1.
      // Strips nearest the cart (top right) go first, the tear travels toward the bottom left.
      const edges: [number, number][][] = []
      for (let k = 0; k <= N; k++) {
        const a = k === 0 ? -240 : k === N ? U + 240 : (U * k) / N
        const pts: [number, number][] = []
        for (let i = 0; i <= steps; i++) {
          const y = -120 + ((H + 240) * i) / steps
          const jitter = k === 0 || k === N ? 0 : (Math.random() - 0.5) * (U / N) * 0.5
          pts.push([W - a + y + jitter, y])
        }
        edges.push(pts)
      }

      under.style.opacity = '1'
      const wraps: HTMLDivElement[] = []
      const anims: Animation[] = []

      for (let k = 0; k < N; k++) {
        const poly = [...edges[k], ...edges[k + 1].slice().reverse()]
          .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
          .join(',')

        // Centre of this strip inside the screen: the point it shrinks around and travels from
        const u = (U * (k + 0.5)) / N
        const lo = Math.max(0, u - W)
        const hi = Math.min(H, u)
        const cy = (lo + hi) / 2
        const cx = W - u + cy

        const wrap = document.createElement('div')
        wrap.style.cssText = `position:absolute;inset:0;transform-origin:${cx}px ${cy}px;will-change:transform;filter:drop-shadow(-7px 9px 10px rgba(10,5,2,0.5));`
        const inner = document.createElement('div')
        inner.style.cssText = `position:absolute;inset:0;clip-path:polygon(${poly});background:url("${hero}") 65% 50%/cover no-repeat;`
        wrap.appendChild(inner)
        layer.appendChild(wrap)
        wraps.push(wrap)

        const dir = k % 2 ? 1 : -1
        const anim = wrap.animate(
          [
            {
              offset: 0,
              opacity: 1,
              transform: 'translate(0px,0px) rotate(0deg) skew(0deg,0deg) scale(1)',
              easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
            },
            {
              // The cloth lifts and strains against the tear before it lets go
              offset: 0.22,
              opacity: 1,
              transform: `translate(-12px,14px) rotate(${-1.2 * dir}deg) skew(${-5}deg,${2 * dir}deg) scale(1.015)`,
              easing: 'cubic-bezier(0.55, 0, 0.85, 0.35)',
            },
            {
              offset: 1,
              opacity: 0.9,
              transform: `translate(${tx - cx}px,${ty - cy}px) rotate(${38 * dir}deg) skew(-16deg,${7 * dir}deg) scale(0.03)`,
            },
          ],
          { duration: 1150, delay: k * 110, fill: 'both' },
        )
        anims.push(anim)
      }

      await Promise.all(anims.map((a) => a.finished))
      wraps.forEach((w) => w.remove())

      // Photo grows back over the bare underlayer
      const back = under.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 900,
        easing: 'ease-in-out',
        fill: 'forwards',
      })
      await back.finished
      under.style.opacity = '0'
      back.cancel()
    },
  }))

  return (
    <div ref={layerRef} aria-hidden className="pointer-events-none absolute inset-0">
      <div
        ref={underRef}
        className="absolute inset-0 opacity-0"
        style={{
          background: `url("${hero}") 65% 50%/cover no-repeat`,
          filter: 'brightness(0.32) saturate(0.7)',
        }}
      />
    </div>
  )
})

export default ClothRip
