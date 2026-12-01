const FOOTER_NAV = [
  { label: "/WORLD", href: "#world" },
  { label: "/CREATURES", href: "#creatures" },
  { label: "/STORIES", href: "#stories" },
  { label: "/PROLOGUE", href: "#" },
] as const;

const SOCIAL_LINKS = [
  { label: "/INSTAGRAM", href: "https://instagram.com" },
  { label: "/BEHANCE", href: "https://behance.net" },
  { label: "/X", href: "https://x.com" },
  { label: "/ARCHIVE", href: "#creatures" },
] as const;

export function FloriaFooter() {
  return (
    <footer
      id="stories"
      aria-label="FLORIA colophon and footer"
      className="relative w-full overflow-hidden border-t border-white/10 bg-black text-white"
    >
      {/* Subtle atmospheric dark radial sheen at the top fold */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <div className="mx-auto flex w-full max-w-[1600px] flex-col px-6 pt-20 pb-10 sm:px-10 sm:pt-28 sm:pb-12 md:px-14 lg:px-16 lg:pt-36">
        {/* Upper Art-Book Colophon Row */}
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-8">
          {/* Brand Statement */}
          <div className="md:col-span-5 lg:col-span-5">
            <div className="mb-5 inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#F2B8C6]"
              />
              <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/50">
                Colophon &middot; Monograph Vol. I
              </span>
            </div>
            <p className="max-w-md text-lg font-normal leading-[1.55] tracking-[-0.01em] text-white/85 sm:text-xl lg:text-[22px]">
              FLORIA is a living digital archive of hand-woven creatures, hidden
              sanctuaries, and quiet wonders&mdash;crafted to be discovered
              slowly.
            </p>
            <p className="mt-6 text-[10.5px] uppercase tracking-[0.24em] text-white/35">
              35&deg;41&prime;N &middot; Uncharted Thread Realm &middot; Edition
              01
            </p>
          </div>

          {/* Navigation Column */}
          <div className="grid grid-cols-2 gap-10 sm:gap-12 md:col-span-7 md:grid-cols-3 lg:col-span-6 lg:col-start-7">
            <nav aria-label="Footer navigation">
              <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">
                Index
              </p>
              <ul className="space-y-3.5">
                {FOOTER_NAV.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-white/75 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-[13px]"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="inline-block opacity-0 transition-all duration-200 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transform-none"
                      >
                        &rarr;
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">
                Channels
              </p>
              <ul className="space-y-3.5">
                {SOCIAL_LINKS.map((item) => {
                  const isExternal = item.href.startsWith("http");
                  return (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-white/75 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-[13px]"
                      >
                        <span>{item.label}</span>
                        {isExternal && (
                          <span
                            aria-hidden="true"
                            className="text-[10px] text-white/40 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transform-none"
                          >
                            &#8599;
                          </span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="col-span-2 border-t border-white/10 pt-8 md:col-span-1 md:border-t-0 md:pt-0">
              <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">
                Field Notes
              </p>
              <p className="text-xs leading-[1.7] text-white/50">
                All specimens catalogued under twilight silence. New biomes
                emerge with each turning season.
              </p>
              <div className="mt-5 flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#8FB996]"
                />
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                  Archive Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Oversized Art-Book Back-Plate Wordmark */}
        <div className="hero-frame mt-20 mb-10 w-full select-none sm:mt-28 sm:mb-12 lg:mt-36 lg:mb-14">
          <div className="grid grid-cols-1 items-end justify-items-center gap-2 pb-3 text-center text-[9.5px] uppercase tracking-[0.28em] text-white/30 sm:grid-cols-3 sm:pb-4 sm:text-[10px]">
            <span className="sm:justify-self-start sm:text-left">
              Final Plate
            </span>
            <span className="justify-self-center text-center">
              Floria &mdash; Digital Field Exhibition
            </span>
            <span className="sm:justify-self-end sm:text-right">
              End of Volume I
            </span>
          </div>
          <p
            aria-hidden="true"
            className="footer-wordmark-display text-center font-bold uppercase text-white"
          >
            FLORIA
          </p>
        </div>

        {/* Minimal Copyright Baseline — 3-column grid so center line sits mathematically dead-center */}
        <div className="grid grid-cols-1 items-center justify-items-center gap-4 border-t border-white/10 pt-6 text-center text-[10px] uppercase tracking-[0.22em] text-white/40 sm:text-[10.5px] md:grid-cols-3">
          <p className="md:justify-self-start md:text-left">
            &copy; 2026 FLORIA. All rights reserved.
          </p>
          <p className="justify-self-center text-center text-white/35">
            Created in Pure Darkness &amp; Thread
          </p>
          <a
            href="#"
            className="group inline-flex items-center justify-center gap-2 text-white/60 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:justify-self-end"
          >
            <span>Return to Top</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            >
              &uarr;
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
