import Header from './components/Header'
import hero from './assets/hero-chair.webp'

export default function App() {
  return (
    <main className="relative h-svh min-h-[620px] overflow-hidden p-3 sm:p-5 lg:p-6">
      {/* Blurred copy of the photo fills the space around the frame */}
      <img
        src={hero}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl"
      />
      <div className="absolute inset-0 bg-[#2a1a10]/30" />

      {/* The main frame */}
      <section className="relative h-full overflow-hidden rounded-[36px] border border-white/60 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] sm:rounded-[56px] lg:rounded-[72px]">
        <img
          src={hero}
          alt="Walnut framed armchair in a warm, marble lined living room"
          className="absolute inset-0 h-full w-full animate-settle object-cover"
          style={{ objectPosition: '65% 50%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
        <div className="frame-ring pointer-events-none absolute inset-0 rounded-[inherit]" />

        <Header />
      </section>
    </main>
  )
}
