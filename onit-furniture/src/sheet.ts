import type { CSSProperties } from 'react'

// The next section grows out of a small rounded card at the bottom of the page (like the
// "Find The Perfect Piece" card does into the collection): it stretches up, spreads over the whole
// frame and its corners square off. `e` is the CSS variable holding its eased progress (0..1),
// `out` the variable of the section that comes after it (this one then lifts away and fades).
export function sheetStyle(e: string, on: boolean, out?: string): CSSProperties {
  return {
    ['--e' as string]: `var(${e})`,
    clipPath:
      'inset(calc((1 - var(--e)) * (100% - 96px)) calc((1 - var(--e)) * 32px) calc((1 - var(--e)) * 24px) calc((1 - var(--e)) * 112px) round calc((1 - var(--e)) * 34px))',
    visibility: on ? 'visible' : 'hidden',
    opacity: `calc(clamp(0, var(--e) * 40, 1) * ${out ? `(1 - var(${out}) * 1.5)` : '1'})`,
    translate: out ? `0 calc(var(${out}) * -4vh)` : undefined,
    willChange: 'clip-path',
  }
}
