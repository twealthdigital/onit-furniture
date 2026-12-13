import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type Mode = 'light' | 'dark'

const KEY = 'onit-theme'

type Ctx = { mode: Mode; setMode: (m: Mode) => void }
const ThemeContext = createContext<Ctx>({ mode: 'light', setMode: () => {} })

function initialMode(): Mode {
  try {
    if (localStorage.getItem(KEY) === 'dark') return 'dark'
  } catch {
    /* storage blocked, fall back to light */
  }
  return 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>(initialMode)

  // data-theme on <html> drives every colour token in index.css
  useEffect(() => {
    document.documentElement.dataset.theme = mode
    try {
      localStorage.setItem(KEY, mode)
    } catch {
      /* ignore */
    }
  }, [mode])

  const setMode = useCallback((next: Mode) => {
    const root = document.documentElement
    root.classList.add('theme-anim')
    window.setTimeout(() => root.classList.remove('theme-anim'), 900)
    setModeState(next)
  }, [])

  return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
