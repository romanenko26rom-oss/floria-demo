"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const REVEAL_RADIUS = 260;
const HIDDEN_MASK =
  "radial-gradient(circle 0px at -9999px -9999px, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%)";

interface HeroSpotlightProps {
  children: React.ReactNode;
}

export function HeroSpotlight({ children }: HeroSpotlightProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const glowLayerRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(false);

  const activeRef = useRef(false);
  const targetRef = useRef({ x: -9999, y: -9999 });
  const currentRef = useRef({ x: -9999, y: -9999 });
  const rafIdRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const applySpotlight = useCallback((x: number, y: number) => {
    const xPx = `${x.toFixed(2)}px`;
    const yPx = `${y.toFixed(2)}px`;

    const maskGradient = `radial-gradient(circle ${REVEAL_RADIUS}px at ${xPx} ${yPx}, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.98) 42%, rgba(0, 0, 0, 0.72) 68%, rgba(0, 0, 0, 0.22) 86%, rgba(0, 0, 0, 0) 100%)`;
    const glowGradient = `radial-gradient(circle ${REVEAL_RADIUS}px at ${xPx} ${yPx}, rgba(255, 255, 255, 0) 58%, rgba(255, 240, 200, 0.22) 82%, rgba(255, 255, 255, 0.08) 93%, rgba(255, 255, 255, 0) 100%)`;

    const revealEl = revealLayerRef.current;
    if (revealEl) {
      revealEl.style.setProperty("mask-image", maskGradient);
      revealEl.style.setProperty("-webkit-mask-image", maskGradient);
    }

    const glowEl = glowLayerRef.current;
    if (glowEl) {
      glowEl.style.backgroundImage = glowGradient;
    }
  }, []);

  const clearMask = useCallback(() => {
    const revealEl = revealLayerRef.current;
    if (revealEl) {
      revealEl.style.setProperty("mask-image", HIDDEN_MASK);
      revealEl.style.setProperty("-webkit-mask-image", HIDDEN_MASK);
    }
    const glowEl = glowLayerRef.current;
    if (glowEl) {
      glowEl.style.backgroundImage = "none";
    }
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastTimeRef.current = 0;
  }, []);

  const startAnimation = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now: number) => {
      const dt =
        lastTimeRef.current > 0
          ? Math.min((now - lastTimeRef.current) / 1000, 0.05)
          : 1 / 60;
      lastTimeRef.current = now;

      // Smooth frame-rate-independent lerp (~0.15 at 60fps)
      const alpha = prefersReducedMotion ? 1 : 1 - Math.exp(-10 * dt);

      const dx = targetRef.current.x - currentRef.current.x;
      const dy = targetRef.current.y - currentRef.current.y;

      currentRef.current.x += dx * alpha;
      currentRef.current.y += dy * alpha;

      applySpotlight(currentRef.current.x, currentRef.current.y);

      if (Math.hypot(dx, dy) > 0.15 && activeRef.current) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current.x = targetRef.current.x;
        currentRef.current.y = targetRef.current.y;
        applySpotlight(currentRef.current.x, currentRef.current.y);
        rafIdRef.current = null;
        lastTimeRef.current = 0;
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applySpotlight]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") return;

      const el = containerRef.current;
      if (!el) return;

      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      targetRef.current.x = x;
      targetRef.current.y = y;

      if (!activeRef.current) {
        currentRef.current.x = x;
        currentRef.current.y = y;
        applySpotlight(x, y);
        activeRef.current = true;
        setIsVisible(true);
      }

      startAnimation();
    },
    [applySpotlight, startAnimation]
  );

  const handleHide = useCallback(() => {
    activeRef.current = false;
    stopAnimation();
    setIsVisible(false);

    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!activeRef.current) {
        clearMask();
      }
      hideTimerRef.current = null;
    }, 260);
  }, [clearMask, stopAnimation]);

  useEffect(() => {
    clearMask();
    const onWindowBlur = () => handleHide();
    const onDocumentMouseLeave = () => handleHide();
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("mouseleave", onDocumentMouseLeave);
    return () => {
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("mouseleave", onDocumentMouseLeave);
      stopAnimation();
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [clearMask, handleHide, stopAnimation]);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handleHide}
      className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-black text-white"
    >
      {/* Base Hero Image (BG_IMAGE_2) — unaltered, full-bleed behind reveal and UI */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/bg-image-2.jpg"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center select-none"
        />
      </div>

      {/* Reveal Image (BG_IMAGE_1) — strictly masked to 260px soft circular spotlight centered on cursor */}
      <div
        ref={revealLayerRef}
        aria-hidden="true"
        className={`hero-spotlight-mask pointer-events-none absolute inset-0 z-[1] transition-opacity duration-250 ease-out ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <Image
          src="/images/bg-base.jpg"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center select-none"
        />
      </div>

      {/* Soft glowing feathered edge synced to the 260px cursor spotlight */}
      <div
        ref={glowLayerRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-250 ease-out ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Existing Hero UI & 3D Character Layer — unboxed z-stacking so z-[1000] sits above all elements */}
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}
