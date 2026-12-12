"use client";

import { useState } from "react";
import Image from "next/image";
import { EvolutionPhaseSection } from "../project-data";
import { canOptimizeImage } from "@/lib/projectsApi";
import styles from "./project-detail.module.css";

interface ProjectEvolutionProps {
  id?: string;
  evolution: EvolutionPhaseSection;
  projectTitle: string;
}

type Phase = { id: string; title: string; note: string; images: string[] };

/** Drag (or use the arrow keys) to wipe between the before and after photos. */
function CompareSlider({ before, after, projectTitle }: { before: string; after: string; projectTitle: string }) {
  const [pos, setPos] = useState(50);

  return (
    <div className={styles.compare} style={{ ["--pos" as string]: `${pos}%` }}>
      <Image
        src={after}
        alt={`${projectTitle}, after`}
        fill
        quality={75}
        sizes="(max-width: 1100px) 100vw, 1100px"
        unoptimized={!canOptimizeImage(after)}
        className={styles.compareImg}
      />
      <div className={styles.compareBefore}>
        <Image
          src={before}
          alt={`${projectTitle}, before`}
          fill
          quality={75}
          sizes="(max-width: 1100px) 100vw, 1100px"
          unoptimized={!canOptimizeImage(before)}
          className={styles.compareImg}
        />
      </div>

      <span className={`${styles.compareTag} ${styles.compareTagLeft}`} aria-hidden="true">
        Before
      </span>
      <span className={`${styles.compareTag} ${styles.compareTagRight}`} aria-hidden="true">
        After
      </span>

      <span className={styles.compareHandle} aria-hidden="true">
        <span className={styles.compareKnob}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </span>

      {/* A real range input: drag anywhere, or focus it and use the arrow keys */}
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className={styles.compareRange}
        aria-label="Compare before and after"
        aria-valuetext={`${Math.round(pos)}% before`}
      />
    </div>
  );
}

/** Before / during works / after, with a comparison slider when both ends exist. */
export default function ProjectEvolution({ id, evolution, projectTitle }: ProjectEvolutionProps) {
  const phases: Phase[] = [
    { id: "before", title: "Before", note: "The space as we found it", images: evolution.beforeImages ?? [] },
    ...(evolution.includeInProgress
      ? [{ id: "during", title: "During works", note: "On site, mid-construction", images: evolution.inProgressImages ?? [] }]
      : []),
    { id: "after", title: "After", note: "The finished project", images: evolution.afterImages ?? [] },
  ].filter((p) => p.images.length > 0);

  const before = phases.find((p) => p.id === "before")?.images[0];
  const after = phases.find((p) => p.id === "after")?.images[0];
  const canCompare = Boolean(before && after);

  const [view, setView] = useState<string>(canCompare ? "compare" : (phases[0]?.id ?? ""));

  if (!evolution.enabled || phases.length === 0) return null;

  const current = phases.find((p) => p.id === view);

  return (
    <section id={id} className={styles.evolution} aria-labelledby="evolution-title">
      <div className="container">
        <header className={styles.sectionHead}>
          <div>
            <span className="label">Transformation</span>
            <h2 id="evolution-title" className={styles.h2}>
              How the space changed
            </h2>
          </div>
          {evolution.description && <p className={styles.sectionNote}>{evolution.description}</p>}
        </header>

        {/* Steps double as tabs: the project's story in order */}
        <div className={styles.steps} role="tablist" aria-label="Project stages">
          {canCompare && (
            <button
              type="button"
              role="tab"
              aria-selected={view === "compare"}
              className={`${styles.step} ${view === "compare" ? styles.stepOn : ""}`}
              onClick={() => setView("compare")}
            >
              <span className={styles.stepNo}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M12 3v18M8 8l-4 4 4 4M16 8l4 4-4 4" />
                </svg>
              </span>
              <span className={styles.stepText}>
                <strong>Compare</strong>
                <span>Drag to see before and after</span>
              </span>
            </button>
          )}
          {phases.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={view === p.id}
              className={`${styles.step} ${view === p.id ? styles.stepOn : ""}`}
              onClick={() => setView(p.id)}
            >
              <span className={styles.stepNo}>{String(i + 1).padStart(2, "0")}</span>
              <span className={styles.stepText}>
                <strong>{p.title}</strong>
                <span>
                  {p.note}
                  {p.images.length > 1 ? `, ${p.images.length} photos` : ""}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className={styles.stage} role="tabpanel" key={view}>
          {view === "compare" && before && after ? (
            <CompareSlider before={before} after={after} projectTitle={projectTitle} />
          ) : (
            current && (
              <div className={styles.phaseGrid} data-count={Math.min(current.images.length, 3)}>
                {current.images.map((src, i) => (
                  <div key={`${current.id}-${i}`} className={styles.phaseImg}>
                    <Image
                      src={src}
                      alt={`${projectTitle}, ${current.title.toLowerCase()}, photo ${i + 1}`}
                      fill
                      quality={75}
                      sizes={current.images.length > 1 ? "(max-width: 800px) 100vw, 50vw" : "(max-width: 1100px) 100vw, 1100px"}
                      unoptimized={!canOptimizeImage(src)}
                    />
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
