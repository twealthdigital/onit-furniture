import { useEffect, useState } from 'react'
import App from './App'
import Loader from './components/Loader'

type Phase = 'loading' | 'flying' | 'lifting' | 'done'

// Load screen first. The page mounts underneath (held still, behind a cream blur) as the logo
// flies to the header; once it lands the blur melts away and the page enters.
export default function Root() {
  const [phase, setPhase] = useState<Phase>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'loading',
  )

  useEffect(() => {
    document.documentElement.toggleAttribute('data-intro-hold', phase === 'flying')
    return () => document.documentElement.removeAttribute('data-intro-hold')
  }, [phase])

  return (
    <>
      {phase !== 'loading' && <App logoVisible={phase === 'lifting' || phase === 'done'} />}
      {phase !== 'done' && (
        <Loader
          onFly={() => setPhase('flying')}
          onLanded={() => setPhase('lifting')}
          onDone={() => setPhase('done')}
        />
      )}
    </>
  )
}
