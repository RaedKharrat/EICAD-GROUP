import type { Metadata } from "next";
import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PHASE_LABELS, SERVICE_LABELS, type Project } from "../project-data";
import { canOptimizeImage, getDynamicProjectBySlug, getDynamicProjects } from "@/lib/projectsApi";
import { getSiteSettings, whatsappNumbers } from "@/lib/settingsApi";
import ContactBand from "@/components/ContactBand";
import ProjectGallery from "./ProjectGallery";
import ProjectEvolution from "./ProjectEvolution";
import ProjectSectionNav from "./ProjectSectionNav";
import ViewTracker from "./ViewTracker";
import styles from "./project-detail.module.css";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getDynamicProjectBySlug(slug);
  if (!project) {
    return { title: "Project not found | EICAD Group" };
  }
  return {
    title: `${project.title} | EICAD Group`,
    description: project.summary,
  };
}

function getEmbedVideoUrl(url: string): string | null {
  if (url.includes("youtube.com/watch?v=")) {
    const id = url.split("v=")[1]?.split("&")[0];
    return id ? `https://www.youtube.com/embed/${id}` : null;
  }
  if (url.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1]?.split("?")[0];
    return id ? `https://www.youtube.com/embed/${id}` : null;
  }
  if (url.includes("vimeo.com/")) {
    const id = url.split("vimeo.com/")[1]?.split("?")[0];
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }
  return null;
}

function Arrow({ dir = "right" }: { dir?: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d={dir === "right" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} />
    </svg>
  );
}

