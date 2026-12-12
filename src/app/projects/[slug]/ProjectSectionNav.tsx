"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { scrollToElement } from "@/lib/scroll";
import styles from "./project-detail.module.css";

type Section = { id: string; label: string; count?: number };

type Props = {
  sections: Section[];
  title: string;
  contactHref: string;
};

// Height of this bar plus a little air, so headings land just below it
const BAR_OFFSET = 64;

/** Sticky in-page navigation: shows where you are and jumps between sections. */
export default function ProjectSectionNav({ sections, title, contactHref }: Props) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    // Active = the last section whose top has passed the upper third of the screen
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = targets[0]?.id;
      for (const el of targets) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation(); // handled here, not by the global anchor scroller
    // The site header hides while scrolling down and returns when scrolling up,
    // so leave room for it only when the jump goes upwards.
    const goingUp = el.getBoundingClientRect().top < 0;
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 76;
    scrollToElement(el, BAR_OFFSET + (goingUp ? navH : 0));
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav className={styles.sectionNav} aria-label="Project sections">
      <div className={`container ${styles.sectionNavInner}`}>
        <span className={styles.sectionNavTitle} aria-hidden="true">
          {title}
        </span>
        <ul className={styles.sectionNavList}>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => go(e, s.id)}
                className={active === s.id ? styles.sectionNavOn : undefined}
                aria-current={active === s.id ? "location" : undefined}
              >
                {s.label}
                {s.count ? <span className={styles.sectionNavCount}>{s.count}</span> : null}
              </a>
            </li>
          ))}
        </ul>
        <Link href={contactHref} className={styles.sectionNavCta}>
          Discuss a similar project
        </Link>
      </div>
    </nav>
  );
}
