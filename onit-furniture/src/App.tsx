import Header from './components/Header'
import HeroText from './components/HeroText'
import InfoCard from './components/InfoCard'
import ProductCard from './components/ProductCard'
import SideRail from './components/SideRail'
import hero from './assets/hero-chair-night.webp'

export default function App() {
  return (
    // The cream padding is the thin frame line around the whole screen
    <main className="h-svh min-h-[620px] w-full relative overflow-hidden bg-[#f5eee0] p-[4px]">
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
        {/* 2px cream inner edge: hides the thin seam where cream shapes meet the rounded corners */}
        <div className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] ring-2 ring-inset ring-[#f5eee0]" />
      </div>
      {/* Deep brown only in the void outside the rounded bottom-left corner (radius 28 / 40 / 56 + 4px frame) */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 z-50 h-8 w-8 bg-[radial-gradient(circle_at_100%_0,transparent_26px,#2a1a10_26.5px)] sm:h-11 sm:w-11 sm:bg-[radial-gradient(circle_at_100%_0,transparent_38px,#2a1a10_38.5px)] lg:h-[60px] lg:w-[60px] lg:bg-[radial-gradient(circle_at_100%_0,transparent_54px,#2a1a10_54.5px)]"
      />
      {/* Soft fades: the brown dissolves into the cream frame along the left and bottom edges instead of stopping hard */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-8 left-0 z-50 h-24 w-[6px] bg-[linear-gradient(to_top,#2a1a10,rgba(42,26,16,0.55)_35%,rgba(42,26,16,0.15)_70%,transparent)] sm:bottom-11 lg:bottom-[60px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-8 z-50 h-[6px] w-24 bg-[linear-gradient(to_right,#2a1a10,rgba(42,26,16,0.55)_35%,rgba(42,26,16,0.15)_70%,transparent)] sm:left-11 lg:left-[60px]"
      />
    </main>
  )
}
