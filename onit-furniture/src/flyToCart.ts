// Sends a copy of a picture in an arc into the cart button. Only transform and opacity move,
// so it stays smooth.
export async function flyToCart(img: HTMLImageElement) {
  const cart = document.querySelector<HTMLElement>('[aria-label^="Cart,"]')
  if (!cart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // The picture as drawn inside its box (object-fit: contain)
  const box = img.getBoundingClientRect()
  const s = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight)
  const w = img.naturalWidth * s
  const h = img.naturalHeight * s
  const x = box.left + (box.width - w) / 2
  const y = box.top + (box.height - h) / 2
  const to = cart.getBoundingClientRect()
  const dx = to.left + to.width / 2 - (x + w / 2)
  const dy = to.top + to.height / 2 - (y + h / 2)

  // Outer element carries it sideways, inner one up: two easings make the curve
  const outer = document.createElement('div')
  outer.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:90;pointer-events:none;will-change:transform`
  const copy = img.cloneNode() as HTMLImageElement
  copy.removeAttribute('class')
  copy.alt = ''
  copy.style.cssText = 'display:block;width:100%;height:100%;will-change:transform,opacity'
  outer.appendChild(copy)
  document.body.appendChild(outer)

  const duration = 1100
  const across = outer.animate(
    [{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }],
    { duration, easing: 'cubic-bezier(0.55, 0, 0.55, 1)', fill: 'forwards' },
  )
  copy.animate(
    [
      { transform: 'translateY(0) scale(1)', opacity: 1 },
      { opacity: 1, offset: 0.85 },
      { transform: `translateY(${dy}px) scale(${Math.min(1, 26 / Math.max(w, h))})`, opacity: 0.2 },
    ],
    { duration, easing: 'cubic-bezier(0.45, -0.2, 0.3, 1)', fill: 'forwards' },
  )
  try {
    await across.finished
  } finally {
    outer.remove()
  }
}
