import { useLayoutEffect, useRef } from 'react'
import raw from '../assets/onit-logo.svg?raw'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeIn = (t: number) => t * t * t
// Softer ease for the drawing itself (slow start, slow finish, no rush in the middle)
const easeSine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2
const seg = (t: number, s: number, d: number) => clamp((t - s) / d)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Timeline in ms. The "O" (ring + chair) is drawn slowly on purpose so people can watch it being
// drawn; the lettering after it is quicker. K stretches the lettering durations.
const K = 1.9
const T = {
  dot: 600, // the dot pops in
  ringS: 600,
  ringD: 2400, // the dot draws the ring, slowly
  armS: 3000,
  armD: 800, // ...then the chair arm
  moveS: 5250, // (chair pieces are drawn one after another between 3800 and 5250)
  moveD: 1000, // the mark slides aside, the wordmark slides out
  nitS: 5970, // N, I, T are written
  furnS: 6920, // F-U-R-N-I-T-U-R-E is written
  exitS: 7750,
  exitD: 570, // the dot slides away
  flyS: 8700, // short pause on the finished logo, then the screen closes in around it
}

// After the drawing: the screen closes in around the logo, then the logo (in its container) moves up
const P1_D = 800 // whole screen -> rounded container around the logo
const P1_HOLD = 120
const P2_D = 1000 // container + logo move to the header logo
const ENTER_D = 1100 // the website comes in

type Rect = { left: number; top: number; width: number; height: number; r: number }
type Item = { el: SVGPathElement; s: number; d: number; len: number; inO: boolean }

/**
 * Load screen. A dot pops in, draws the ring and the chair of the logo, the mark slides aside, the
 * dot writes "NIT" and "FURNITURE", slides away, and then the whole logo shrinks and flies into the
 * header logo (`[data-header-logo]`), where it stays.
 */
