import { useEffect, type RefObject } from 'react'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
// Slight overshoot that settles: the "liquid" stretch of the side container
const easeBack = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const CREAM = [245, 238, 224]
const LIGHT = [250, 246, 236] // the next section is a touch lighter than the outline

/**
 * Scroll story, driven by how far the page is scrolled through the tall wrapper while the stage
 * (<main>) stays pinned inside the rounded cream frame:
 *  1. the rail icons slide away to the left (liquid), the headline lifts away, the product card
 *     drops away
 *  2. the cream side container stretches up to the top (its icons rise to where the nav was) and the
 *     "Find The Perfect Piece" card stretches up beside it
 *  3. they spread and become the next section: light cream, empty
 * Progress is smoothed so it glides instead of following the wheel step by step. Everything is
 * written as CSS variables on <main>; the two cream sheets are clipped each frame from the live
 * position of the card and the pill, so they follow the layout (cart panel, resizing).
 */
export function useScrollStory(
  wrapRef: RefObject<HTMLElement>,
  mainRef: RefObject<HTMLElement>,
  frameRef: RefObject<HTMLElement>,
  sheetCRef: RefObject<HTMLElement>,
  sheetDRef: RefObject<HTMLElement>,
) {
  useEffect(() => {
    const wrap = wrapRef.current
    const main = mainRef.current
    const frame = frameRef.current
    const sheetC = sheetCRef.current
    const sheetD = sheetDRef.current
    if (!wrap || !main || !frame || !sheetC || !sheetD) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let target = 0
    let cur = 0
    let raf = 0
    let appliedY = 0 // translateY currently applied to the rising icons (to find their rest position)

    const setVar = (k: string, v: string | number) => main.style.setProperty(k, String(v))

    const apply = (p: number) => {
      const rail = easeIO(seg(p, 0.0, 0.26))
      const hero = easeIO(seg(p, 0.04, 0.26))
      const prod = easeIO(seg(p, 0.06, 0.28))
      const col = easeBack(seg(p, 0.24, 0.64))
      const card = easeIO(seg(p, 0.34, 0.74))
      const cardfade = easeIO(seg(p, 0.26, 0.5))
      const fill = easeIO(seg(p, 0.7, 1.0))

      setVar('--rail', rail)
      setVar('--railS', 1 + 0.4 * Math.sin(Math.PI * rail)) // stretches while it slides
      setVar('--hero', hero)
      setVar('--prod', prod)
      setVar('--col', col)
      setVar('--cardfade', cardfade)
      const c = CREAM.map((v, i) => Math.round(lerp(v, LIGHT[i], fill)))
      setVar('--cream', `rgb(${c[0]},${c[1]},${c[2]})`)
      main.classList.toggle('story-hero-gone', hero > 0.6)
      main.classList.toggle('story-prod-gone', prod > 0.6)
      main.classList.toggle('story-rail-gone', rail > 0.6)

      // Where the rising icons rest, and where they should end up (the old home icon spot)
      const icons = main.querySelector('[data-rail-icons]') as HTMLElement | null
      const box = main.querySelector('[data-rail-box]') as HTMLElement | null
      if (icons && box && icons.offsetParent) {
        const rest = icons.getBoundingClientRect().top - appliedY
        const up = Math.max(0, rest - box.getBoundingClientRect().top)
        setVar('--railUp', `${up}px`)
        appliedY = -Math.min(col, 1.2) * up
      }

      if (p <= 0.0005) {
        sheetC.style.visibility = 'hidden'
        sheetD.style.visibility = 'hidden'
        return
      }
      const f = frame.getBoundingClientRect()
      const W = f.width
      const H = f.height
      const cs = clamp(col)

      // Sheet D: starts exactly as the "Find The Perfect Piece" card, stretches up, then spreads
      const cardEl = frame.querySelector('[data-info-card]') as HTMLElement | null
      const r = cardEl?.getBoundingClientRect()
      let ct = H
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
      const top = ct * (1 - card)
      const k = 1 - fill
      sheetD.style.clipPath = `inset(${top}px ${cr * k}px ${cb * k}px ${cl * k}px round ${rt * k}px ${rt * k}px 0px ${rbl * k}px)`
      sheetD.style.visibility = 'visible'

      // Sheet C: starts exactly as the profile pill and stretches up to the top
      const pill = main.querySelector('[data-rail-pill]') as HTMLElement | null
      const q = pill?.getBoundingClientRect()
      if (q && q.width > 2) {
        const qTop = Math.max(0, q.top - f.top)
        // (may be negative: the pill sits over the frame line, so the sheet starts there too)
        const left = q.left - f.left
        const right = Math.max(0, f.right - q.right)
        const bottom = Math.max(0, f.bottom - q.bottom)
        sheetC.style.clipPath = `inset(${qTop * (1 - cs)}px ${right}px ${bottom}px ${left}px round ${52 * (1 - cs)}px ${52 * k}px 0px 0px)`
        sheetC.style.visibility = 'visible'
      } else {
        sheetC.style.visibility = 'hidden'
      }
      void W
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
  }, [wrapRef, mainRef, frameRef, sheetCRef, sheetDRef])
}