function SiblingLink({ project, label, dir }: { project: Project; label: string; dir: "left" | "right" }) {
  return (
    <Link href={`/projects/${project.slug}`} className={`${styles.sibling} ${dir === "right" ? styles.siblingNext : ""}`}>
      <span className={styles.siblingMedia}>
        <Image
          src={project.coverImage}
          alt=""
          fill
          sizes="(max-width: 800px) 100vw, 50vw"
          quality={70}
          unoptimized={!canOptimizeImage(project.coverImage)}
        />
      </span>
      <span className={styles.siblingText}>
        <span className={styles.siblingLabel}>
          {dir === "left" && <Arrow dir="left" />}
          {label}
          {dir === "right" && <Arrow />}
        </span>
        <span className={styles.siblingTitle}>{project.title}</span>
        <span className={styles.siblingMeta}>
          {SERVICE_LABELS[project.service]}, {project.location}
        </span>
      </span>
    </Link>
  );
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, all, settings] = await Promise.all([
    getDynamicProjectBySlug(slug),
    getDynamicProjects(),
    getSiteSettings(),
  ]);

  if (!project || project.comingSoon) {
    notFound();
  }

  const live = all.filter((p) => !p.comingSoon);
  const index = live.findIndex((p) => p.slug === project.slug);
  const prev = live.length > 1 ? live[(index - 1 + live.length) % live.length] : null;
  const next = live.length > 1 ? live[(index + 1) % live.length] : null;

  const serviceLabel = SERVICE_LABELS[project.service] || project.service;
  const phaseLabel = PHASE_LABELS[project.phaseDeProjet] || project.phaseDeProjet;
  const year = project.dateDeConstruction || project.year;

  const sheet = [
    { label: "Type", value: project.category },
    { label: "Service", value: serviceLabel },
    { label: "Surface", value: project.metrage },
    { label: "Year", value: year },
    { label: "Location", value: project.location },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  const galleryImages = Array.from(new Set([project.coverImage, ...project.gallery]));
  const hasEvolution = Boolean(
    project.evolutionSection?.enabled &&
      [
        project.evolutionSection.beforeImages,
        project.evolutionSection.inProgressImages,
        project.evolutionSection.afterImages,
      ].some((list) => list?.length),
  );
  const hasPhotos = galleryImages.length > 1;
  const hasVideo = project.videos.length > 0;

  const sections = [
    { id: "overview", label: "Overview" },
    ...(hasEvolution ? [{ id: "transformation", label: "Before & after" }] : []),
    ...(hasPhotos ? [{ id: "photos", label: "Photos", count: galleryImages.length }] : []),
    ...(hasVideo ? [{ id: "video", label: "Video", count: project.videos.length }] : []),
  ];

  const whatsapp = whatsappNumbers(settings)[0]?.number;
  const contactHref = `/contact?project=${project.slug}`;
  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(
        `Hello EICAD, I saw "${project.title}" on your website and I'd like to talk about a similar project.`,
      )}`
    : null;

  return (
    <article className={styles.page}>
      {/* ─── Hero ─── */}
      <header className={styles.hero}>
        {/* Same name as the gallery card: the cover photo morphs into place */}
        <ViewTransition name={`project-cover-${project.slug}`} share="morph" default="none">
          <div className={styles.heroMedia}>
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              preload
              sizes="100vw"
              quality={80}
              unoptimized={!canOptimizeImage(project.coverImage)}
              className={styles.heroImg}
            />
          </div>
        </ViewTransition>
        <div className={styles.heroShade} />

        <div className={`container ${styles.heroInner}`}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/projects?service=${project.service}`}>{serviceLabel}</Link>
          </nav>

          <h1 className={styles.title}>{project.title}</h1>

          <div className={styles.heroFoot}>
            {project.summary && <p className={styles.summary}>{project.summary}</p>}
            <ul className={styles.heroTags} aria-label="Key facts">
              <li className={styles.status}>
                <span className={`${styles.dot} ${styles[`dot_${project.phaseDeProjet}`] || ""}`} />
                {phaseLabel}
              </li>
              {project.location && <li>{project.location}</li>}
              {year && <li>{year}</li>}
              {project.metrage && <li>{project.metrage}</li>}
            </ul>
          </div>
        </div>
      </header>

      <ProjectSectionNav sections={sections} title={project.title} contactHref={contactHref} />
      <ViewTracker slug={project.slug} />

      {/* ─── Overview: story + project sheet ─── */}
      <section id="overview" className={styles.overview} aria-labelledby="overview-title">
        <div className={`container ${styles.overviewGrid}`}>
          <div className={styles.story}>
            <span className="label">Overview</span>
            <h2 id="overview-title" className={styles.h2}>
              About the project
            </h2>
            <p className={styles.storyText} data-reveal>
              {project.description}
            </p>

            {project.highlights.length > 0 && (
              <div className={styles.did} data-reveal>
                <h3 className={styles.h3}>What we did</h3>
                <ol className={styles.highlights}>
                  {project.highlights.map((h, i) => (
                    <li key={h}>
                      <span className={styles.highlightNo}>{String(i + 1).padStart(2, "0")}</span>
                      {h}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Styled like the title block on an architectural drawing */}
          <aside className={styles.sheet} aria-label="Project sheet">
            <div className={styles.sheetHead}>
              <span>Project sheet</span>
              {index >= 0 && (
                <span className={styles.sheetNo}>
                  {String(index + 1).padStart(2, "0")} / {String(live.length).padStart(2, "0")}
                </span>
              )}
            </div>
            <div className={styles.sheetStatus}>
              <span className={`${styles.dot} ${styles[`dot_${project.phaseDeProjet}`] || ""}`} />
              <span>
                <span className={styles.sheetStatusLabel}>Status</span>
                {phaseLabel}
              </span>
            </div>
            <dl className={styles.sheetList}>
              {sheet.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className={styles.sheetActions}>
              <p>Planning something like this? Tell us about your space and we&apos;ll reply within a working day.</p>
              <Link href={contactHref} className="btn btn-accent">
                Start a project
              </Link>
              {whatsappHref && (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  Ask on WhatsApp
                </a>
              )}
            </div>
          </aside>
        </div>
      </section>

      {hasEvolution && project.evolutionSection && (
        <ProjectEvolution
          id="transformation"
          evolution={project.evolutionSection}
          projectTitle={project.title}
        />
      )}

      {hasPhotos && (
        <section id="photos" className={styles.gallery} aria-labelledby="gallery-title">
          <div className="container">
            <header className={styles.sectionHead}>
              <div>
                <span className="label">Photos</span>
                <h2 id="gallery-title" className={styles.h2}>
                  Inside the project
                </h2>
              </div>
              <p className={styles.sectionNote}>
                {galleryImages.length} photos. Select one to view it full screen.
              </p>
            </header>
            <ProjectGallery images={galleryImages} projectTitle={project.title} />
          </div>
        </section>
      )}

      {hasVideo && (
        <section id="video" className={styles.videos} aria-labelledby="videos-title">
          <div className="container">
            <header className={styles.sectionHead}>
              <div>
                <span className="label">Video</span>
                <h2 id="videos-title" className={styles.h2}>
                  Walkthrough
                </h2>
              </div>
            </header>
            <div className={styles.videoGrid}>
              {project.videos.map((url, i) => {
                const embed = getEmbedVideoUrl(url);
                return (
                  <div key={`${url}-${i}`} className={styles.video}>
                    {embed ? (
                      <iframe
                        src={embed}
                        title={`${project.title} video ${i + 1}`}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video src={url} controls playsInline preload="metadata" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── Previous / next ─── */}
      {prev && next && (
        <nav className={styles.siblings} aria-label="More projects">
          {prev.slug !== next.slug && <SiblingLink project={prev} label="Previous project" dir="left" />}
          <SiblingLink project={next} label="Next project" dir="right" />
        </nav>
      )}

      <ContactBand title="Planning something similar?" />
    </article>
  );
}
