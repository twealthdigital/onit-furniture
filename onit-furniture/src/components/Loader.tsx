import { useLayoutEffect, useRef } from 'react'
import raw from '../assets/onit-logo.svg?raw'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeIn = (t: number) => t * t * t
const seg = (t: number, s: number, d: number) => clamp((t - s) / d)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Timeline in ms, all stretched by K so everything breathes
const K = 1.4
const T0 = {
  dot: 300, // the dot pops in
  ringS: 300,
  ringD: 700, // the dot draws the ring
  armS: 1000,
  armD: 260, // ...then the chair arm
  chairS: 1020,
  chairD: 380, // rest of the chair fills in
  moveS: 1380,
  moveD: 520, // the mark slides aside, the wordmark slides out
  nitS: 1760, // N, I, T are written
  furnS: 2260, // F-U-R-N-I-T-U-R-E is written
  exitS: 2700,
  exitD: 300, // the dot slides away
  flyS: 3150, // short pause on the finished logo, then it flies to the header
}
const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, v * K])) as typeof T0
const FLY_D = 1250 // the logo shrinks and flies to the header while the page waits behind a cream blur
const LIFT_D = 1200 // once it has landed the cream blur melts away and the page enters

const VEIL_A = 0.74 // how cream the page behind is while the logo flies
const VEIL_BLUR = 14

type Item = { el: SVGPathElement; s: number; d: number; len: number; inO: boolean }

/**
 * Load screen. A dot pops in, draws the ring and the chair of the logo, the mark slides aside, the
 * dot writes "NIT" and "FURNITURE", slides away, and then the whole logo shrinks and flies into the
 * header logo (`[data-header-logo]`), where it stays.
 */
export default function Loader({
  onFly,
  onLanded,
  onDone,
}: {
  onFly: () => void
  onLanded: () => void
  onDone: () => void
}) {
  const veilRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const veil = veilRef.current!
    const panel = panelRef.current!
    const setVeil = (a: number, blur: number, panelA: number) => {
      veil.style.background = `rgba(245,238,224,${a})`
      const f = blur > 0.05 ? `blur(${blur}px)` : 'none'
      veil.style.backdropFilter = f
      veil.style.setProperty('-webkit-backdrop-filter', f)
      panel.style.opacity = String(panelA)
    }
    setVeil(1, 0, 1)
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
    const chair = ['chair-back', 'chair-seat', 'chair-leg-rear'].map((id) =>
      prep(q(id), T.chairS, T.chairD, 8),
    )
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
    const prog = (it: Item, t: number) => easeIO(seg(t, it.s, it.d))
    const lastStarted = (items: Item[], t: number) => {
      let k = 0
      items.forEach((it, i) => t >= it.s && (k = i))
      return items[k]
    }

    const frame = (t: number) => {
      // Mark slides aside, wordmark slides out
      const mv = easeIO(seg(t, T.moveS, T.moveD))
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
      } else if (t < T.nitS) {
        const a = pointOf(arm, prog(arm, t), 0)
        const travel = easeIO(seg(t, T.armS + T.armD, T.nitS - T.armS - T.armD))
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

      // Mount the page underneath, then fly the logo to the header logo (tracked every frame,
      // because the header is still dropping in)
      onFly()
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
      if (!alive) return
      const f0 = performance.now()
      await new Promise<void>((resolve) => {
        const loop = (now: number) => {
          if (!alive) return resolve()
          const u = clamp((now - f0) / FLY_D)
          const e = easeIO(u)
          const target = document.querySelector('[data-header-logo]')?.getBoundingClientRect()
          if (target && target.width > 0) {
            place({
              left: lerp(S.left, target.left, e),
              top: lerp(S.top, target.top, e),
              width: lerp(S.width, target.width, e),
              height: lerp(S.height, target.height, e),
            })
          }
          // The cream background turns into a soft cream blur over the page
          const v = easeIO(clamp(u / 0.55))
          setVeil(lerp(1, VEIL_A, v), VEIL_BLUR * v, 1 - v)
          if (u < 1) raf = requestAnimationFrame(loop)
          else resolve()
        }
        raf = requestAnimationFrame(loop)
      })
      if (!alive) return

      // Landed: the header logo takes over, the page wakes up and the blur melts away
      onLanded()
      const l0 = performance.now()
      await new Promise<void>((resolve) => {
        const loop = (now: number) => {
          if (!alive) return resolve()
          const u = clamp((now - l0) / LIFT_D)
          const e = easeIO(u)
          setVeil(VEIL_A * (1 - e), VEIL_BLUR * (1 - e), 0)
          const target = document.querySelector('[data-header-logo]')?.getBoundingClientRect()
          if (target && target.width > 0) place(target)
          if (u < 1) raf = requestAnimationFrame(loop)
          else resolve()
        }
        raf = requestAnimationFrame(loop)
      })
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
      {/* Cream veil: solid at first, then a soft cream blur over the page */}
      <div ref={veilRef} className="absolute inset-0" />
      {/* Rounded-edge panel, same shape as the page frame it is about to become */}
      <div
        ref={panelRef}
        className="absolute inset-[4px] rounded-[28px] bg-[radial-gradient(ellipse_at_50%_45%,#fcf8ee_0%,#f6efdf_70%,#f1e7d3_100%)] shadow-[inset_0_0_90px_rgba(47,29,16,0.07)] sm:rounded-[40px] lg:rounded-[56px]"
      />
      <div
        ref={boxRef}
        className="absolute text-ink [&>svg]:block [&>svg]:h-auto [&>svg]:w-full [&>svg]:overflow-visible"
        dangerouslySetInnerHTML={{ __html: raw }}
      />
    </div>
  )
}
