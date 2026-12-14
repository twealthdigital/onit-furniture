// After the hero -> collection story, the page keeps scrolling for EXTRA more screens:
// the categories slide up over the collection, then the shop slides up over the categories
export const EXTRA = 2

// Glides the page to a point of the scroll story: 0 = hero, 1 = collection, 2 = categories, 3 = shop
let raf = 0

export function scrollToStory(to: 0 | 1 | 2 | 3, done?: () => void) {
  cancelAnimationFrame(raf)
  const from = window.scrollY
  const vh = window.innerHeight
  const storyEnd = document.documentElement.scrollHeight - vh - EXTRA * vh
  const end = to === 0 ? 0 : storyEnd + (to - 1) * vh
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(end - from) < 2) {
    window.scrollTo(0, end)
    done?.()
    return
  }
  const start = performance.now()
  const stop = () => cancelAnimationFrame(raf)
  // The person's own wheel or finger always wins
  window.addEventListener('wheel', stop, { once: true, passive: true })
  window.addEventListener('touchstart', stop, { once: true, passive: true })
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / 1600)
    const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    window.scrollTo(0, from + (end - from) * k)
    if (t < 1) raf = requestAnimationFrame(step)
    else done?.()
  }
  raf = requestAnimationFrame(step)
}
