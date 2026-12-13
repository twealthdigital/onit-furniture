import { useState } from 'react'
import App from './App'
import Loader from './components/Loader'

// Load screen first; the page mounts underneath as the logo starts flying to the header
export default function Root() {
  const [phase, setPhase] = useState<'loading' | 'flying' | 'done'>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'loading',
  )
  return (
    <>
      {phase !== 'loading' && <App logoVisible={phase === 'done'} />}
      {phase !== 'done' && <Loader onFly={() => setPhase('flying')} onDone={() => setPhase('done')} />}
    </>
  )
}
