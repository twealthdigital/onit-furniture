import Header from './components/Header'
import hero from './assets/hero-chair.webp'

export default function App() {
  return (
    <main className="relative h-svh min-h-[620px] w-full overflow-hidden bg-[#2a1a10]">
      <img
        src={hero}
        alt="Walnut framed armchair in a warm, marble lined living room"
        className="absolute inset-0 h-full w-full animate-settle object-cover"
        style={{ objectPosition: '65% 50%' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
      {/* Frosted edge that frames the whole screen */}
      <div className="frame-ring pointer-events-none absolute inset-0" />

      <Header />
    </main>
  )
}
