import type { CSSProperties } from 'react'

// Same two steps as the hero -> collection story, but the next section grows out of the SIDE PANEL:
// it starts exactly as that panel (a narrow column on the left), first STRETCHES UP until it joins
// the top of the screen (--u, 0..1), then SPREADS sideways over the whole frame (--s, 0..1) while its
// corners square off.
// `g` picks the start shape (defined as --gN-* on <main> in index.css): 1 = the dock pill (categories),
// 2 = the account pill of the side rail (shop). `page` is the colour the section ends up as; it starts
// as the panel's own colour (--surface) and melts into the page colour while it spreads.
// `u` / `s` name the CSS variables holding the eased progress; `outU` is the `u` of the section that
// comes after this one (this one then fades away under it).
export function sheetStyle(u: string, s: string, on: boolean, g: 1 | 2, page: string, outU?: string): CSSProperties {
  const v = (k: string) => `var(--g${g}-${k})`
  return {
    ['--u' as string]: `var(${u})`,
    ['--s' as string]: `var(${s})`,
    // the content arrives once the sheet has spread
    ['--e' as string]: `var(${s})`,
    backgroundColor: `color-mix(in srgb, ${page} calc(var(--s) * 100%), var(--surface))`,
    clipPath: `inset(calc((1 - var(--u)) * (100% - (${v('b')} + ${v('h')}))) calc((1 - var(--s)) * (100% - (${v('l')} + ${v('w')}))) calc((1 - var(--s)) * ${v('b')}) calc((1 - var(--s)) * ${v('l')}) round calc((1 - var(--u)) * ${v('rt')}) calc((1 - var(--u)) * ${v('rt')}) calc((1 - var(--s)) * ${v('rb')}) calc((1 - var(--s)) * ${v('rb')}))`,
    visibility: on ? 'visible' : 'hidden',
    opacity: `calc(clamp(0, var(--u) * 40, 1) * ${outU ? `(1 - var(${outU}) * 1.5)` : '1'})`,
    willChange: 'clip-path',
  }
}
