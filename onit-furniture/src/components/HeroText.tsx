// Big headline. On desktop it sits in the open space on the left (over the plant and
// shelves) and its size is tied to where the chair starts, so it never reaches the chair.
// On smaller screens it drops to the bottom, where the chair is only thin legs.
export default function HeroText() {
  return (
    <>
      {/* Soft shade behind the text so cream letters stay readable over the bright shelves */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden xl:block"
        style={{
          background:
            'radial-gradient(ellipse 30% 40% at 21% 41%, rgba(34,19,8,0.5), rgba(34,19,8,0) 72%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#22130a]/55 via-[#22130a]/15 to-transparent xl:hidden"
      />

      {/* Outer box only positions; the inner box animates (a transform on both would clash) */}
      <section className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-6 pb-9 text-center sm:px-10 sm:pb-12 xl:inset-x-auto xl:bottom-auto xl:left-[8vw] xl:top-[41%] xl:-translate-y-1/2 xl:p-0">
        <div className="animate-rise" style={{ animationDelay: '0.35s' }}>
        <h1
          className="bg-gradient-to-b from-[#fffdf8] to-[#f0dcbc] bg-clip-text font-extrabold leading-[0.98] tracking-[-0.025em] text-transparent [filter:drop-shadow(0_3px_14px_rgba(30,16,6,0.38))] text-[clamp(2.3rem,9.5vw,3.6rem)] sm:text-[clamp(3rem,8vw,5rem)] xl:text-[clamp(2.4rem,calc((min(43.8vw,65vw-37.7vh)-11vw)/7.6),6.4rem)]"
        >
          Furnish Your
          <br />
          Perfect Space
        </h1>
        <p className="mx-auto mt-4 max-w-[24em] text-[15px] font-medium leading-snug text-[#fffaf1] [text-shadow:0_1px_12px_rgba(30,16,6,0.55)] sm:text-[17px] xl:mt-[1.1vw] xl:text-[clamp(0.95rem,1.15vw,1.5rem)]">
          Discover quality, handcrafted furniture made to bring warmth and timeless style to every
          room.
        </p>
        </div>
      </section>
    </>
  )
}
