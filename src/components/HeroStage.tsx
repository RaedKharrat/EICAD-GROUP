"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroSlide } from "@/lib/heroSlides";
import styles from "./HeroStage.module.css";

/**
 * The hero photo, standing in the stepped skyline of the EICAD towers, and the
 * project it belongs to. Every 10 seconds the next project rises over the last
 * one, block by block. The timer *is* the progress bar's CSS animation, so
 * pausing the bar pauses the rotation.
 */
export default function HeroStage({ slides }: { slides: HeroSlide[] }) {
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef(new Map<number, HTMLDivElement>());
  const queued = useRef<number | null>(null); // picked while another was rising

  const [shown, setShown] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [moving, setMoving] = useState(false); // target is decoded and rising
  const [armed, setArmed] = useState(false); // first view has settled: fetch ahead
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // pointer or focus on the controls
  const [away, setAway] = useState(false); // scrolled past, or tab hidden

  const count = slides.length;
  const active = moving && target !== null ? target : shown;
  const next = (shown + 1) % count;
  const rotates = count > 1;

  const go = (i: number) => {
    if (moving) queued.current = i;
    else if (i !== shown) setTarget(i);
  };

  // Leave the first load alone, then fetch the next photo ahead of time
  useEffect(() => {
    const t = window.setTimeout(() => setArmed(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // No rotation while nobody can see it
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let visible = true;
    const update = () => setAway(!visible || document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Wait for the photo to be ready, so it never rises half-loaded
  useEffect(() => {
    if (target === null || moving) return;
    let alive = true;
    const img = layers.current.get(target)?.querySelector("img");
    (img ? img.decode() : Promise.reject(new Error("no photo")))
      .then(() => alive && setMoving(true))
      .catch(() => {
        if (!alive) return;
        // Broken photo: try the one after it
        const after = (target + 1) % count;
        setTarget(after === shown ? null : after);
      });
    return () => {
      alive = false;
    };
  }, [target, moving, count, shown]);

  // Once it has risen, it becomes the photo on show
  useEffect(() => {
    if (!moving || target === null) return;
    let alive = true;
    const running = layers.current.get(target)?.getAnimations() ?? [];
    Promise.allSettled(running.map((a) => a.finished)).then(() => {
      if (!alive) return;
      const then = queued.current;
      queued.current = null;
      setShown(target);
      setTarget(then !== null && then !== target ? then : null);
      setMoving(false);
    });
    return () => {
      alive = false;
    };
  }, [moving, target]);

  if (!count) return null;

  const mounted = [...new Set([shown, ...(target !== null ? [target] : armed ? [next] : [])])];
  const slide = slides[active];

  return (
    <div ref={root} className={styles.stage}>
      <div className={styles.art}>
        <div className={`js-hero-media ${styles.media}`}>
          {mounted.map((i) => {
            const state = i === target && moving ? styles.rising : i === shown ? styles.shown : styles.waiting;
            return (
              <div
                key={slides[i].slug}
                ref={(el) => {
                  if (el) layers.current.set(i, el);
                  else layers.current.delete(i);
                }}
                className={`${styles.layer} ${state}`}
                aria-hidden={i !== active}
              >
                <Image
                  src={slides[i].src}
                  alt={`${slides[i].title}, a project by EICAD`}
                  fill
                  preload={i === 0}
                  loading={i === 0 ? undefined : "eager"}
                  sizes="(max-width: 900px) 100vw, 60vw"
                  quality={80}
                  unoptimized={slides[i].unoptimized}
                  className={styles.img}
                />
              </div>
            );
          })}
        </div>
        {/* The skyline: a panel over each block shrinks away on first load */}
        <div className={styles.blocks} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <div
        className={`${styles.pager} ${paused || held || away ? styles.still : ""}`}
        role="group"
        aria-label="Projects in the photo"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <Link href={`/projects/${slide.slug}`} className={styles.project}>
          <span key={slide.slug} className={styles.swap}>
            <span className={styles.name}>{slide.title}</span>
            <span className={styles.meta}>{slide.meta}</span>
          </span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>

        {rotates && (
          <div className={styles.controls}>
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                className={styles.tick}
                onClick={() => go(i)}
                aria-label={`Show ${s.title}`}
                aria-current={i === active ? "true" : undefined}
              >
                <span>{i === active && <i key={active} className={styles.fill} onAnimationEnd={() => go(next)} />}</span>
              </button>
            ))}
            <button
              type="button"
              className={styles.pause}
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume changing projects" : "Pause changing projects"}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d={paused ? "M8 5l11 7-11 7z" : "M9 5v14M15 5v14"} />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
