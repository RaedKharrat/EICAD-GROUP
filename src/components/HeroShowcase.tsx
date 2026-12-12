"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./HeroShowcase.module.css";

export interface HeroSlide {
  slug: string;
  title: string;
  /** "La Marsa, Tunisia, 2023" */
  meta: string;
  image: string;
  optimize: boolean;
}

/**
 * The homepage photo, standing in the stepped skyline of the EICAD towers.
 * With several projects it changes every 10 seconds: the next one rises block
 * by block over the current one. The timeline's CSS animation is the clock, so
 * pausing it (button, hovering the caption, the logo intro) pauses the show,
 * and reduced motion, which has no animation, leaves changes to the visitor.
 */
export default function HeroShowcase({ slides }: { slides: HeroSlide[] }) {
  const [shown, setShown] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });
  const [loaded, setLoaded] = useState<number[]>([]);
  const [broken, setBroken] = useState<number[]>([]);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  // A slide asked for before its photo arrived: shown as soon as it loads
  const [wanted, setWanted] = useState<number | null>(null);
  const wantedRef = useRef<number | null>(null);

  const { current, previous } = shown;
  const slide = slides[current];
  const many = slides.length > 1;

  const following = () => {
    for (let step = 1; step < slides.length; step++) {
      const i = (current + step) % slides.length;
      if (!broken.includes(i)) return i;
    }
    return null;
  };
  const next = following();

  const want = (i: number | null) => {
    wantedRef.current = i;
    setWanted(i);
  };

  const show = (i: number) => {
    want(null);
    setShown((s) => (s.current === i ? s : { current: i, previous: s.current }));
  };

  const request = (i: number | null) => {
    if (i === null || i === current || broken.includes(i)) return;
    if (loaded.includes(i)) show(i);
    else want(i);
  };

  const onLoad = (i: number) => {
    setLoaded((list) => (list.includes(i) ? list : [...list, i]));
    if (wantedRef.current === i) show(i);
  };

  // A photo that fails to load is skipped, without stopping the rotation
  const onError = (i: number) => {
    setBroken((list) => (list.includes(i) ? list : [...list, i]));
    if (wantedRef.current !== i) return;
    const after = (i + 1) % slides.length;
    if (after === current || broken.includes(after)) want(null);
    else if (loaded.includes(after)) show(after);
    else want(after);
  };

  // Keep only what's on screen, plus the next photo once the first has loaded
  const mounted = slides
    .map((_, i) => i)
    .filter((i) => i === current || i === previous || i === wanted || (loaded.length > 0 && i === next));

  return (
    <div className={styles.art}>
      <div className={`js-hero-media ${styles.media}`}>
        {mounted.map((i) => {
          const state = i === current ? (previous === null ? styles.first : styles.rising) : i === previous ? styles.under : styles.waiting;
          return (
            <div key={slides[i].slug} className={`${styles.layer} ${state}`} aria-hidden={i !== current}>
              <Image
                src={slides[i].image}
                alt={i === current ? `${slides[i].title}, a project by EICAD` : ""}
                fill
                preload={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(max-width: 900px) 100vw, 60vw"
                quality={80}
                unoptimized={!slides[i].optimize}
                className={styles.img}
                onLoad={() => onLoad(i)}
                onError={() => onError(i)}
              />
            </div>
          );
        })}
      </div>

      {/* Four blocks, as in the logo. Each is masked by a panel that shrinks
          away on arrival, so the building appears to rise from the ground. */}
      <div className={styles.blocks} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className={styles.caption} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
        <Link href={`/projects/${slide.slug}`} className={styles.project} key={slide.slug}>
          <span>
            {slide.title}
            <span className={styles.meta}>{slide.meta}</span>
          </span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>

        {many && (
          <div className={`${styles.timeline} ${paused || held ? styles.paused : ""}`}>
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => request(i)}
                aria-label={`Show ${s.title}`}
                aria-current={i === current ? "true" : undefined}
              >
                <span className={styles.track}>
                  {i === current && <span className={styles.fill} onAnimationEnd={() => request(next)} />}
                </span>
              </button>
            ))}
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume changing projects" : "Pause changing projects"}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d={paused ? "M8 5l11 7-11 7z" : "M9 6v12M15 6v12"} />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
