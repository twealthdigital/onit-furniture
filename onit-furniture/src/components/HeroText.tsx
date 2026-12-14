// Big headline. On desktop it sits in the open space on the left (over the plant and
// shelves) and its size is tied to where the chair starts, so it never reaches the chair.
// On smaller screens it drops to the bottom, where the chair is only thin legs.
// While search is open the headline lifts to make room for the bar and the small text only
// drops a little (it does not follow the headline up).
export default function HeroText({ lifted = false }: { lifted?: boolean }) {
  return (
    <>
      {/* Dark, softly blurred fade that grows in from the left edge and reaches full
          transparency right where the chair starts, so the chair is never touched */}
      <div
        aria-hidden
        className="hero-blur pointer-events-none absolute inset-y-0 left-0 hidden xl:block"
        style={{
          width: 'min(42cqw, calc(64cqw - 37.7vh))',
          background:
            'linear-gradient(90deg, rgba(34,19,8,0.66) 0%, rgba(34,19,8,0.5) 30%, rgba(34,19,8,0.26) 62%, rgba(34,19,8,0.08) 86%, rgba(34,19,8,0) 100%)',
          backdropFilter: 'blur(5px)',
          WebkitBackdropFilter: 'blur(5px)',
          maskImage:
            'linear-gradient(90deg, #000 0%, rgba(0,0,0,0.9) 30%, rgba(0,0,0,0.5) 62%, rgba(0,0,0,0.15) 86%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(90deg, #000 0%, rgba(0,0,0,0.9) 30%, rgba(0,0,0,0.5) 62%, rgba(0,0,0,0.15) 86%, transparent 100%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#22130a]/55 via-[#22130a]/15 to-transparent xl:hidden"
      />

      {/* Outer box only positions; the inner box animates (a transform on both would clash) */}
      <section className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-6 pb-9 text-center sm:px-10 sm:pb-12 xl:inset-x-auto xl:bottom-auto xl:left-[8cqw] xl:top-[41%] xl:-translate-y-1/2 xl:p-0">
        {/* Scroll story: the headline lifts away and fades (wrapper, so it never clashes with the
            entrance animation or the search-lift transforms below) */}
        <div
          className="story-hero"
          style={{
            opacity: 'calc(1 - var(--hero, 0))',
            transform: 'translateY(calc(var(--hero, 0) * -14vh))',
          }}
        >
        <div className="animate-rise" style={{ animationDelay: '0.35s' }}>
        <h1
          style={{
            transform: lifted ? 'translateY(-14vh) scale(0.78)' : 'translateY(0) scale(1)',
            transition: 'transform 450ms cubic-bezier(0.22,1,0.36,1)',
          }}
          className="bg-gradient-to-b from-[#fffdf8] to-[#f0dcbc] bg-clip-text font-extrabold leading-[0.98] tracking-[-0.025em] text-transparent [filter:drop-shadow(0_3px_14px_rgba(30,16,6,0.38))] text-[clamp(2.3rem,9.5cqw,3.6rem)] sm:text-[clamp(3rem,8cqw,5rem)] xl:text-[clamp(2.4rem,calc((min(43.8cqw,65cqw-37.7vh)-11cqw)/6.9),6.4rem)]"
        >
          Furnish Your
          <br />
          Perfect Space
        </h1>
        <p
          style={{
            transform: lifted ? 'translateY(4.5vh)' : 'translateY(0)',
            transition: 'transform 450ms cubic-bezier(0.22,1,0.36,1)',
          }}
          className="mx-auto mt-4 max-w-[24em] text-[15px] font-medium leading-snug text-[#fffaf1] [text-shadow:0_1px_12px_rgba(30,16,6,0.55)] sm:text-[17px] xl:mt-[1.1cqw] xl:text-[clamp(0.95rem,1.15cqw,1.5rem)]">
          Discover quality, handcrafted furniture made to bring warmth and timeless style to every
          room.
        </p>
        </div>
        </div>
      </section>
    </>
  )
}
