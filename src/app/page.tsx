import { Suspense } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import BrandTowers from "@/components/BrandTowers";
import ContactBand from "@/components/ContactBand";
import IntroLoader from "@/components/IntroLoader";
import HeroShowcase, { type HeroSlide } from "@/components/HeroShowcase";
import HomeMotion from "@/components/HomeMotion";
import WorkCard from "@/components/WorkCard";
import ServicesList, { type ServiceItem } from "@/components/ServicesList";
import { canOptimizeImage, getDynamicProjects } from "@/lib/projectsApi";
import { getSiteSettings } from "@/lib/settingsApi";
import PageLoading from "@/components/PageLoading";
import type { Project, ProjectServiceType } from "./projects/project-data";

export const dynamic = "force-dynamic";


/** Studio statement, in reading order; accented parts settle in gold. */
const STATEMENT: Array<{ text: string; accent?: boolean }> = [
  { text: "We are architects, interior designers and site managers working as" },
  { text: "one team.", accent: true },
  { text: "We draw homes, clinics, hotels and shops, then stay on site until" },
  { text: "the building matches the drawings.", accent: true },
];

const SERVICES: Array<Omit<ServiceItem, "image" | "href"> & { fallback: string }> = [
  {
    key: "architecture",
    title: "Architecture",
    text: "New buildings and extensions, from site study and concept to permit drawings and technical details.",
    scope: ["Site study", "Concept", "Permit drawings", "3D views"],
    fallback: "/ProjectsAssets/p2/cover.jpg",
  },
  {
    key: "interior",
    title: "Interior design",
    text: "Layouts, materials, lighting and custom furniture chosen together, so every room feels like one place.",
    scope: ["Space planning", "Materials", "Lighting", "Furniture"],
    fallback: "/ProjectsAssets/p3-lamaro/cover.jpg",
  },
  {
    key: "construction",
    title: "Construction",
    text: "We coordinate contractors, follow the schedule and check quality on site at every milestone.",
    scope: ["Contractor tender", "Site supervision", "Budget follow-up"],
    fallback: "/ProjectsAssets/p12-libya%20clinic/cover.jpg",
  },
  {
    key: "renovation",
    title: "Renovation",
    text: "Smarter layouts, structural fixes and new finishes for the space you already have.",
    scope: ["Survey", "Redesign", "Works management"],
    fallback: "/ProjectsAssets/p1/cover.jpg",
  },
];

const STEPS = [
  {
    title: "First conversation",
    text: "We meet on site or online, listen to how you want to live or work, and agree on budget and timing.",
  },
  {
    title: "Design",
    text: "Sketches, 3D views and permit drawings, refined with you until the plan feels right.",
  },
  {
    title: "Build",
    text: "We coordinate the contractors and check the work on site at every milestone.",
  },
  {
    title: "Handover",
    text: "A finished, inspected space, with the documents and support you need afterwards.",
  },
];

function coverFor(service: ProjectServiceType, projects: Project[], fallback: string) {
  return projects.find((p) => p.service === service && !p.comingSoon)?.coverImage ?? fallback;
}

export default async function Home() {
  // The logo intro (switchable in the back office) renders outside the Suspense
  // boundary so it streams, and covers the screen, before the project data arrives.
  const { home } = await getSiteSettings();
  return (
    <>
      {home.showIntro && <IntroLoader />}
      <Suspense fallback={<PageLoading />}>
        <HomeContent />
      </Suspense>
    </>
  );
}

