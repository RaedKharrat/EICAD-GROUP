"use client";

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProjectCard from "@/components/ProjectCard";
import styles from "./projects.module.css";
import {
  PHASE_LABELS,
  SERVICE_LABELS,
  type Project,
  type ProjectPhaseStatus,
  type ProjectServiceType,
} from "./project-data";

gsap.registerPlugin(Flip, ScrollTrigger);

type ServiceFilter = "all" | ProjectServiceType;
type PhaseFilter = "all" | ProjectPhaseStatus;

const SERVICE_ORDER: ProjectServiceType[] = ["architecture", "interior", "construction", "renovation"];

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface ProjectsClientProps {
  initialProjects: Project[];
  initialService?: ServiceFilter;
  /** Closing contact section, rendered by the server page */
  contactBand?: ReactNode;
}

export default function ProjectsClient({
  initialProjects,
  initialService = "all",
  contactBand,
}: ProjectsClientProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  const [service, setService] = useState<ServiceFilter>(initialService);
  const [phase, setPhase] = useState<PhaseFilter>("all");
  const [query, setQuery] = useState("");

  const serviceCounts = useMemo(() => {
    const counts: Partial<Record<ProjectServiceType, number>> = {};
    for (const p of initialProjects) counts[p.service] = (counts[p.service] ?? 0) + 1;
    return counts;
  }, [initialProjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialProjects.filter((p) => {
      if (service !== "all" && p.service !== service) return false;
      if (phase !== "all" && p.phaseDeProjet !== phase) return false;
      if (!q) return true;
      return [p.title, p.category, p.location, p.summary]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q));
    });
  }, [initialProjects, service, phase, query]);

  const hasFilters = service !== "all" || phase !== "all" || query.trim() !== "";

  // Record card positions just before a filter change…
  const capture = () => {
    if (!gridRef.current || reducedMotion()) return;
    flipState.current = Flip.getState(gridRef.current.querySelectorAll("[data-flip-id]"));
  };

  // …then glide them to their new places.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !gridRef.current) return;
    flipState.current = null;
    Flip.from(state, {
      targets: gridRef.current.querySelectorAll("[data-flip-id]"),
      duration: 0.6,
      ease: "power3.inOut",
      scale: false,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, ease: "power2.out" }
        ),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [filtered]);

  function updateService(value: ServiceFilter) {
    capture();
    setService(value);
  }
  function updatePhase(value: PhaseFilter) {
    capture();
    setPhase(value);
  }
  function updateQuery(value: string) {
    capture();
    setQuery(value);
  }
  function resetFilters() {
    capture();
    setService("all");
    setPhase("all");
    setQuery("");
  }

  const completed = initialProjects.filter((p) => p.phaseDeProjet === "terminer").length;

  return (
    <div className={styles.page}>
      {/* ─── Intro ───────────────────────────────────── */}
      <section className={styles.intro}>
        <div className={`container ${styles.introGrid}`}>
          <div>
            <span className={`label ${styles.introLabel}`}>Projects</span>
            <h1 className={styles.title}>
              <span className={styles.line}>
                <span>Built work and</span>
              </span>
              <span className={styles.line}>
                <span>projects in progress</span>
              </span>
            </h1>
          </div>
          <div className={styles.introSide}>
            <p>
              Homes, clinics, hotels and shops we have designed, built or
              renovated. Filter by service, or search by name or city.
            </p>
            <dl className={styles.introFacts}>
              <div>
                <dt>Projects</dt>
                <dd>{initialProjects.length}</dd>
              </div>
              <div>
                <dt>Completed</dt>
                <dd>{completed}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ─── Filters + grid ──────────────────────────── */}
      <section className={styles.gallery} aria-label="Project gallery">
        <div className={styles.toolbar}>
          <div className={`container ${styles.toolbarInner}`}>
            <div className={styles.tabs} role="group" aria-label="Filter by service">
              <button
                type="button"
                className={`${styles.tab} ${service === "all" ? styles.tabOn : ""}`}
                aria-pressed={service === "all"}
                onClick={() => updateService("all")}
              >
                All <span>{initialProjects.length}</span>
              </button>
              {SERVICE_ORDER.filter((s) => serviceCounts[s]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${styles.tab} ${service === s ? styles.tabOn : ""}`}
                  aria-pressed={service === s}
                  onClick={() => updateService(s)}
                >
                  {SERVICE_LABELS[s]} <span>{serviceCounts[s]}</span>
                </button>
              ))}
            </div>

            <div className={styles.controls}>
              <label className={styles.select}>
                <span className="sr-only">Status</span>
                <select
                  value={phase}
                  aria-label="Filter by status"
                  onChange={(e) => updatePhase(e.target.value as PhaseFilter)}
                >
                  <option value="all">Any status</option>
                  {(Object.keys(PHASE_LABELS) as ProjectPhaseStatus[]).map((key) => (
                    <option key={key} value={key}>
                      {PHASE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </label>

              <div className={styles.search}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  placeholder="Search name or city"
                  aria-label="Search projects by name or city"
                  value={query}
                  onChange={(e) => updateQuery(e.target.value)}
                />
                {query && (
                  <button type="button" aria-label="Clear search" onClick={() => updateQuery("")}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className={styles.results} aria-live="polite">
            <span>
              Showing <strong>{filtered.length}</strong> of {initialProjects.length}
            </span>
            {hasFilters && (
              <button type="button" onClick={resetFilters}>
                Clear filters
              </button>
            )}
          </div>

          {filtered.length > 0 ? (
            <div ref={gridRef} className={styles.grid}>
              {filtered.map((p, i) => (
                <ProjectCard key={p.id} project={p} eager={i < 3} delay={(i % 3) * 0.08} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <h2>No projects match these filters</h2>
              <p>Try another service or status, or clear the search to see everything.</p>
              <button type="button" className="btn btn-outline" onClick={resetFilters}>
                Show all projects
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Rendered on the server (it reads live contact settings), passed in as a slot */}
      {contactBand}
    </div>
  );
}
