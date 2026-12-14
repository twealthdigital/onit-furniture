import { useEffect, useRef, useState } from 'react'

// A number that rolls from its old value to the new one
export function useCountUp(value: number, ms = 900, from0 = false) {
  const [shown, setShown] = useState(from0 ? 0 : value)
  const from = useRef(from0 ? 0 : value)
  useEffect(() => {
    const start = from.current
    if (start === value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value
      setShown(value)
      return
    }
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      const k = 1 - Math.pow(1 - t, 4)
      const v = t < 1 ? Math.round(start + (value - start) * k) : value
      from.current = v
      setShown(v)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return shown
}
