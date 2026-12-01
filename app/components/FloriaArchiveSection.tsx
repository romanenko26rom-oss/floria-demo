"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ArchiveEntry {
  id: string;
  index: string;
  name: string;
  latin: string;
  category: string;
  accent: string;
  coordinates: string;
  description: string;
  fieldNote: string;
  image: string;
  alt: string;
  aspectClass: string;
  gridClass: string;
  hoverRotateClass: string;
  parallaxSpeed: number;
  revealDelayMs: number;
}

const ARCHIVE_ENTRIES: readonly ArchiveEntry[] = [
  {
    id: "lumen-fox",
    index: "01",
    name: "Lumen Fox",
    latin: "Vulpes Filamenta",
    category: "Creature · Nocturnal",
    accent: "#F3E5AB",
    coordinates: "SPECIMEN 014 / SILK MOSS",
    description:
      "A lantern-tailed wanderer woven from amber wool whose footsteps leave brief embers along moonlit trails.",
    fieldNote: "Sighted only between dusk and first frost.",
    image: "/images/archive/lumen-fox.jpg",
    alt: "Lumen Fox — a mystical hand-knitted amber and indigo fox resting on dark mossy hills",
    aspectClass: "aspect-[4/5]",
    gridClass: "md:col-span-6 lg:col-span-5",
    hoverRotateClass: "md:hover:-rotate-[1.25deg] md:hover:-translate-y-1.5",
    parallaxSpeed: -22,
    revealDelayMs: 0,
  },
  {
    id: "whispering-spires",
    index: "02",
    name: "Whispering Spires",
    latin: "Caelum Loom",
    category: "Place · Highland",
    accent: "#9BB8E8",
    coordinates: "BIOME 007 / ELEV. 1,180M",
    description:
      "Ancient needle-carved peaks draped in indigo yarn clouds where wind hums through braided stone arches.",
    fieldNote: "Echoes return three seconds slower than spoken.",
    image: "/images/archive/whispering-spires.jpg",
    alt: "Whispering Spires — indigo and ivory knitted mountain peaks with glowing amber cliff lanterns",
    aspectClass: "aspect-[3/4]",
    gridClass: "md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-8 md:mt-28 lg:mt-36",
    hoverRotateClass: "md:hover:rotate-[1.4deg] md:hover:-translate-y-1.5",
    parallaxSpeed: 28,
    revealDelayMs: 120,
  },
  {
    id: "mossback-stag",
    index: "03",
    name: "Mossback Stag",
    latin: "Cervus Bryophyta",
    category: "Creature · Ancient",
    accent: "#F2B8C6",
    coordinates: "SPECIMEN 003 / DEEP CANOPY",
    description:
      "A silent forest guardian whose branched antlers bloom with tiny embroidered cherry blossoms and emerald lichen.",
    fieldNote: "Moves so slowly that streams bend around its hooves.",
    image: "/images/archive/mossback-stag.jpg",
    alt: "Mossback Stag — a knitted mossy forest stag with cherry-blossom embroidered antlers in misty woods",
    aspectClass: "aspect-[16/10]",
    gridClass: "md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-3 md:mt-10 lg:mt-16",
    hoverRotateClass: "md:hover:-rotate-[0.8deg] md:hover:-translate-y-1.5",
    parallaxSpeed: -14,
    revealDelayMs: 80,
  },
  {
    id: "tidebell-owl",
    index: "04",
    name: "Tidebell Owl",
    latin: "Strix Pelagica",
    category: "Creature · Coastal",
    accent: "#5CB8D1",
    coordinates: "SPECIMEN 029 / TURQUOISE DRIFT",
    description:
      "Perched above braided turquoise currents, this plush sentinel chimes softly whenever the tide reverses.",
    fieldNote: "Feathers hold the faint scent of cedar and sea salt.",
    image: "/images/archive/tidebell-owl.jpg",
    alt: "Tidebell Owl — a knitted teal and silver-cream owl perched above a glowing turquoise yarn stream",
    aspectClass: "aspect-[4/4.6]",
    gridClass: "md:col-span-5 lg:col-span-4 md:mt-20 lg:mt-28",
    hoverRotateClass: "md:hover:rotate-[1.35deg] md:hover:-translate-y-1.5",
    parallaxSpeed: 24,
    revealDelayMs: 60,
  },
  {
    id: "lantern-hollow",
    index: "05",
    name: "Lantern Hollow",
    latin: "Vallis Ignis",
    category: "Place · Sanctuary",
    accent: "#8FB996",
    coordinates: "BIOME 019 / UNDERGROWTH",
    description:
      "A hidden clearing of felted willow canopies where tiny arched doors glow warmly inside woven tree roots.",
    fieldNote: "Unmapped—found only by following drifting petals.",
    image: "/images/archive/lantern-hollow.jpg",
    alt: "Lantern Hollow — an enchanted knitted woodland clearing with tiny glowing root doors and fireflies",
    aspectClass: "aspect-[5/4]",
    gridClass: "md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-7 md:mt-4 lg:mt-6",
    hoverRotateClass: "md:hover:-rotate-[1.1deg] md:hover:-translate-y-1.5",
    parallaxSpeed: -20,
    revealDelayMs: 140,
  },
];

