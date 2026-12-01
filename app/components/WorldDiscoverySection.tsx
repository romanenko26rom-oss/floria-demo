"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function remap(v: number, inMin: number, inMax: number): number {
  return clamp01((v - inMin) / (inMax - inMin));
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface TextMotionConfig {
  start: number;
  end: number;
  baseRotate: number;
  exitX: number;
  exitY: number;
  exitZ: number;
  exitRotate: number;
  exitScale: number;
  parallaxY: number;
  // 3D cursor interaction parameters
  depth: number; // Relative Z-plane depth (higher = closer to viewer, stronger parallax & Z-lift)
  tiltStrength: number; // Degrees of 3D rotateX / rotateY tilt under cursor proximity
  parallaxStrength: number; // Pixels of stereoscopic cursor shift
}

const TEXT_MOTION: readonly TextMotionConfig[] = [
  // 0: Top-left plate badge (foreground crisp tag)
  {
    start: 0.05,
    end: 0.34,
    baseRotate: -2,
    exitX: -95,
    exitY: -65,
    exitZ: 70,
    exitRotate: -9,
    exitScale: 0.9,
    parallaxY: -26,
    depth: 1.15,
    tiltStrength: 20,
    parallaxStrength: 22,
  },
  // 1: Upper-left editorial headline fragment (hero foreground piece)
  {
    start: 0.08,
    end: 0.42,
    baseRotate: 0,
    exitX: -140,
    exitY: -24,
    exitZ: 110,
    exitRotate: -4.5,
    exitScale: 0.94,
    parallaxY: -40,
    depth: 1.35,
    tiltStrength: 18,
    parallaxStrength: 28,
  },
  // 2: Mid-left vertical coordinates spine (mid-deep plane)
  {
    start: 0.06,
    end: 0.36,
    baseRotate: 180,
    exitX: -75,
    exitY: 50,
    exitZ: -40,
    exitRotate: 174,
    exitScale: 0.92,
    parallaxY: 30,
    depth: 0.65,
    tiltStrength: 14,
    parallaxStrength: 14,
  },
  // 3: Lower-left circular gallery seal (tactile hovering medallion)
  {
    start: 0.12,
    end: 0.46,
    baseRotate: -6,
    exitX: -95,
    exitY: 85,
    exitZ: 85,
    exitRotate: -44,
    exitScale: 0.76,
    parallaxY: 46,
    depth: 1.25,
    tiltStrength: 26,
    parallaxStrength: 26,
  },
  // 4: Top-right ghost numeral & chapter (deep background sculptural plane)
  {
    start: 0.07,
    end: 0.38,
    baseRotate: 2.5,
    exitX: 115,
    exitY: -70,
    exitZ: -60,
    exitRotate: 10,
    exitScale: 1.07,
    parallaxY: -34,
    depth: 0.55,
    tiltStrength: 14,
    parallaxStrength: 13,
  },
  // 5: Upper-right poetic editorial note (mid-foreground reading plane)
  {
    start: 0.13,
    end: 0.48,
    baseRotate: 1.5,
    exitX: 135,
    exitY: -18,
    exitZ: 75,
    exitRotate: 6,
    exitScale: 0.93,
    parallaxY: -18,
    depth: 1.05,
    tiltStrength: 19,
    parallaxStrength: 22,
  },
  // 6: Mid-right woven palette tag card (prominent floating exhibition swatch)
  {
    start: 0.15,
    end: 0.5,
    baseRotate: -3,
    exitX: 120,
    exitY: 55,
    exitZ: 95,
    exitRotate: -11,
    exitScale: 0.86,
    parallaxY: 36,
    depth: 1.3,
    tiltStrength: 24,
    parallaxStrength: 25,
  },
  // 7: Bottom-right scroll whisper (subtle mid plane)
  {
    start: 0.01,
    end: 0.2,
    baseRotate: 0,
    exitX: 0,
    exitY: 36,
    exitZ: 30,
    exitRotate: 0,
    exitScale: 0.96,
    parallaxY: 16,
    depth: 0.8,
    tiltStrength: 14,
    parallaxStrength: 15,
  },
];

interface CachedAnchor {
  cx: number; // Rest center X relative to stage
  cy: number; // Rest center Y relative to stage
}

