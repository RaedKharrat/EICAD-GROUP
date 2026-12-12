"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    /** Site-wide Lenis instance, for scripted scrolling (see lib/scroll.ts) */
    __lenis?: Lenis;
  }
}

/**
 * Site-wide smooth scrolling (Lenis) kept in sync with GSAP ScrollTrigger.
 * Skipped entirely for visitors who prefer reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    // Web fonts change text heights: re-measure scroll animations once they land
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: -80 },
      autoRaf: false,
    });

    lenis.on("scroll", ScrollTrigger.update);
    window.__lenis = lenis;

    // Hold scrolling while the home-page logo intro plays
    const pause = () => lenis.stop();
    const resume = () => lenis.start();
    if (document.querySelector('[data-intro="playing"]')) pause();
    window.addEventListener("eicad:intro-start", pause);
    window.addEventListener("eicad:intro-done", resume);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("eicad:intro-start", pause);
      window.removeEventListener("eicad:intro-done", resume);
      gsap.ticker.remove(tick);
      if (window.__lenis === lenis) delete window.__lenis;
      lenis.destroy();
    };
  }, []);

  return null;
}
