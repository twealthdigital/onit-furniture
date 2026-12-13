import { useEffect, type RefObject } from 'react'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
// Slight overshoot that settles: the "liquid" stretch of the side container
const easeBack = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const CREAM = [245, 238, 224]
const DARK = [18, 11, 7] // the collection's backdrop

/**
 * Scroll story, driven by how far the page is scrolled through the tall wrapper while the stage
 * (<main>) stays pinned inside the rounded cream frame:
 *  1. the page icons slide away to the left, the headline lifts away, the product card drops away
 *  2. the profile / bell / settings icons come down into a pill of their own (the dock)
 *  3. the "Find The Perfect Piece" card stretches up, spreads and darkens into the next section,
 *     while the dock grows taller and the page icons slide into it
 *  4. the new collection arrives
 * Progress is smoothed so it glides instead of following the wheel step by step.
 */
export function useScrollStory(
  wrapRef: RefObject<HTMLElement>,
  mainRef: RefObject<HTMLElement>,
  frameRef: RefObject<HTMLElement>,
  dockRef: RefObject<HTMLElement>,
  sheetRef: RefObject<HTMLElement>,
  onSection: (inCollection: boolean) => void,
) {
  useEffect(() => {
    const wrap = wrapRef.current
    const main = mainRef.current
    const frame = frameRef.current
    const dock = dockRef.current
    const sheet = sheetRef.current
    if (!wrap || !main || !frame || !dock || !sheet) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let target = 0
    let cur = 0
    let raf = 0
    let inside = false

    const setVar = (k: string, v: string | number) => main.style.setProperty(k, String(v))

    const apply = (p: number) => {
      const rail = easeIO(seg(p, 0.0, 0.24))
      const hero = easeIO(seg(p, 0.04, 0.26))
      const prod = easeIO(seg(p, 0.06, 0.28))
      const down = easeIO(seg(p, 0.04, 0.3)) // account icons come down into their own pill
      const grow = easeBack(seg(p, 0.34, 0.66)) // the pill grows taller
      const cardfade = easeIO(seg(p, 0.18, 0.34))
      const card = easeIO(seg(p, 0.34, 0.66))
      const fill = easeIO(seg(p, 0.6, 0.84))

      setVar('--rail', rail)
      setVar('--railS', 1 + 0.4 * Math.sin(Math.PI * rail)) // stretches while it slides
      setVar('--hero', hero)
      setVar('--prod', prod)
      setVar('--cardfade', cardfade)
      setVar('--cardgone', seg(p, 0.54, 0.62))
      setVar('--sweep', 1 - down)
      main.classList.toggle('story-hero-gone', hero > 0.6)
      main.classList.toggle('story-prod-gone', prod > 0.6)
      main.classList.toggle('story-rail-gone', rail > 0.6)

      // Hysteresis, so the collection does not flicker at the boundary
      const next = inside ? p > 0.74 : p > 0.8
      if (next !== inside) {
        inside = next
        main.classList.toggle('story-s2', next)
        onSection(next)
      }

      // The dock: from exactly over the hero's profile pill to a free-standing tall pill
      const pill = main.querySelector('[data-rail-pill]') as HTMLElement | null
      const q = pill?.getBoundingClientRect()
      const on = p > 0.0005 && !!q && q.width > 2
      main.classList.toggle('story-dock-on', on)
      dock.style.visibility = on ? 'visible' : 'hidden'
      if (on && q) {
        const m = main.getBoundingClientRect()
        const g = Math.max(0, grow)
        const height = lerp(lerp(q.height, 188, down), 431, g)
        const r = lerp(52, 38, down)
        dock.style.left = `${lerp(q.left - m.left, 18, down)}px`
        dock.style.width = `${lerp(q.width, 76, down)}px`
        dock.style.bottom = `${lerp(m.bottom - q.bottom, 18, down)}px`
        dock.style.height = `${height}px`
        dock.style.borderRadius = `${r}px ${r}px ${38 * down}px ${38 * down}px`
        dock.style.boxShadow = `0 18px 40px -18px rgba(0,0,0,${0.6 * down})`
        dock.style.setProperty('--pad', `${lerp(8, 15, down)}px`)
        dock.style.setProperty('--nudge', `${2 * (1 - down)}px`)
        for (let i = 0; i < 4; i++) {
          dock.style.setProperty(`--in${i}`, String(easeIO(seg(p, 0.56 + i * 0.05, 0.72 + i * 0.05))))
        }
      }

      // The sheet: starts exactly as the "Find The Perfect Piece" card, stretches up, spreads
      // over the whole frame and darkens
      const f = frame.getBoundingClientRect()
      const cardEl = frame.querySelector('[data-info-card]') as HTMLElement | null
      const r = cardEl?.getBoundingClientRect()
      let ct = f.height
      let cl = 0
      let cr = 0
      let cb = 0
      let rt = 0
      let rbl = 0
      if (r && r.width > 2) {
        ct = Math.max(0, r.top - f.top)
        cl = r.left - f.left
        cr = f.right - r.right
        cb = Math.max(0, f.bottom - r.bottom)
        rt = 56
        rbl = 64
      }
      const k = 1 - fill
      const c = CREAM.map((v, i) => Math.round(lerp(v, DARK[i], fill)))
      sheet.style.background = `rgb(${c[0]},${c[1]},${c[2]})`
      sheet.style.clipPath = `inset(${ct * (1 - card)}px ${cr * k}px ${cb * k}px ${cl * k}px round ${rt * k}px ${rt * k}px 0px ${rbl * k}px)`
      sheet.style.visibility = card > 0.001 ? 'visible' : 'hidden'
    }

    const tick = () => {
      cur += (target - cur) * 0.1
      if (Math.abs(target - cur) < 0.0004) cur = target
      apply(cur)
      raf = cur === target ? 0 : requestAnimationFrame(tick)
    }
    const readTarget = () => {
      const max = wrap.offsetHeight - window.innerHeight
      target = max > 0 ? clamp(window.scrollY / max) : 0
    }
    const onScroll = () => {
      readTarget()
      if (reduce) {
        cur = target
        apply(cur)
      } else if (!raf) raf = requestAnimationFrame(tick)
    }

    readTarget()
    cur = target
    apply(cur)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    // The frame changes width while the cart panel slides, keep the sheets on the layout
    const ro = new ResizeObserver(() => apply(cur))
    ro.observe(frame)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [wrapRef, mainRef, frameRef, dockRef, sheetRef, onSection])
}
