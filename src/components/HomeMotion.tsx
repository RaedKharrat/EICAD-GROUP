"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll-linked motion for the home page, kept to three scrubbed effects
 * that only touch transform/opacity (and a few SVG line offsets):
 *  - hero photo drifts slower than the page (depth)
 *  - studio statement lights up word by word as the logo towers are drawn
 *  - the process line draws and lights each step
 * One-shot reveals are handled by CSS + RevealObserver, not here.
 */
export default function HomeMotion({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
          small: "(max-width: 900px)",
        },
        (ctx) => {
          const { motion, small } = ctx.conditions as Record<string, boolean>;
          const steps = gsap.utils.toArray<HTMLElement>(".js-step");

          if (!motion) {
            steps.forEach((s) => s.classList.add("is-active"));
            gsap.set(".js-process-line", { scaleX: 1, scaleY: 1 });
            return;
          }

          // Hero depth
          gsap.to(".js-hero-media", {
            yPercent: 3.5,
            ease: "none",
            scrollTrigger: {
              trigger: ".js-hero",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });

          // Statement: words brighten in reading order while the towers go up.
          // One timeline, so the drawing finishes on the last word.
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: ".js-statement",
                start: "top 78%",
                end: "bottom 50%",
                scrub: 0.5,
              },
            })
            .fromTo(".js-word", { opacity: 0.18 }, { opacity: 1, duration: 0.2, stagger: { amount: 0.8 } }, 0)
            .fromTo(
              ".js-towers line",
              { strokeDasharray: 1, strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 0.3, stagger: { amount: 0.7 } },
              0
            );

          // Process line
          const axis = small ? "scaleY" : "scaleX";
          gsap.fromTo(
            ".js-process-line",
            { [axis]: 0 },
            {
              [axis]: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".js-process",
                start: "top 65%",
                end: "bottom 70%",
                scrub: true,
                onUpdate: (self) => {
                  steps.forEach((step, i) =>
                    step.classList.toggle("is-active", self.progress >= i / steps.length + 0.02)
                  );
                },
              },
            }
          );
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
