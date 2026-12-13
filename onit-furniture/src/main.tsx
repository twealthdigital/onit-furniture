import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'
import Root from './Root'

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.setAttribute('data-intro-hold', '')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
