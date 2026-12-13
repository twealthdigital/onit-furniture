import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import ProductCard from './components/ProductCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair-night.webp'

export default function App() {
  return (
    // The cream padding is the thin frame line; only its bottom 4px is deep brown around the whole screen
    <main className="h-svh min-h-[620px] w-full overflow-hidden bg-[linear-gradient(to_bottom,#f5eee0_calc(100%-4px),#2a1a10_calc(100%-4px))] p-[4px]">
      <div className="relative h-full w-full overflow-hidden rounded-[28px] sm:rounded-[40px] lg:rounded-[56px]">
        <img
          src={hero}
          alt="Walnut framed armchair in a warm, marble lined living room"
          className="absolute inset-0 h-full w-full animate-settle object-cover"
          style={{ objectPosition: '65% 50%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

        <HeroText />
        <SideRail />
        <InfoCard />
        <ProductCard />
        <Header />
        {/* 2px inner edge (cream on top/left/right, deep brown at the bottom): hides the thin seam where shapes meet the rounded corners */}
        <div className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] shadow-[inset_0_2px_0_#f5eee0,inset_2px_0_0_#f5eee0,inset_-2px_0_0_#f5eee0,inset_0_-2px_0_#2a1a10]" />
      </div>
    </main>
  )
}
