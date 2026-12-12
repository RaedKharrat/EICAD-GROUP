import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./ProjectCard.module.css";
import {
  PHASE_LABELS,
  SERVICE_LABELS,
  type Project,
} from "@/app/projects/project-data";
import { canOptimizeImage } from "@/lib/projectsApi";

interface ProjectCardProps {
  project: Project;
  /** Layout / variant classes from the parent grid. */
  className?: string;
  sizes?: string;
  /** Load the cover right away (first visible row). */
  eager?: boolean;
  /** Image wipes open when scrolled into view. */
  reveal?: boolean;
  delay?: number;
}

/**
 * A project in a grid. The cover carries a shared view-transition name, so
 * opening the project morphs the photo into the detail page hero.
 */
export default function ProjectCard({
  project: p,
  className = "",
  sizes = "(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw",
  eager = false,
  reveal = true,
  delay = 0,
}: ProjectCardProps) {
  const media = (
    <div
      className={styles.media}
      data-reveal={reveal ? "wipe" : undefined}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}
    >
      <Image
        src={p.coverImage}
        alt={p.title}
        fill
        sizes={sizes}
        quality={70}
        loading={eager ? "eager" : "lazy"}
        unoptimized={!canOptimizeImage(p.coverImage)}
        className={`${styles.img}${p.comingSoon ? ` ${styles.blurred}` : ""}`}
      />
      {p.comingSoon && <span className={styles.soon}>Coming soon</span>}
    </div>
  );

  const info = (
    <div className={styles.info}>
      <div className={styles.titleRow}>
        <h3 className={styles.title}>{p.title}</h3>
        {!p.comingSoon && (
          <span className={styles.arrow} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </span>
        )}
      </div>
      <p className={styles.meta}>
        <span>{SERVICE_LABELS[p.service] || p.service}</span>
        {p.location && <span>{p.location}</span>}
        {p.year && <span>{p.year}</span>}
      </p>
      <p className={styles.status}>
        <span className={`${styles.dot} ${styles[`dot_${p.phaseDeProjet}`] || ""}`} />
        {PHASE_LABELS[p.phaseDeProjet] || p.phaseDeProjet}
        {p.metrage && <span className={styles.area}>{p.metrage}</span>}
      </p>
    </div>
  );

  if (p.comingSoon) {
    return (
      <div
        className={`${styles.card} ${styles.muted} ${className}`}
        data-flip-id={p.id}
        aria-label={`${p.title}, coming soon`}
      >
        {media}
        {info}
      </div>
    );
  }

  return (
    <Link
      href={`/projects/${p.slug}`}
      className={`${styles.card} ${className}`}
      data-flip-id={p.id}
    >
      <ViewTransition name={`project-cover-${p.slug}`} share="morph" default="none">
        {media}
      </ViewTransition>
      {info}
    </Link>
  );
}