export function FloriaArchiveSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const cardWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ghostWordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [headerVisible, setHeaderVisible] = useState(false);
  const [ctaVisible, setCtaVisible] = useState(false);
  const [visibleCards, setVisibleCards] = useState<boolean[]>(() =>
    ARCHIVE_ENTRIES.map(() => false)
  );
  // Allows touch users to tap a card to inspect its hidden field note
  const [activeTouchId, setActiveTouchId] = useState<string | null>(null);

  // Staggered IntersectionObserver reveals
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          const kind = target.dataset.reveal;
          if (kind === "header") {
            setHeaderVisible(true);
            observer.unobserve(target);
          } else if (kind === "cta") {
            setCtaVisible(true);
            observer.unobserve(target);
          } else if (kind === "card") {
            const idx = Number(target.dataset.cardIndex);
            if (!Number.isNaN(idx)) {
              setVisibleCards((prev) => {
                if (prev[idx]) return prev;
                const next = [...prev];
                next[idx] = true;
                return next;
              });
            }
            observer.unobserve(target);
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );

    if (headerRef.current) observer.observe(headerRef.current);
    if (ctaRef.current) observer.observe(ctaRef.current);
    for (const el of cardWrapRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Subtle scroll-linked parallax on cards and oversized floating background words
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let rafId: number | null = null;
    let disposed = false;

    const updateParallax = () => {
      rafId = null;
      if (disposed) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight || 900;
      const secRect = section.getBoundingClientRect();

      // Skip work when section is far outside viewport
      if (secRect.bottom < -vh * 0.5 || secRect.top > vh * 1.5) return;

      const scaleFactor = vw < 768 ? 0.32 : vw < 1024 ? 0.65 : 1;

      // Per-card subtle vertical depth parallax
      for (let i = 0; i < ARCHIVE_ENTRIES.length; i++) {
        const el = cardWrapRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const centerOffset = (r.top + r.height * 0.5 - vh * 0.5) / vh;
        const clamped = Math.max(-1.2, Math.min(1.2, centerOffset));
        const shiftY = clamped * ARCHIVE_ENTRIES[i].parallaxSpeed * scaleFactor;
        el.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
      }

      // Oversized floating background typography slow horizontal drift
      const secProgress = Math.max(
        0,
        Math.min(1, (vh - secRect.top) / Math.max(secRect.height + vh, 1))
      );
      const driftA = (secProgress - 0.5) * -90 * scaleFactor;
      const driftB = (secProgress - 0.5) * 85 * scaleFactor;
      const driftC = (secProgress - 0.5) * -70 * scaleFactor;

      if (ghostWordRefs.current[0]) {
        ghostWordRefs.current[0].style.transform = `translate3d(${driftA.toFixed(1)}px, 0, 0)`;
      }
      if (ghostWordRefs.current[1]) {
        ghostWordRefs.current[1].style.transform = `translate3d(${driftB.toFixed(1)}px, 0, 0)`;
      }
      if (ghostWordRefs.current[2]) {
        ghostWordRefs.current[2].style.transform = `translate3d(${driftC.toFixed(1)}px, 0, 0)`;
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      id="creatures"
      ref={sectionRef}
      aria-labelledby="discover-floria-heading"
      className="relative w-full overflow-hidden bg-black text-white"
    >
      {/* Seamless dark atmospheric transition from the full-screen discovery artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black via-black/95 to-transparent"
      />

      {/* Oversized Floating Archival Background Words (subtle scroll drift) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <span
          ref={(el) => {
            ghostWordRefs.current[0] = el;
          }}
          className="absolute top-[13%] -left-[4%] whitespace-nowrap text-[20vw] font-bold leading-none tracking-[-0.06em] text-white/[0.024] will-change-transform sm:text-[16vw]"
        >
          SPECIMENS
        </span>
        <span
          ref={(el) => {
            ghostWordRefs.current[1] = el;
          }}
          className="absolute top-[49%] -right-[6%] whitespace-nowrap text-[19vw] font-bold leading-none tracking-[-0.06em] text-white/[0.024] will-change-transform sm:text-[15vw]"
        >
          UNMAPPED
        </span>
        <span
          ref={(el) => {
            ghostWordRefs.current[2] = el;
          }}
          className="absolute bottom-[14%] -left-[2%] whitespace-nowrap text-[18vw] font-bold leading-none tracking-[-0.06em] text-white/[0.022] will-change-transform sm:text-[14vw]"
        >
          BIOMES
        </span>
      </div>

      {/* Main Exhibition Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-6 pt-28 pb-28 sm:px-10 sm:pt-36 sm:pb-36 md:px-14 lg:px-16 lg:pt-44 lg:pb-44">
        {/* Top Archival Coordinate Rail */}
        <div className="mb-14 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 text-[9.5px] font-medium uppercase tracking-[0.26em] text-white/40 sm:mb-20 sm:text-[10.5px]">
          <div className="inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#8FB996]"
            />
            <span>Floria Discovery &middot; Field Journal 01</span>
          </div>
          <span className="hidden sm:inline">
            Taxonomy of Woven Fauna &amp; Hidden Geographies
          </span>
          <span>05 Catalogued Entries</span>
        </div>

        {/* Section Heading & Editorial Introduction */}
        <div
          ref={headerRef}
          data-reveal="header"
          className={`grid grid-cols-1 gap-10 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none md:grid-cols-12 md:items-end md:gap-8 ${
            headerVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-8 opacity-0"
          }`}
        >
          <div className="md:col-span-7 lg:col-span-8">
            <p className="mb-4 text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#F2B8C6]/85 sm:text-xs">
              Digital Archive &mdash; Volume I
            </p>
            <h2
              id="discover-floria-heading"
              className="text-5xl font-bold uppercase leading-[0.88] tracking-[-0.04em] text-white sm:text-7xl lg:text-[104px]"
            >
              Discover
              <span className="mt-1 block sm:mt-2">
                Floria
                <span className="ml-3 align-baseline hero-wordmark text-2xl font-normal italic normal-case tracking-[0.02em] text-white/35 sm:ml-5 sm:text-4xl lg:text-5xl">
                  (archive)
                </span>
              </span>
            </h2>
          </div>

          <div className="md:col-span-5 lg:col-span-4 md:pb-2">
            <p className="max-w-sm border-l border-white/20 pl-4 text-sm font-normal leading-[1.65] text-white/75 sm:text-[15px]">
              Venture beyond the valley into an uncharted record of nocturnal
              creatures, hand-woven sanctuaries, and places that only reveal
              themselves to patient eyes.
            </p>
            <div className="mt-5 flex items-center gap-4 pl-4 text-[9.5px] uppercase tracking-[0.24em] text-white/40">
              <span>LAT 35&deg;41&prime;N</span>
              <span aria-hidden="true">/</span>
              <span>LON 139&deg;45&prime;E</span>
              <span aria-hidden="true">/</span>
              <span>SCALE 1:12</span>
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Archive Grid */}
        <div className="relative mt-20 sm:mt-28 lg:mt-36">
          {/* Curated Marginalia Marker in Negative Space (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex absolute top-[18%] left-[48%] z-0 -translate-x-1/2 flex-col items-center gap-3 text-center select-none"
          >
            <span className="h-12 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <span className="text-[9.5px] uppercase tracking-[0.3em] text-white/30">
              Observation Log
            </span>
            <span className="hero-wordmark text-xs italic text-white/45">
              Handle with stillness
            </span>
          </div>

          {/* Curated Marginalia Marker Between Band 2 & Band 3 (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex absolute top-[63%] right-[4%] z-0 origin-center [writing-mode:vertical-rl] items-center gap-3 select-none"
          >
            <span className="text-[9.5px] uppercase tracking-[0.32em] text-white/30">
              Fiber Flora &middot; Nocturnal Specimens &middot; Plate 01&ndash;05
            </span>
          </div>

          <div className="grid grid-cols-1 gap-y-20 sm:gap-y-24 md:grid-cols-12 md:gap-x-8 md:gap-y-20 lg:gap-x-10">
            {ARCHIVE_ENTRIES.map((entry, idx) => {
              const isVisible = visibleCards[idx];
              const isTouchOpen = activeTouchId === entry.id;

              return (
                <div
                  key={entry.id}
                  ref={(el) => {
                    cardWrapRefs.current[idx] = el;
                  }}
                  data-reveal="card"
                  data-card-index={idx}
                  className={`${entry.gridClass} will-change-transform`}
                >
                  <article
                    style={{
                      transitionDelay: isVisible
                        ? `${entry.revealDelayMs}ms`
                        : "0ms",
                    }}
                    className={`transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none ${
                      isVisible
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-10 scale-[0.965] opacity-0"
                    }`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      aria-expanded={isTouchOpen}
                      onPointerUp={(e) => {
                        if (e.pointerType === "touch") {
                          setActiveTouchId((prev) =>
                            prev === entry.id ? null : entry.id
                          );
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveTouchId((prev) =>
                            prev === entry.id ? null : entry.id
                          );
                        }
                      }}
                      className={`group relative cursor-pointer border border-white/12 bg-white/[0.02] p-3.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/30 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:p-4 ${entry.hoverRotateClass}`}
                    >
                      {/* Top Specimen Metadata Strip */}
                      <div className="mb-3 flex items-center justify-between gap-2 text-[9.5px] font-medium uppercase tracking-[0.22em] text-white/45 transition-colors duration-300 group-hover:text-white/75">
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full transition-transform duration-300 group-hover:scale-125"
                            style={{ backgroundColor: entry.accent }}
                          />
                          <span>{entry.category}</span>
                        </span>
                        <span className="font-mono text-[9.5px] tracking-[0.18em] text-white/35 group-hover:text-white/65">
                          NO. {entry.index}
                        </span>
                      </div>

                      {/* Image Frame with Smooth Zoom & Subtle Corner Registration Marks */}
                      <div
                        className={`relative isolate w-full overflow-hidden bg-neutral-950 ${entry.aspectClass}`}
                      >
                        <Image
                          src={entry.image}
                          alt={entry.alt}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 55vw, 45vw"
                          className="z-0 object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] motion-reduce:transform-none select-none"
                        />

                        {/* Subtle moody edge shading */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/55 via-transparent to-black/15 transition-opacity duration-500 group-hover:opacity-70"
                        />

                        {/* Exhibition Corner Crosshair Registration Marks (appear sharper on hover) */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-2.5 left-2.5 z-20 h-3 w-3 border-t border-l border-white/45 opacity-0 transition-all duration-300 group-hover:opacity-90"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 h-3 w-3 border-r border-b border-white/45 opacity-0 transition-all duration-300 group-hover:opacity-90"
                        />

                        {/* Floating Coordinates Micro-Chip — cleanly layered above image and revealed on hover/focus/tap */}
                        <div
                          className={`pointer-events-none absolute bottom-3 left-3 z-20 border border-white/35 bg-black/85 px-3 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.22em] text-white shadow-[0_4px_16px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-all duration-300 ease-out ${
                            isTouchOpen
                              ? "translate-y-0 opacity-100"
                              : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                          }`}
                        >
                          {entry.coordinates}
                        </div>
                      </div>

                      {/* Typography & Mysterious Editorial Copy */}
                      <div className="mt-4 px-0.5 pb-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <h3 className="text-xl font-semibold tracking-[-0.02em] text-white transition-transform duration-300 ease-out group-hover:translate-x-1 sm:text-2xl">
                            {entry.name}
                          </h3>
                          <span className="hero-wordmark text-xs italic tracking-[0.03em] text-white/40 transition-colors duration-300 group-hover:text-white/75 sm:text-sm">
                            {entry.latin}
                          </span>
                        </div>

                        <p className="mt-2.5 text-xs font-normal leading-[1.65] text-white/65 transition-colors duration-300 group-hover:text-white/85 sm:text-[13.5px]">
                          {entry.description}
                        </p>

                        {/* Expanding Field Note Detail Revealed on Hover / Tap */}
                        <div className="mt-4 overflow-hidden">
                          <div
                            className={`h-px w-full origin-left bg-gradient-to-r from-white/35 via-white/15 to-transparent transition-transform duration-500 ease-out ${
                              isTouchOpen
                                ? "scale-x-100"
                                : "scale-x-[0.22] group-hover:scale-x-100"
                            }`}
                          />
                          <div
                            className={`mt-2.5 flex items-start justify-between gap-3 text-[10.5px] leading-[1.5] transition-all duration-400 ${
                              isTouchOpen
                                ? "translate-y-0 opacity-100"
                                : "translate-y-1 opacity-55 group-hover:translate-y-0 group-hover:opacity-100"
                            }`}
                          >
                            <p className="text-white/70">
                              <span
                                className="mr-1.5 font-semibold uppercase tracking-[0.18em]"
                                style={{ color: entry.accent }}
                              >
                                Field Note:
                              </span>
                              {entry.fieldNote}
                            </p>
                            <span
                              aria-hidden="true"
                              className="shrink-0 text-white/50 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white"
                            >
                              &rarr;
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing Centered CTA — "ENTER THE WORLD →" */}
        <div
          ref={ctaRef}
          data-reveal="cta"
          className={`mt-28 flex flex-col items-center text-center transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none sm:mt-36 lg:mt-44 ${
            ctaVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <span
            aria-hidden="true"
            className="mb-8 block h-16 w-px bg-gradient-to-b from-transparent via-white/30 to-white/10"
          />
          <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.3em] text-white/45 sm:text-[11px]">
            End of Field Index &middot; Beyond the Archive
          </p>
          <p className="mb-10 max-w-md hero-wordmark text-xl italic text-white/80 sm:text-2xl">
            Every thread leads deeper into the unseen.
          </p>
          <a
            href="#world"
            className="group relative inline-flex h-14 items-center justify-center gap-4 overflow-hidden border border-white/70 bg-transparent px-9 text-xs font-semibold uppercase tracking-[0.22em] text-white transition-colors duration-300 hover:border-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:h-16 sm:px-12 sm:text-[13px]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-white transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100 motion-reduce:transition-none"
            />
            <span>Enter the World</span>
            <span
              aria-hidden="true"
              className="inline-block text-base transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transform-none"
            >
              &rarr;
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
