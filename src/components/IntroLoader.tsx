"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./IntroLoader.module.css";
import BrandTowers from "./BrandTowers";

/*
 * First-visit intro for the home page, built from the EICAD logo.
 * The towers are drawn as thin gold lines, then the wordmark and tagline
 * settle in, and the panel lifts to hand over to the hero's own entrance.
 *
 * Plays on every visit to the home page. While it is up, [data-intro="playing"]
 * holds the hero entrance (see page.module.css) and smooth scrolling.
 */

const HOLD_MS = 350; // a beat on the finished logo before lifting
const MAX_MS = 5000; // never hold anyone longer than this
const LIFT_MS = 1000;

type Phase = "idle" | "leaving" | "gone";

export default function IntroLoader() {
  const [phase, setPhase] = useState<Phase>("idle");
  const rootRef = useRef<HTMLDivElement>(null);
  const leaveRef = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    window.dispatchEvent(new Event("eicad:intro-start"));

    const node = rootRef.current;
    const timers: number[] = [];
    let left = false;
    let alive = true;

    // Hold the page still and at the top while the intro plays
    window.scrollTo(0, 0);
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const leave = () => {
      if (left) return;
      left = true;
      setPhase("leaving");
      // Hero animations start as the panel begins to lift
      timers.push(
        window.setTimeout(() => {
          html.style.overflow = prevOverflow;
          window.dispatchEvent(new Event("eicad:intro-done"));
        }, 280),
      );
      timers.push(window.setTimeout(() => setPhase("gone"), LIFT_MS + 300));
    };
    leaveRef.current = leave;

    // The logo's own CSS animations started when the node was inserted, which
    // can be well before this effect runs: wait on them rather than a fixed timer.
    const drawn = Promise.all(
      (node?.querySelector(`.${styles.logo}`)?.getAnimations({ subtree: true }) ?? []).map((a) =>
        a.finished.catch(() => undefined),
      ),
    );

    // Ready when fonts are in and the page (hero photo included) has loaded.
    // The home page streams in after its data fetch, so wait for the load event.
    const pageLoaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
    const heroReady = pageLoaded.then(() =>
      document.querySelector<HTMLImageElement>(".js-hero img")?.decode().catch(() => undefined),
    );

    Promise.all([document.fonts?.ready, heroReady]).then(() => node?.classList.add(styles.ready));
    Promise.all([document.fonts?.ready, heroReady, drawn]).then(() => {
      if (alive) timers.push(window.setTimeout(leave, HOLD_MS));
    });
    timers.push(window.setTimeout(leave, MAX_MS));

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      html.style.overflow = prevOverflow;
      // A dev-mode effect re-run keeps the node; a real unmount (leaving the
      // page mid-intro) removes it, so release the page and the scroll.
      window.setTimeout(() => {
        if (!left && !node?.isConnected) {
          window.dispatchEvent(new Event("eicad:intro-done"));
        }
      }, 0);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      ref={rootRef}
      className={`${styles.loader} ${phase === "leaving" ? styles.leaving : ""}`}
      data-intro={phase === "leaving" ? "leaving" : "playing"}
      role="status"
      aria-label="Loading EICAD Group"
      onClick={() => leaveRef.current()}
    >
      <div className={styles.logo} aria-hidden="true">
        <BrandTowers
          className={styles.towers}
          gradientId="intro-gold"
          lineStyle={(i) => ({ animationDelay: `${0.15 + i * 0.038}s` })}
        />

        <div className={styles.wordRow}>
          <span className={`${styles.rule} ${styles.ruleLeft}`} />
          <span className={styles.word}>
            {"EICAD".split("").map((c, i) => (
              <span key={i} style={{ animationDelay: `${0.8 + i * 0.06}s` }}>
                {c}
              </span>
            ))}
          </span>
          <span className={`${styles.rule} ${styles.ruleRight}`} />
        </div>

        <p className={styles.group}>Group</p>
        <p className={styles.tagline}>From concept to key</p>
      </div>

      <span className={styles.progress} />

      <button
        type="button"
        className={styles.skip}
        onClick={(e) => {
          e.stopPropagation();
          leaveRef.current();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