export function WorldDiscoverySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const clipLayerRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const frameBorderRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let targetProgress = 0;
    let currentProgress = 0;

    // Smoothed pointer state in stage pixel coordinates + normalized [-1, 1]
    const pointerTarget = { nx: 0, ny: 0, px: 0, py: 0, weight: 0 };
    const pointerCurrent = { nx: 0, ny: 0, px: 0, py: 0, weight: 0 };

    // Cached rest centers of each text node relative to the stage (avoids getBoundingClientRect per frame)
    const anchors: (CachedAnchor | null)[] = TEXT_MOTION.map(() => null);

    let rafId: number | null = null;
    let lastTime = 0;
    let disposed = false;

    const measureAnchors = () => {
      const stageRect = stage.getBoundingClientRect();
      for (let i = 0; i < TEXT_MOTION.length; i++) {
        const el = textRefs.current[i];
        if (!el) {
          anchors[i] = null;
          continue;
        }
        // Temporarily clear transform so we measure exact layout anchor center
        const prevTransform = el.style.transform;
        el.style.transform = "none";
        const r = el.getBoundingClientRect();
        el.style.transform = prevTransform;
        anchors[i] =
          r.width > 0 || r.height > 0
            ? {
                cx: r.left - stageRect.left + r.width * 0.5,
                cy: r.top - stageRect.top + r.height * 0.5,
              }
            : null;
      }
    };

    const computeRawProgress = () => {
      const rect = section.getBoundingClientRect();
      const stageH = stage.clientHeight || window.innerHeight;
      const scrollDistance = Math.max(rect.height - stageH, 1);
      return clamp01(-rect.top / scrollDistance);
    };

    const renderFrame = (p: number) => {
      const vw = stage.clientWidth || window.innerWidth;
      const vh = stage.clientHeight || window.innerHeight;

      // Initial 9:16 portrait aperture — compact with generous negative space across desktop, tablet & mobile
      let initH = Math.min(Math.max(vh * 0.44, 240), 430);
      let initW = initH * (9 / 16);
      const maxInitW = vw < 640 ? vw * 0.52 : vw < 1024 ? vw * 0.36 : vw * 0.22;
      if (initW > maxInitW) {
        initW = maxInitW;
        initH = initW * (16 / 9);
      }

      // Smooth expansion from 9:16 portrait -> full-screen viewport
      const expandT = easeInOutQuart(remap(p, 0.04, 0.86));
      const curW = initW + (vw - initW) * expandT;
      const curH = initH + (vh - initH) * expandT;

      const insetX = Math.max(0, (vw - curW) * 0.5);
      const insetY = Math.max(0, (vh - curH) * 0.5);
      const cornerRadius = (1 - expandT) * 2;

      if (clipLayerRef.current) {
        const clipVal = `inset(${insetY.toFixed(2)}px ${insetX.toFixed(2)}px ${insetY.toFixed(2)}px ${insetX.toFixed(2)}px round ${cornerRadius.toFixed(2)}px)`;
        clipLayerRef.current.style.setProperty("clip-path", clipVal);
        clipLayerRef.current.style.setProperty("-webkit-clip-path", clipVal);
      }

      // Subtle cinematic zoom pullback & gentle vertical parallax inside the expanding aperture
      if (imageWrapRef.current) {
        const scale = prefersReducedMotion ? 1 : 1.15 - 0.15 * expandT;
        const parallaxOffset = prefersReducedMotion ? 0 : (1 - expandT) * 14;
        imageWrapRef.current.style.transform = `translate3d(0, ${parallaxOffset.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }

      // Fine exhibition hairline border matching the growing 9:16 frame
      if (frameBorderRef.current) {
        const borderOpacity = Math.max(0, 1 - remap(p, 0.45, 0.78));
        frameBorderRef.current.style.width = `${curW.toFixed(2)}px`;
        frameBorderRef.current.style.height = `${curH.toFixed(2)}px`;
        frameBorderRef.current.style.borderRadius = `${cornerRadius.toFixed(2)}px`;
        frameBorderRef.current.style.opacity = borderOpacity.toFixed(3);
      }

      // Soft inner shadow that dissolves completely as the artwork takes over full-screen
      if (vignetteRef.current) {
        const vigOpacity = Math.max(0, 1 - remap(p, 0.55, 0.85));
        vignetteRef.current.style.opacity = (vigOpacity * 0.35).toFixed(3);
      }

      // 3D cursor interaction + staggered scroll-exit transforms for each editorial text element
      const responsiveScale = vw < 640 ? 0.55 : vw < 1024 ? 0.8 : 1;
      const proximityRadius = vw < 768 ? 220 : 360;
      const ptrW = prefersReducedMotion ? 0 : pointerCurrent.weight;

      for (let i = 0; i < TEXT_MOTION.length; i++) {
        const el = textRefs.current[i];
        if (!el) continue;
        const cfg = TEXT_MOTION[i];
        const rawExit = remap(p, cfg.start, cfg.end);
        const exitT = easeOutCubic(rawExit);
        const opacity = 1 - exitT;

        // Attenuate 3D cursor motion as the element fades out on scroll
        const activeCursor = ptrW * (1 - exitT);

        // Global stereoscopic depth parallax + gentle ambient 3D tilt from cursor position
        const globalShiftX =
          -pointerCurrent.nx * cfg.parallaxStrength * responsiveScale * activeCursor;
        const globalShiftY =
          -pointerCurrent.ny * cfg.parallaxStrength * 0.8 * responsiveScale * activeCursor;
        let rotY = pointerCurrent.nx * (cfg.tiltStrength * 0.42) * activeCursor;
        let rotX = -pointerCurrent.ny * (cfg.tiltStrength * 0.38) * activeCursor;
        let liftZ = 0;
        let localShiftX = 0;
        let localShiftY = 0;

        // Local proximity 3D tilt + Z-lift when cursor approaches this specific element
        const anchor = anchors[i];
        if (anchor && activeCursor > 0.001) {
          const dx = pointerCurrent.px - anchor.cx;
          const dy = pointerCurrent.py - anchor.cy;
          const dist = Math.hypot(dx, dy);
          if (dist < proximityRadius) {
            const norm = 1 - dist / proximityRadius;
            const influence = norm * norm * activeCursor;
            rotY += (dx / proximityRadius) * cfg.tiltStrength * 1.45 * influence;
            rotX += -(dy / proximityRadius) * cfg.tiltStrength * 1.35 * influence;
            liftZ = 42 * cfg.depth * influence;
            localShiftX = dx * 0.075 * cfg.depth * influence;
            localShiftY = dy * 0.075 * cfg.depth * influence;
          }
        }

        // Scroll-driven lead parallax + 3D exit trajectory
        const leadParallax = prefersReducedMotion
          ? 0
          : clamp01(p / Math.max(cfg.end, 0.01)) * cfg.parallaxY * responsiveScale;

        const tx =
          (prefersReducedMotion ? 0 : cfg.exitX * responsiveScale * exitT) +
          globalShiftX +
          localShiftX;
        const ty =
          (prefersReducedMotion
            ? 0
            : leadParallax + cfg.exitY * responsiveScale * exitT) +
          globalShiftY +
          localShiftY;
        const tz =
          (prefersReducedMotion ? 0 : cfg.exitZ * exitT) + liftZ;
        const rotZ = prefersReducedMotion
          ? cfg.baseRotate
          : cfg.baseRotate + (cfg.exitRotate - cfg.baseRotate) * exitT;
        const sc = prefersReducedMotion ? 1 : 1 + (cfg.exitScale - 1) * exitT;

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      }
    };

    const tick = (now: number) => {
      if (disposed) return;

      const dt =
        lastTime > 0 ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      const scrollAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-12 * dt);
      const ptrAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);

      const scrollDiff = targetProgress - currentProgress;
      currentProgress += scrollDiff * scrollAlpha;

      const nxDiff = pointerTarget.nx - pointerCurrent.nx;
      const nyDiff = pointerTarget.ny - pointerCurrent.ny;
      const pxDiff = pointerTarget.px - pointerCurrent.px;
      const pyDiff = pointerTarget.py - pointerCurrent.py;
      const wDiff = pointerTarget.weight - pointerCurrent.weight;

      pointerCurrent.nx += nxDiff * ptrAlpha;
      pointerCurrent.ny += nyDiff * ptrAlpha;
      pointerCurrent.px += pxDiff * ptrAlpha;
      pointerCurrent.py += pyDiff * ptrAlpha;
      pointerCurrent.weight += wDiff * ptrAlpha;

      const settled =
        Math.abs(scrollDiff) < 0.00025 &&
        Math.abs(nxDiff) < 0.0005 &&
        Math.abs(nyDiff) < 0.0005 &&
        Math.abs(pxDiff) < 0.15 &&
        Math.abs(pyDiff) < 0.15 &&
        Math.abs(wDiff) < 0.001;

      if (settled) {
        currentProgress = targetProgress;
        pointerCurrent.nx = pointerTarget.nx;
        pointerCurrent.ny = pointerTarget.ny;
        pointerCurrent.px = pointerTarget.px;
        pointerCurrent.py = pointerTarget.py;
        pointerCurrent.weight = pointerTarget.weight;
        renderFrame(currentProgress);
        rafId = null;
        lastTime = 0;
        return;
      }

      renderFrame(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    const ensureAnimating = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleScroll = () => {
      targetProgress = computeRawProgress();
      ensureAnimating();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || prefersReducedMotion) return;
      const rect = stage.getBoundingClientRect();
      // Only activate while cursor is within or near the visible exhibition stage
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      const nx = Math.max(-1, Math.min(1, (localX / Math.max(rect.width, 1)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (localY / Math.max(rect.height, 1)) * 2 - 1));

      if (pointerTarget.weight === 0 && pointerCurrent.weight < 0.02) {
        // Snap initial pixel coords on first entry so proximity glow starts right under cursor
        pointerCurrent.px = localX;
        pointerCurrent.py = localY;
      }

      pointerTarget.nx = nx;
      pointerTarget.ny = ny;
      pointerTarget.px = localX;
      pointerTarget.py = localY;
      pointerTarget.weight = 1;
      ensureAnimating();
    };

    const handlePointerLeave = () => {
      pointerTarget.nx = 0;
      pointerTarget.ny = 0;
      pointerTarget.weight = 0;
      ensureAnimating();
    };

    const handleResize = () => {
      measureAnchors();
      targetProgress = computeRawProgress();
      currentProgress = targetProgress;
      renderFrame(currentProgress);
    };

    measureAnchors();
    targetProgress = computeRawProgress();
    currentProgress = targetProgress;
    renderFrame(currentProgress);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, []);

  return (
    <section
      id="world"
      ref={sectionRef}
      aria-label="Floria Blossom Valley — Scroll Exhibition"
      className="relative h-[340vh] w-full bg-black text-white"
    >
      <div
        ref={stageRef}
        className="sticky top-0 flex h-dvh w-full items-center justify-center overflow-hidden bg-black"
      >
        {/* Expanding Full-Viewport Image Masked Initially to a Centered 9:16 Portrait */}
        <div
          ref={clipLayerRef}
          style={{
            clipPath: "inset(28% 39% 28% 39% round 2px)",
            WebkitClipPath: "inset(28% 39% 28% 39% round 2px)",
          }}
          className="absolute inset-0 z-10 will-change-[clip-path]"
        >
          <div
            ref={imageWrapRef}
            className="relative h-full w-full will-change-transform"
          >
            <Image
              src="/images/floria-valley.jpg"
              alt="Blossom Valley of Floria — a knitted landscape of cherry blossom trees, cottages, and a winding path along a turquoise stream"
              fill
              unoptimized
              sizes="100vw"
              className="object-cover object-[52%_52%] select-none"
            />
          </div>

          {/* Subtle ambient vignette over the initial small portrait that fades completely on expansion */}
          <div
            ref={vignetteRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_48%,rgba(0,0,0,0.85)_100%)]"
          />
        </div>

        {/* Fine Exhibition Hairline Frame around the 9:16 Portrait (fades out before full-screen) */}
        <div
          ref={frameBorderRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 border border-white/20 shadow-[0_0_80px_rgba(242,184,198,0.06)]"
        />

        {/* 3D Perspective Stage for Asymmetric Editorial Constellation */}
        <div className="pointer-events-none absolute inset-0 z-30 select-none overflow-hidden [perspective:1100px] [transform-style:preserve-3d]">
          {/* 0: Top-Left Exhibition Plate Badge */}
          <div
            ref={(el) => {
              textRefs.current[0] = el;
            }}
            className="absolute top-[7%] left-[6%] sm:top-[10%] sm:left-[7%] md:top-[11%] md:left-[8%] will-change-transform [transform-style:preserve-3d]"
          >
            <div className="inline-flex items-center gap-2.5 border border-white/20 bg-white/[0.03] px-3 py-1.5 backdrop-blur-xs">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#F3E5AB]"
              />
              <span className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-white/85 sm:text-[10.5px]">
                Plate 01 &mdash; Blossom Valley
              </span>
            </div>
          </div>

          {/* 1: Upper-Left Editorial Mixed-Typography Statement */}
          <div
            ref={(el) => {
              textRefs.current[1] = el;
            }}
            className="absolute top-[14%] left-[6%] max-w-[230px] sm:top-[22%] sm:left-[7%] sm:max-w-[280px] md:left-[8%] lg:top-[24%] lg:max-w-[330px] will-change-transform [transform-style:preserve-3d]"
          >
            <p className="text-xl font-semibold leading-[1.05] tracking-[-0.025em] text-white sm:text-3xl lg:text-[42px]">
              Where wool
              <br />
              becomes{" "}
              <span className="hero-wordmark font-normal italic tracking-[0.01em] text-[#F2B8C6]">
                wonder
              </span>
            </p>
          </div>

          {/* 2: Mid-Left Vertical Rotated Coordinate Spine (tablet/desktop) */}
          <div
            ref={(el) => {
              textRefs.current[2] = el;
            }}
            className="hidden md:block absolute top-[44%] left-[4%] lg:left-[5%] origin-center [writing-mode:vertical-rl] will-change-transform [transform-style:preserve-3d]"
          >
            <span className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.28em] text-white/45">
              35&deg;41&prime;N &middot; Thread Realm &middot; Elev. 420m
            </span>
          </div>

          {/* 3: Lower-Left Circular Gallery Stamp (tablet/desktop) */}
          <div
            ref={(el) => {
              textRefs.current[3] = el;
            }}
            className="hidden md:flex absolute bottom-[12%] left-[9%] lg:left-[11%] h-24 w-24 lg:h-28 lg:w-28 flex-col items-center justify-center rounded-full border border-white/20 bg-white/[0.02] text-center will-change-transform [transform-style:preserve-3d]"
          >
            <span className="text-[8.5px] font-semibold uppercase tracking-[0.24em] text-[#8FB996]">
              Discovery
            </span>
            <span className="mt-1 hero-wordmark text-lg lg:text-xl italic text-white/90">
              No. 01
            </span>
            <span className="mt-1 text-[8px] uppercase tracking-[0.2em] text-white/45">
              Archive
            </span>
          </div>

          {/* 4: Top-Right Oversized Ghost Numeral & Chapter Label */}
          <div
            ref={(el) => {
              textRefs.current[4] = el;
            }}
            className="absolute top-[7%] right-[6%] text-right sm:top-[10%] sm:right-[7%] md:right-[8%] will-change-transform [transform-style:preserve-3d]"
          >
            <span
              aria-hidden="true"
              className="block text-5xl font-bold leading-none tracking-[-0.06em] text-white/[0.12] sm:text-7xl lg:text-8xl"
            >
              01
            </span>
            <span className="-mt-2.5 block text-[9.5px] font-semibold uppercase tracking-[0.24em] text-white/80 sm:-mt-4 sm:text-[11px]">
              Chapter I &mdash; The Path
            </span>
          </div>

          {/* 5: Upper-Right / Lower-Left Poetic Editorial Micro-Note */}
          <div
            ref={(el) => {
              textRefs.current[5] = el;
            }}
            className="absolute bottom-[13%] left-[6%] max-w-[235px] border-l border-[#F2B8C6]/50 pl-3 sm:bottom-auto sm:left-auto sm:top-[33%] sm:right-[6.5%] sm:max-w-[220px] md:right-[7.5%] lg:max-w-[250px] lg:pl-4 will-change-transform [transform-style:preserve-3d]"
          >
            <p className="text-[11.5px] font-normal leading-[1.6] text-white/75 sm:text-xs lg:text-[13px]">
              Every stitch holds a quiet path&mdash;woven in blush blossom,
              turquoise current, and timeless hush.
            </p>
          </div>

          {/* 6: Mid-Right Architectural Material / Biome Swatch Chip */}
          <div
            ref={(el) => {
              textRefs.current[6] = el;
            }}
            className="hidden sm:block absolute top-[62%] right-[6.5%] md:right-[9%] lg:right-[11%] will-change-transform [transform-style:preserve-3d]"
          >
            <div className="border border-white/15 bg-white/[0.03] px-3.5 py-2.5 backdrop-blur-xs">
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#F2B8C6]" />
                <span className="h-2 w-2 rounded-full bg-[#4BA3C3]" />
                <span className="h-2 w-2 rounded-full bg-[#8FB996]" />
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90">
                Hand-Woven Biome
              </p>
              <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.16em] text-white/45">
                Spring Equinox &middot; Soft Light
              </p>
            </div>
          </div>

          {/* 7: Bottom-Right Scroll Invitation */}
          <div
            ref={(el) => {
              textRefs.current[7] = el;
            }}
            className="absolute right-[6%] bottom-[6%] flex flex-col items-end gap-2 sm:right-[7%] sm:bottom-[9%] md:right-[8%] will-change-transform [transform-style:preserve-3d]"
          >
            <span className="text-[9.5px] font-medium uppercase tracking-[0.26em] text-white/60 sm:text-[10px]">
              Scroll to enter
            </span>
            <span
              aria-hidden="true"
              className="block h-7 w-px bg-gradient-to-b from-white/70 to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
