import { FloriaArchiveSection } from "./components/FloriaArchiveSection";
import { FloriaFooter } from "./components/FloriaFooter";
import { HeroCharacter3D } from "./components/HeroCharacter3D";
import { HeroSpotlight } from "./components/HeroSpotlight";
import { WorldDiscoverySection } from "./components/WorldDiscoverySection";

const NAV_ITEMS = [
  { label: "/WORLD", href: "#world" },
  { label: "/CREATURES", href: "#creatures" },
  { label: "/STORIES", href: "#stories" },
] as const;

export default function Home() {
  return (
    <>
      <HeroSpotlight>
        {/* Interactive 3D Character centered in the hero — eyes & head follow the cursor */}
        <HeroCharacter3D />

        <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-6 pt-7 pb-8 sm:px-10 sm:pt-9 sm:pb-10 md:px-14 md:pt-11 md:pb-12 lg:px-16">
          {/* Top Navigation — mirrors OBSIDIAN (left) and /INSTAGRAM /BEHANCE /X (right) */}
          <header className="relative z-20 flex items-center justify-between gap-4">
            <a
              href="#"
              aria-label="FLORIA home"
              className="header-text-legible text-sm font-bold uppercase tracking-[0.26em] text-white transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-base"
            >
              FLORIA
            </a>

            <nav aria-label="Primary navigation">
              <ul className="flex items-center gap-5 sm:gap-9 md:gap-12 lg:gap-16">
                {NAV_ITEMS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="header-text-legible relative py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-200 hover:opacity-90 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-[13px]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </header>

          {/* Main Hero Composition — FLORIA centered horizontally and positioned 20% above vertical center */}
          <main className="flex flex-1 flex-col">
            {/* Upper proportional spacer (30%) */}
            <div aria-hidden="true" className="min-h-8 flex-[3]" />

            {/* Dominant Hero Centerpiece */}
            <section
              aria-labelledby="hero-heading"
              className="hero-frame relative z-10 flex w-full flex-col items-center"
            >
              <div className="w-fit max-w-full text-center">
                <p className="header-text-legible mb-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:mb-3.5 sm:text-xs md:text-[13px]">
                  Enter a world where creatures come alive
                </p>
                <h1
                  id="hero-heading"
                  className="hero-headline select-none text-center font-bold uppercase text-white"
                >
                  FLORIA
                </h1>
              </div>
            </section>

            {/* Lower proportional spacer (70%) — shifts the headline 20% toward the top from page center */}
            <div aria-hidden="true" className="min-h-10 flex-[7]" />

            {/* Bottom Row — Description (bottom-left) & CTA Buttons (bottom-right) */}
            <footer className="relative z-20 flex flex-col items-start justify-between gap-7 md:flex-row md:items-end md:gap-10">
              <p className="header-text-legible max-w-[330px] text-sm font-medium leading-[1.55] tracking-[0.01em] text-white sm:max-w-[360px] sm:text-[15px]">
                An immersive world of curious creatures, magical places, and
                stories waiting to be discovered.
              </p>

              <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:flex-nowrap">
                <a
                  href="#world"
                  className="header-text-legible group inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap border border-white/80 bg-black/55 px-6 text-xs font-semibold tracking-[0.04em] text-white backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:flex-initial sm:text-[13px]"
                >
                  <span>Explore Floria</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none"
                  >
                    &rarr;
                  </span>
                </a>

                <a
                  href="#creatures"
                  className="group inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap border border-white bg-white px-6 text-xs font-semibold tracking-[0.04em] text-black transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:flex-initial sm:text-[13px]"
                >
                  <span>Meet the Creatures</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none"
                  >
                    &rarr;
                  </span>
                </a>
              </div>
            </footer>
          </main>
        </div>
      </HeroSpotlight>

      <WorldDiscoverySection />

      <FloriaArchiveSection />

      <FloriaFooter />
    </>
  );
}