async function HomeContent() {
  const [projects, settings] = await Promise.all([getDynamicProjects(), getSiteSettings()]);
  const { stats, studios, home, company } = settings;
  const tagline = company.tagline.trim().split(/\s+/);
  const live = projects.filter((p) => !p.comingSoon);
  // Chosen and ordered in the back office; coming-soon or missing projects are skipped
  const chosen = home.heroProjectSlugs.flatMap((slug) => live.find((p) => p.slug === slug) ?? []);
  const heroProjects = chosen.length ? chosen : live.slice(0, 1);
  const heroSlides: HeroSlide[] = heroProjects.map((p) => ({
    slug: p.slug,
    title: p.title,
    meta: [p.location, p.year].filter(Boolean).join(", "),
    image: p.coverImage,
    optimize: canOptimizeImage(p.coverImage),
  }));
  // Four projects in the order set in the back office, dealt left, right, left, right
  // Projects already in the hero come last, so the two sections repeat as little as possible
  const inHero = (p: Project) => heroProjects.includes(p);
  const featured = [...live.filter((p) => !inHero(p)), ...live.filter(inHero).slice(1)].slice(0, 4);
  const left = featured.filter((_, i) => i % 2 === 0);
  const right = featured.filter((_, i) => i % 2 === 1);
  // Figures from the back office win; otherwise they're counted from the projects
  const completed = stats.projectsOverride ?? projects.filter((p) => p.phaseDeProjet === "terminer").length;
  const countries = stats.countriesOverride ?? new Set(projects.map((p) => p.location.split(",").pop()?.trim())).size;
  const years = Math.max(1, new Date().getFullYear() - stats.foundedYear);

  const services: ServiceItem[] = SERVICES.map(({ fallback, ...s }) => ({
    ...s,
    image: coverFor(s.key as ProjectServiceType, projects, fallback),
    href: `/projects?service=${s.key}`,
  }));

  return (
    <HomeMotion className={styles.page}>
      {/* ─── Hero: the photo stands in the skyline of the EICAD towers ─── */}
      <section className={`js-hero ${styles.hero}`}>
        <div className={`container ${styles.heroInner}`}>
          <h1 className={`${styles.heroTitle} ${tagline.length > 5 ? styles.heroTitleLong : ""}`}>
            <span className="sr-only">{company.name}: </span>
            {tagline.map((w, i) => (
              <span
                key={i}
                className={`${styles.heroWord} ${i === tagline.length - 1 ? styles.heroWordKey : ""}`}
                style={{ animationDelay: `${0.75 + i * 0.16}s` }}
              >
                {w}{" "}
              </span>
            ))}
          </h1>

          <div className={styles.heroFoot}>
            <p className={styles.heroLead}>
              We design, build and renovate spaces that work as well as they
              look, and stay with you from the first sketch to the keys.
            </p>
            <div className={styles.heroCtas}>
              <Link href="/projects" className="btn btn-accent">
                See our projects
              </Link>
              <Link href="/contact" className="link">
                Start a project
              </Link>
            </div>
          </div>
        </div>

        {heroSlides.length > 0 && <HeroShowcase slides={heroSlides} />}
      </section>

      {/* ─── Facts ────────────────────────────────────── */}
      <section className={styles.facts} aria-label="EICAD in numbers">
        <div className="container">
          <dl className={styles.factsGrid}>
            <div>
              <dt>Years of practice</dt>
              <dd>{years}+</dd>
            </div>
            <div>
              <dt>Projects completed</dt>
              <dd>{completed}</dd>
            </div>
            <div>
              <dt>Countries built in</dt>
              <dd>{countries}</dd>
            </div>
            <div>
              <dt>Studios</dt>
              <dd>{studios.map((s) => s.city).join(", ")}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ─── Studio statement ─────────────────────────── */}
      <section className={styles.statementSection}>
        <div className={`container ${styles.statementInner}`}>
          {/* The logo's towers go up as the sentence is read (see HomeMotion) */}
          <div className={styles.statementMark} aria-hidden="true">
            <BrandTowers className={styles.towersGhost} gradientId="statement-ghost" strokeWidth={2.4} />
            <BrandTowers className={`js-towers ${styles.towersDrawn}`} gradientId="statement-gold" strokeWidth={2.4} />
          </div>
          <p className={`js-statement ${styles.statement}`}>
            {STATEMENT.map(({ text, accent }) =>
              text.split(" ").map((w, i) => (
                <span key={`${text}-${i}`} className={`js-word ${accent ? styles.statementAccent : ""}`}>
                  {w}{" "}
                </span>
              )),
            )}
          </p>
          <Link href="/about" className="link">
            Meet the team
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ─── Selected work ────────────────────────────── */}
      {featured.length > 0 && (
        <section className={styles.work} aria-labelledby="work-title">
          <div className={`container ${styles.workGrid}`}>
            <div className={styles.workCol}>
              <header className={styles.workTitle}>
                <span className="label">Selected work</span>
                <h2 id="work-title" className={styles.h2}>
                  Recent projects
                </h2>
              </header>
              {left.map((p, i) => (
                <div key={p.id} style={{ order: 2 + i * 2 }}>
                  <WorkCard project={p} tall={i === 0} />
                </div>
              ))}
            </div>

            <div className={styles.workCol}>
              <div className={styles.workIntro} data-reveal>
                <p>Homes, clinics and workplaces we designed, built or renovated. Open one to see the photos and the full story.</p>
                <Link href="/projects" className="link">
                  See all {live.length} projects
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
              {right.map((p, i) => (
                <div key={p.id} style={{ order: 3 + i * 2 }}>
                  <WorkCard project={p} delay={0.1} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Services ─────────────────────────────────── */}
      <section id="services" className={styles.services} aria-labelledby="services-title">
        <div className={`container ${styles.servicesGrid}`}>
          <div className={styles.servicesIntro}>
            <span className="label">Services</span>
            <h2 id="services-title" className={styles.h2}>
              One team for the whole project
            </h2>
            <p>
              Most clients come to us for one thing and stay for the rest.
              Design and construction under one roof means fewer surprises on
              site and one person to call.
            </p>
          </div>
          <ServicesList items={services} />
        </div>
      </section>

      {/* ─── Process ──────────────────────────────────── */}
      <section className={`js-process ${styles.process}`} aria-labelledby="process-title">
        <div className="container">
          <header className={styles.sectionHead}>
            <div>
              <span className="label">How we work</span>
              <h2 id="process-title" className={styles.h2}>
                From first call to handover
              </h2>
            </div>
          </header>

          <div className={styles.track}>
            <div className={styles.rail} aria-hidden="true">
              <div className={`js-process-line ${styles.railFill}`} />
            </div>
            <ol className={styles.steps}>
              {STEPS.map((s, i) => (
                <li key={s.title} className={`js-step ${styles.step}`}>
                  <span className={styles.stepMark} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <ContactBand />
    </HomeMotion>
  );
}
