import { useState } from 'react'
import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair.webp'
import night from './assets/hero-chair-night.webp'

// Fetch the night photo up front so the first switch to dark mode doesn't flash
new Image().src = night

export default function App() {
  // Light is the default; dark mode only swaps the background photo
  const [mode, setMode] = useState<'light' | 'dark'>('light')

  return (
    // The cream padding is the thin frame line around the whole screen
    <main className="h-svh min-h-[620px] w-full overflow-hidden bg-[#f5eee0] p-[4px]">
      <div className="relative h-full w-full overflow-hidden rounded-[28px] sm:rounded-[40px] lg:rounded-[56px]">
        <img
          src={mode === 'dark' ? night : hero}
          alt="Walnut framed armchair in a warm, marble lined living room"
          className="absolute inset-0 h-full w-full animate-settle object-cover"
          style={{ objectPosition: '65% 50%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

        <HeroText />
        <SideRail mode={mode} setMode={setMode} />
        <InfoCard />
        <Header />
        {/* 2px cream inner edge: hides the thin seam where cream shapes meet the rounded corners */}
        <div className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] ring-2 ring-inset ring-[#f5eee0]" />
      </div>
    </main>
  )
}
