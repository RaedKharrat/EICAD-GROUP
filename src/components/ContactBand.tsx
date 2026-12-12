import Link from "next/link";
import { formatPhone, getSiteSettings, whatsappNumbers } from "@/lib/settingsApi";
import styles from "./ContactBand.module.css";

interface ContactBandProps {
  title?: string;
  text?: string;
}

/**
 * Closing call to action shared by every page. No media, no scroll work:
 * just the next step and the direct ways to reach the studio.
 */
export default async function ContactBand({
  title = "Tell us about your project",
  text = "Share your site, your budget and how you want to use the space. You'll hear back within one working day with first thoughts and a clear next step.",
}: ContactBandProps) {
  const settings = await getSiteSettings();
  const { contact } = settings;
  const whatsapp = whatsappNumbers(settings)[0]?.number;

  return (
    <section className={styles.band} aria-labelledby="contact-band-title">
      <div className="container">
        <div className={styles.grid}>
          <div data-reveal>
            <span className="label">Start a project</span>
            <h2 id="contact-band-title" className={styles.title}>
              {title}
            </h2>
            <p className={styles.text}>{text}</p>
            <div className={styles.actions}>
              <Link href="/contact" className="btn btn-accent">
                Write to the studio
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  Message on WhatsApp
                </a>
              )}
            </div>
          </div>

          <dl className={styles.direct} data-reveal style={{ ["--reveal-delay" as string]: "0.12s" }}>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </dd>
            </div>
            {contact.phones.map((p) => (
              <div key={p.number}>
                <dt>{p.label}</dt>
                <dd>
                  <a href={`tel:+${p.number}`}>{formatPhone(p.number)}</a>
                </dd>
              </div>
            ))}
            {contact.hours && (
              <div>
                <dt>Hours</dt>
                <dd>{contact.hours}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </section>
  );
}
