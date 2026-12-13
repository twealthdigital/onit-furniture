import { useEffect, useState } from 'react'
import App from './App'
import Loader from './components/Loader'

type Phase = 'loading' | 'entering' | 'done'

// The page is mounted from the start but held back (invisible and still, see index.css). The load
// screen runs; once the logo has landed in the header the page comes in.
export default function Root() {
  const [phase, setPhase] = useState<Phase>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'loading',
  )

  useEffect(() => {
    if (phase !== 'loading') document.documentElement.removeAttribute('data-intro-hold')
  }, [phase])

  return (
    <>
      <App logoVisible={phase !== 'loading'} />
      {phase !== 'done' && (
        <Loader onLanded={() => setPhase('entering')} onDone={() => setPhase('done')} />
      )}
    </>
  )
}
