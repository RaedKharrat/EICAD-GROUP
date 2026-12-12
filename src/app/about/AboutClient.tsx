import Image from "next/image";
import Link from "next/link";
import ContactBand from "@/components/ContactBand";
import FAQSection from "@/components/FAQSection";
import { siteConfig } from "@/lib/siteConfig";
import { getSiteSettings } from "@/lib/settingsApi";
import styles from "./about.module.css";

const PRINCIPLES = [
  {
    title: "Listen before drawing",
    text: "The first meeting is about how you live or work, your budget and your site. The drawings come after, and they answer those things.",
  },
  {
    title: "Design for daily life",
    text: "Light, storage, circulation, maintenance. We care about how a space feels on an ordinary Tuesday, not only in the photos.",
  },
  {
    title: "Stay until it's built",
    text: "The same team follows the work on site, checks every milestone and keeps you informed, so the result matches what you approved.",
  },
];

const REMOTE = { city: "Remote", country: "Worldwide", note: "Online consultation, concept design and drawings for projects abroad." };

const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

/** Studio page. Motion is CSS-only (load sequence + scroll reveals). */
export default async function AboutClient() {
  const { studios } = await getSiteSettings();
  const offices = [...studios, REMOTE];
  return (
    <div className={styles.page}>
      {/* ─── Intro ─── */}
      <section className={styles.intro}>
        <div className="container">
          <span className={`label ${styles.introLabel}`}>The studio</span>
          <h1 className={styles.title}>
            <span className={styles.line}><span>People who design</span></span>
            <span className={styles.line}><span>and stay to build</span></span>
          </h1>
          <div className={styles.introFoot}>
            <p>{siteConfig.aboutLead}</p>
            <Link href="/projects" className="link">
              See the work
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.wide}>
        <div className={styles.wideMedia}>
          <Image
            src="/ProjectsAssets/p5-penthous/cover.jpg"
            alt="Penthouse interior designed by EICAD"
            fill
            preload
            quality={80}
            sizes="100vw"
          />
        </div>
      </div>

      {/* ─── Principles ─── */}
      <section className={styles.principles} aria-labelledby="principles-title">
        <div className="container">
          <header className={styles.head}>
            <span className="label">How we work</span>
            <h2 id="principles-title" className={styles.h2}>
              Three habits behind every project
            </h2>
          </header>
          <div className={styles.principleGrid}>
            {PRINCIPLES.map((p, i) => (
              <article
                key={p.title}
                className={styles.principle}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 0.08}s` }}
              >
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Offices ─── */}
      <section className={styles.offices} aria-labelledby="offices-title">
        <div className={`container ${styles.officesGrid}`}>
          <div>
            <span className="label">Where we are</span>
            <h2 id="offices-title" className={styles.h2}>
              {COUNT_WORDS[studios.length] ?? studios.length} studio{studios.length === 1 ? "" : "s"}, projects worldwide
            </h2>
          </div>
          <ul className={styles.officeList}>
            {offices.map((o, i) => (
              <li key={`${o.city}-${o.country}`} data-reveal style={{ ["--reveal-delay" as string]: `${i * 0.06}s` }}>
                <span className={styles.officeCity}>{o.city}</span>
                <span className={styles.officeCountry}>{o.country}</span>
                <p>{o.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQSection />

      <ContactBand />
    </div>
  );
}
