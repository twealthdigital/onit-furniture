// One click effect for every button and link on the site, in three strengths.
//
// It is the same effect the Like / Save / Share buttons have: the button presses in, the icon
// squashes and springs back, and a soft ring ripples out. It is installed once (see main.tsx)
// and listens for every click, so new buttons get it without any extra code.
//
// Pick the strength per button with a data attribute in the JSX:
//   data-fx="full"    the Like / Save / Share look (strong press, big spring, wide ring)
//   data-fx="medium"  just enough (smaller press, spring and ring). This is the default.
//   data-fx="subtle"  barely there (tiny press and nudge, no ring)
//   data-fx="none"    no effect (for a button that already has its own)
//
// If the visible shape is an inner element (for example the round circle inside a link that also
// holds a label), put data-fx-shape on that inner element and the effect plays on it instead.

type Level = 'full' | 'medium' | 'subtle'

type Config = {
  press: number // how far the button squashes (1 = not at all)
  pressMs: number
  spring: [number, number] // icon scale at the squash and at the overshoot
  springMs: number
  ring: number // how far the ring grows past the edge, in px (0 = no ring)
  ringOpacity: number
  ringMs: number
}

const LEVELS: Record<Level, Config> = {
  full: { press: 0.88, pressMs: 320, spring: [0.7, 1.22], springMs: 450, ring: 17, ringOpacity: 0.5, ringMs: 550 },
  medium: { press: 0.94, pressMs: 280, spring: [0.82, 1.12], springMs: 380, ring: 10, ringOpacity: 0.34, ringMs: 480 },
  subtle: { press: 0.97, pressMs: 220, spring: [0.92, 1.05], springMs: 300, ring: 0, ringOpacity: 0, ringMs: 0 },
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const INTERACTIVE = 'button, a[href], [role="button"], summary, input[type="button"], input[type="submit"]'

// The icon is the first small svg inside the button. Big svgs (the logo) and hidden decoration
// are skipped.
function findIcon(host: HTMLElement): SVGElement | null {
  for (const svg of Array.from(host.querySelectorAll('svg'))) {
    if (svg.getAttribute('aria-hidden') === 'true') continue
    const r = svg.getBoundingClientRect()
    if (r.width > 0 && r.width <= 48 && r.height <= 48) return svg
  }
  return null
}

function play(host: HTMLElement, cfg: Config) {
  // The independent `scale` property is used on purpose: it stacks on top of any transform the
  // element already has (hover grow, rotation, translate) instead of replacing it.
  host.animate(
    [
      { scale: String(cfg.press), easing: EASE },
      { scale: '1' },
    ],
    { duration: cfg.pressMs },
  )

  const icon = findIcon(host)
  if (icon) {
    icon.animate(
      [
        { scale: '1', offset: 0, easing: EASE },
        { scale: String(cfg.spring[0]), offset: 0.35, easing: EASE },
        { scale: String(cfg.spring[1]), offset: 0.7, easing: EASE },
        { scale: '1', offset: 1 },
      ],
      { duration: cfg.springMs },
    )
  }

  if (cfg.ring > 0) {
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    const ring = document.createElement('span')
    ring.setAttribute('aria-hidden', 'true')
    ring.setAttribute('data-fx-ring', '')
    Object.assign(ring.style, {
      position: 'absolute',
      inset: '0',
      borderRadius: 'inherit',
      border: '2px solid currentColor',
      boxSizing: 'border-box',
      pointerEvents: 'none',
    })
    host.appendChild(ring)
    const sx = (width + cfg.ring * 2) / width
    const sy = (height + cfg.ring * 2) / height
    const run = ring.animate(
      [
        { transform: 'scale(0.92)', opacity: cfg.ringOpacity },
        { transform: `scale(${sx}, ${sy})`, opacity: 0 },
      ],
      { duration: cfg.ringMs, easing: EASE, fill: 'forwards' },
    )
    run.onfinish = () => ring.remove()
  }
}

export function installClickFx() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

  // Capture phase, so it still runs when a button stops the click from bubbling
  document.addEventListener(
    'click',
    (e) => {
      if (reduce.matches) return
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null
      if (!el) return
      if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return

      const level = el.dataset.fx ?? 'medium'
      if (level === 'none') return
      const cfg = LEVELS[level as Level] ?? LEVELS.medium

      const host = el.querySelector<HTMLElement>('[data-fx-shape]') ?? el
      play(host, cfg)
    },
    true,
  )
}