export default function Loader({ onLanded, onDone }: { onLanded: () => void; onDone: () => void }) {
  const backRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const back = backRef.current!
    const card = cardRef.current!
    const sheen = sheenRef.current!
    const box = boxRef.current!
    const svg = box.querySelector('svg') as SVGSVGElement
    let alive = true
    let raf = 0

    // Size and centre the logo
    const baseW = Math.min(560, window.innerWidth * 0.78)
    const baseH = (baseW * 280) / 682
    const S = {
      left: (window.innerWidth - baseW) / 2,
      top: (window.innerHeight - baseH) / 2,
      width: baseW,
      height: baseH,
    }
    const place = (r: { left: number; top: number; width: number; height: number }) => {
      box.style.left = `${r.left}px`
      box.style.top = `${r.top}px`
      box.style.width = `${r.width}px`
      box.style.height = `${r.height}px`
    }
    place(S)
    svg.style.transform = 'none'

    // The rounded-edge screen (same corner radius as the page frame)
    const R0 = window.innerWidth >= 1024 ? 56 : window.innerWidth >= 640 ? 40 : 28
    const A: Rect = { left: 8, top: 8, width: window.innerWidth - 16, height: window.innerHeight - 16, r: R0 }
    card.style.left = `${A.left}px`
    card.style.top = `${A.top}px`
    card.style.width = `${A.width}px`
    card.style.height = `${A.height}px`
    card.style.borderRadius = `${A.r}px`

    // Centre the mark (ring + chair) on screen to start with
    const letterO = svg.querySelector('#letter-o') as SVGGElement
    const mark = letterO.getBoundingClientRect()
    const dx = S.left + S.width / 2 - (mark.left + mark.width / 2)
    const oM = letterO.transform.baseVal.consolidate()!.matrix

    const prep = (el: SVGPathElement, s: number, d: number, sw: number): Item => {
      el.setAttribute('pathLength', '1')
      const st = el.style
      st.stroke = 'currentColor'
      st.strokeWidth = String(sw)
      st.strokeLinecap = 'round'
      st.strokeLinejoin = 'round'
      st.strokeDasharray = '1'
      st.strokeDashoffset = '1'
      st.strokeOpacity = '0'
      st.fillOpacity = '0'
      return { el, s, d, len: el.getTotalLength(), inO: !!el.closest('#letter-o') }
    }
    const q = (id: string) => svg.querySelector(`#${id}`) as SVGPathElement

    const ring = prep(q('o-ring'), T.ringS, T.ringD, 8)
    const arm = prep(q('chair-arm'), T.armS, T.armD, 8)
    // The chair is drawn piece by piece, the dot leading each one
    const chairStart = [3800, 4400, 4900]
    const chairDur = [600, 500, 350]
    const chair = ['chair-back', 'chair-seat', 'chair-leg-rear'].map((id, i) =>
      prep(q(id), chairStart[i], chairDur[i], 8),
    )
    const chairSeq = [arm, ...chair]
    const nitDur = [260, 170, 240].map((v) => v * K)
    const nitStart = [0, 190, 300].map((v) => v * K)
    const nit = ['letter-n', 'letter-i', 'letter-t'].map((id, i) =>
      prep(q(id), T.nitS + nitStart[i], nitDur[i], 2),
    )
    const furn = Array.from(svg.querySelectorAll<SVGPathElement>('#furniture path')).map((el, i) =>
      prep(el, T.furnS + i * 36 * K, 230 * K, 0.9),
    )
    const all = [ring, arm, ...chair, ...nit, ...furn]

    // Wordmark groups slide out from behind the mark
    const nitG = svg.querySelector('#letters-nit') as SVGGElement
    const furnG = svg.querySelector('#furniture') as SVGGElement

    // The dot
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    dot.setAttribute('r', '7.5')
    dot.setAttribute('fill', 'currentColor')
    dot.style.opacity = '0'
    svg.appendChild(dot)

    const pointOf = (it: Item, p: number, gx: number) => {
      const pt = it.el.getPointAtLength(clamp(p) * it.len)
      return it.inO
        ? { x: oM.a * pt.x + oM.e, y: oM.d * pt.y + oM.f }
        : { x: pt.x + gx, y: pt.y }
    }
    const prog = (it: Item, t: number) => easeSine(seg(t, it.s, it.d))
    const lastStarted = (items: Item[], t: number) => {
      let k = 0
      items.forEach((it, i) => t >= it.s && (k = i))
      return items[k]
    }

    const frame = (t: number) => {
      // Mark slides aside, wordmark slides out
      const mv = easeSine(seg(t, T.moveS, T.moveD))
      svg.style.transform = `translateX(${dx * (1 - mv)}px)`
      const nitX = -70 * (1 - easeOut(seg(t, T.moveS + 80 * K, 620 * K)))
      const furnX = -70 * (1 - easeOut(seg(t, T.moveS + 160 * K, 700 * K)))
      nitG.style.transform = `translateX(${nitX}px)`
      furnG.style.transform = `translateX(${furnX}px)`

      // Draw every piece, then let its fill take over from the outline
      for (const it of all) {
        const p = prog(it, t)
        const f = easeIO(seg(t, it.s + it.d - 60 * K, 300 * K))
        it.el.style.strokeDashoffset = String(1 - p)
        it.el.style.strokeOpacity = t < it.s ? '0' : String(1 - f)
        it.el.style.fillOpacity = String(f)
      }

      // Where the dot is
      let x: number, y: number
      let sc = easeOut(seg(t, 0, T.dot))
      let op = seg(t, 0, 180 * K)
      const firstN = pointOf(nit[0], 0, nitX)
      if (t < T.armS) {
        ;({ x, y } = pointOf(ring, prog(ring, t), 0))
      } else if (t < T.moveS) {
        const it = lastStarted(chairSeq, t)
        ;({ x, y } = pointOf(it, prog(it, t), 0))
      } else if (t < T.nitS) {
        // The dot carries on to where the N will be written
        const last = chair[chair.length - 1]
        const a = pointOf(last, 1, 0)
        const travel = easeSine(seg(t, T.moveS, T.nitS - T.moveS))
        x = lerp(a.x, firstN.x, travel)
        y = lerp(a.y, firstN.y, travel)
      } else if (t < T.furnS) {
        const it = lastStarted(nit, t)
        ;({ x, y } = pointOf(it, prog(it, t), nitX))
      } else {
        const it = lastStarted(furn, t)
        ;({ x, y } = pointOf(it, prog(it, t), furnX))
        // At the end the dot slides away to the right
        const ex = seg(t, T.exitS, T.exitD)
        x += 190 * easeIn(ex)
        sc *= 1 - 0.5 * ex
        op *= 1 - easeIn(ex)
      }
      dot.setAttribute('cx', String(x))
      dot.setAttribute('cy', String(y))
      dot.style.transformBox = 'fill-box'
      dot.style.transformOrigin = 'center'
      dot.style.transform = `scale(${sc})`
      dot.style.opacity = String(op)
    }

    const run = async () => {
      const t0 = performance.now()
      await new Promise<void>((resolve) => {
        const loop = (now: number) => {
          if (!alive) return resolve()
          const t = now - t0
          frame(Math.min(t, T.flyS))
          if (t < T.flyS) raf = requestAnimationFrame(loop)
          else resolve()
        }
        raf = requestAnimationFrame(loop)
      })
      if (!alive) return

      // 1. The whole screen turns into a rounded container around the logo
      const lerpR = (a: Rect, b: Rect, e: number): Rect => ({
        left: lerp(a.left, b.left, e),
        top: lerp(a.top, b.top, e),
        width: lerp(a.width, b.width, e),
        height: lerp(a.height, b.height, e),
        r: lerp(a.r, b.r, e),
      })
      const placeCard = (r: Rect) => {
        card.style.left = `${r.left}px`
        card.style.top = `${r.top}px`
        card.style.width = `${r.width}px`
        card.style.height = `${r.height}px`
        card.style.borderRadius = `${r.r}px`
      }
      const animate = (dur: number, step: (e: number) => void) =>
        new Promise<void>((resolve) => {
          const a0 = performance.now()
          const loop = (now: number) => {
            if (!alive) return resolve()
            const u = clamp((now - a0) / dur)
            step(easeIO(u))
            if (u < 1) raf = requestAnimationFrame(loop)
            else resolve()
          }
          raf = requestAnimationFrame(loop)
        })

      const padX = Math.min(S.width * 0.2, (window.innerWidth - 24 - S.width) / 2)
      const padY = S.height * 0.3
      const C1: Rect = {
        left: S.left - padX,
        top: S.top - padY,
        width: S.width + padX * 2,
        height: S.height + padY * 2,
        r: (S.height + padY * 2) / 2,
      }
      await animate(P1_D, (e) => {
        placeCard(lerpR(A, C1, e))
        sheen.style.opacity = String(1 - e)
      })
      if (!alive) return
      await new Promise<void>((r) => window.setTimeout(r, P1_HOLD))
      if (!alive) return

      // 2. The container, with the logo in it, moves up into the header logo spot
      const measure = () => {
        const pill = document.querySelector('[data-header-pill]')?.getBoundingClientRect()
        const logo = document.querySelector('[data-header-logo]')?.getBoundingClientRect()
        return pill && logo && pill.width > 0 ? { pill, logo } : null
      }
      await animate(P2_D, (e) => {
        const m = measure()
        if (!m) return
        placeCard(
          lerpR(C1, { left: m.pill.left, top: m.pill.top, width: m.pill.width, height: m.pill.height, r: m.pill.height / 2 }, e),
        )
        place({
          left: lerp(S.left, m.logo.left, e),
          top: lerp(S.top, m.logo.top, e),
          width: lerp(S.width, m.logo.width, e),
          height: lerp(S.height, m.logo.height, e),
        })
      })
      if (!alive) return

      // 3. Landed: the website comes in around it
      back.style.display = 'none'
      onLanded()
      await new Promise<void>((r) => window.setTimeout(r, ENTER_D))
      if (alive) onDone()
    }
    run()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      dot.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div aria-hidden className="fixed inset-0 z-[200]">
      {/* Dark brown behind, like the page's own background */}
      <div ref={backRef} className="absolute inset-0 bg-[#2a1a10]" />
      {/* The rounded-edge cream screen: it closes in around the logo and becomes the header logo pill */}
      <div
        ref={cardRef}
        className="absolute bg-[#f5eee0] shadow-[0_10px_28px_-10px_rgba(47,29,16,0.4)]"
      >
        <div
          ref={sheenRef}
          className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(ellipse_at_50%_45%,#fcf8ee_0%,#f6efdf_70%,#f1e7d3_100%)] shadow-[inset_0_0_90px_rgba(47,29,16,0.07)]"
        />
      </div>
      <div
        ref={boxRef}
        className="absolute text-ink [&>svg]:block [&>svg]:h-auto [&>svg]:w-full [&>svg]:overflow-visible"
        dangerouslySetInnerHTML={{ __html: raw }}
      />
    </div>
  )
}
