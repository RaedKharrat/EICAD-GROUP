"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

/**
 * One IntersectionObserver for the whole site.
 *  - `data-reveal`        fades and rises into place
 *  - `data-reveal="wipe"` opens its children (photos) from the bottom edge
 *
 * Reveals run through the Web Animations API (compositor-friendly, no
 * per-frame JS) and never change attributes React manages, so they can't
 * cause hydration mismatches. Elements start hidden from first paint via
 * the `data-js` flag set by an inline script in the root layout.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();

    const reveal = (el: HTMLElement) => {
      const delay = (parseFloat(getComputedStyle(el).getPropertyValue("--reveal-delay")) || 0) * 1000;
      const opts: KeyframeAnimationOptions = { delay, fill: "forwards" };

      if (el.dataset.reveal === "wipe") {
        for (const child of Array.from(el.children)) {
          child.animate(
            [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
            { ...opts, duration: reduced ? 0 : 1200, easing: EASE_IN_OUT }
          );
        }
      } else {
        el.animate(
          [
            { opacity: 0, transform: "translate3d(0, 28px, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
          ],
          { ...opts, duration: reduced ? 0 : 900, easing: EASE_OUT }
        );
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          reveal(entry.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 }
    );

    const scan = () => {
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };

    scan();
    root.dataset.js = "ready";

    // Content rendered later (filters, client components) is picked up too
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
