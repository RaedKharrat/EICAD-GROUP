import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { PHASE_LABELS, SERVICE_LABELS, type Project } from "@/app/projects/project-data";
import { canOptimizeImage } from "@/lib/projectsApi";
import styles from "./WorkCard.module.css";

interface WorkCardProps {
  project: Project;
  /** Square photo instead of landscape, for rhythm between the columns. */
  tall?: boolean;
  delay?: number;
}

/** A project in the home page's staggered selection. The whole card is one link. */
export default function WorkCard({ project: p, tall = false, delay = 0 }: WorkCardProps) {
  return (
    <Link href={`/projects/${p.slug}`} className={styles.card}>
      <ViewTransition name={`project-cover-${p.slug}`} share="morph" default="none">
        <div
          className={`${styles.media} ${tall ? styles.tall : ""}`}
          data-reveal="wipe"
          style={{ ["--reveal-delay" as string]: `${delay}s` }}
        >
          <div className={styles.photo}>
            <Image
              src={p.coverImage}
              alt={p.title}
              fill
              sizes="(max-width: 900px) 100vw, 50vw"
              quality={80}
              unoptimized={!canOptimizeImage(p.coverImage)}
              className={styles.img}
            />
            {/* Finished is the norm: only flag the ones still under way */}
            {p.phaseDeProjet !== "terminer" && <span className={styles.phase}>{PHASE_LABELS[p.phaseDeProjet]}</span>}
            <span className={styles.open} aria-hidden="true">
              <span>View project</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>
        </div>
      </ViewTransition>

      <div className={styles.info}>
        <h3 className={styles.title}>{p.title}</h3>
        {p.year && <span className={styles.year}>{p.year}</span>}
        <p className={styles.meta}>
          {[SERVICE_LABELS[p.service] || p.service, p.location].filter(Boolean).join(" in ")}
        </p>
      </div>
    </Link>
  );
}
