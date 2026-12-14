import { useEffect, type RefObject } from 'react'
import { EXTRA } from './scrollStory'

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

    // Only touch the page when a value really changes
    const seen = new Map<string, string>()
    const changed = (key: string, v: string) => {
      if (seen.get(key) === v) return false
      seen.set(key, v)
      return true
    }
    const setVar = (k: string, v: number) => {
      const s = v.toFixed(3)
      if (changed(k, s)) main.style.setProperty(k, s)
    }
    const css = (el: HTMLElement, k: string, v: string) => {
      if (changed(`${el.tagName}.${k}`, v)) el.style.setProperty(k, v)
    }

    // Layout is measured once per scroll away from the top (and after a resize), not every frame
    type Box = { pill: DOMRect | null; main: DOMRect; frame: DOMRect; card: DOMRect | null }
    let box: Box | null = null
    const measure = (): Box => ({
      pill: main.querySelector('[data-rail-pill]')?.getBoundingClientRect() ?? null,
      main: main.getBoundingClientRect(),
      frame: frame.getBoundingClientRect(),
      card: frame.querySelector('[data-info-card]')?.getBoundingClientRect() ?? null,
    })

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
      // profile / bell / settings leave the dock: it only keeps home, search, collections, categories, shop
      const acct = 1 - easeIO(seg(p, 0.26, 0.44))
      setVar('--acct', acct)
      main.classList.toggle('story-acct-gone', acct < 0.02)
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

      main.classList.toggle('story-moving', p > 0.001)
      main.classList.toggle('story-covered', p > 0.86)

      if (p < 0.0005) box = null
      box ??= measure()

      // The dock: from exactly over the hero's profile pill to a free-standing tall pill
      const q = box.pill
      const on = p > 0.0005 && !!q && q.width > 2
      main.classList.toggle('story-dock-on', on)
      css(dock, 'visibility', on ? 'visible' : 'hidden')
      if (on && q) {
        const m = box.main
        const g = Math.max(0, grow)
        const height = lerp(lerp(q.height, 188, down), 300, g)
        const r = lerp(52, 38, down)
        const px = (v: number) => `${v.toFixed(1)}px`
        css(dock, 'left', px(lerp(q.left - m.left, 18, down)))
        css(dock, 'width', px(lerp(q.width, 76, down)))
        css(dock, 'bottom', px(lerp(m.bottom - q.bottom, 18, down)))
        css(dock, 'height', px(height))
        css(dock, 'border-radius', `${px(r)} ${px(r)} ${px(38 * down)} ${px(38 * down)}`)
        css(dock, 'box-shadow', `0 18px 40px -18px rgba(0,0,0,${(0.6 * down).toFixed(2)})`)
        css(dock, '--pad', px(lerp(8, 15, down)))
        css(dock, '--nudge', px(2 * (1 - down)))
        for (let i = 0; i < 5; i++) {
          css(dock, `--in${i}`, easeIO(seg(p, 0.54 + i * 0.045, 0.7 + i * 0.045)).toFixed(3))
        }
      }

      // The sheet: starts exactly as the "Find The Perfect Piece" card, stretches up, spreads
      // over the whole frame and darkens
      const f = box.frame
      const r = box.card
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
      const px = (v: number) => `${v.toFixed(1)}px`
      css(sheet, 'background-color', `rgb(${c[0]},${c[1]},${c[2]})`)
      css(sheet, 'clip-path', `inset(${px(ct * (1 - card))} ${px(cr * k)} ${px(cb * k)} ${px(cl * k)} round ${px(rt * k)} ${px(rt * k)} 0px ${px(rbl * k)})`)
      css(sheet, 'visibility', card > 0.001 ? 'visible' : 'hidden')
    }

    let last = 0
    const tick = (now: number) => {
      // Same glide at any frame rate, so a slow frame does not make it trail behind
      const dt = last ? Math.min(64, now - last) : 16.7
      last = now
      cur += (target - cur) * (1 - Math.pow(0.86, dt / 16.7))
      if (Math.abs(target - cur) < 0.0004) cur = target
      apply(cur)
      raf = cur === target ? 0 : requestAnimationFrame(tick)
      if (!raf) last = 0
    }
    const readTarget = () => {
      // The last EXTRA screens belong to the categories / shop sections, not to this story
      const max = wrap.offsetHeight - window.innerHeight - EXTRA * window.innerHeight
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
    const onResize = () => {
      box = null
      onScroll()
    }
    window.addEventListener('resize', onResize)
    // The frame changes width while the cart panel slides, keep the sheets on the layout
    const ro = new ResizeObserver(() => {
      box = null
      apply(cur)
    })
    ro.observe(frame)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [wrapRef, mainRef, frameRef, dockRef, sheetRef, onSection])
}
