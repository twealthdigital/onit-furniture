import type { CSSProperties } from 'react'

// Same two steps as the "Find The Perfect Piece" card turning into the collection: the next section
// starts as a small card at the bottom, first STRETCHES UP to the top of the screen at that width
// (--u, 0..1), then SPREADS sideways over the whole frame (--s, 0..1) while its corners square off.
// `u` / `s` name the CSS variables holding the eased progress; `outU` is the `u` of the section that
// comes after this one (this one then fades away under it).
export function sheetStyle(u: string, s: string, on: boolean, outU?: string): CSSProperties {
  return {
    ['--u' as string]: `var(${u})`,
    ['--s' as string]: `var(${s})`,
    // the content arrives once the sheet has spread
    ['--e' as string]: `var(${s})`,
    clipPath:
      'inset(calc((1 - var(--u)) * (100% - 96px)) calc((1 - var(--s)) * (50% - 160px)) calc((1 - var(--s)) * 24px) calc((1 - var(--s)) * (50% - 160px)) round calc((1 - var(--s)) * 34px))',
    visibility: on ? 'visible' : 'hidden',
    opacity: `calc(clamp(0, var(--u) * 40, 1) * ${outU ? `(1 - var(${outU}) * 1.5)` : '1'})`,
    willChange: 'clip-path',
  }
}
