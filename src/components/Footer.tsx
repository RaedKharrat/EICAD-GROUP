import Image from 'next/image';
import Link from 'next/link';
import BrandTowers from './BrandTowers';
import styles from './Footer.module.css';
import { SERVICE_LABELS } from '@/app/projects/project-data';
import { formatPhone, getSiteSettings } from '@/lib/settingsApi';

export default async function Footer() {
  const year = new Date().getFullYear();
  const { contact, studios, social, company } = await getSiteSettings();
  const socials = [
    { label: 'Instagram', url: social.instagram },
    { label: 'LinkedIn', url: social.linkedin },
    { label: 'Facebook', url: social.facebook },
  ].filter((s) => s.url);

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <p className={styles.statement}>
            Architecture, interiors, construction and renovation, handled by
            one team from the first sketch to the keys.
          </p>
          <Link href="/contact" className="btn btn-accent">
            Start a project
          </Link>
        </div>

        <div className={styles.grid}>
          <nav className={styles.col} aria-labelledby="footer-explore">
            <h2 id="footer-explore">Explore</h2>
            <ul>
              <li><Link href="/projects">Projects</Link></li>
              <li><Link href="/#services">Services</Link></li>
              <li><Link href="/about">Studio</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </nav>

          <nav className={styles.col} aria-labelledby="footer-work">
            <h2 id="footer-work">Our work</h2>
            <ul>
              {Object.entries(SERVICE_LABELS).map(([key, label]) => (
                <li key={key}>
                  <Link href={`/projects?service=${key}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={`${styles.col} ${styles.wide}`}>
            <h2>Talk to us</h2>
            <ul>
              {contact.phones.map((phone) => (
                <li key={phone.number} className={styles.phone}>
                  <span>{phone.label}</span>
                  <a href={`tel:+${phone.number}`}>{formatPhone(phone.number)}</a>
                </li>
              ))}
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
            </ul>
          </div>

          <div className={`${styles.col} ${styles.wide}`}>
            <h2>Studios</h2>
            <ul>
              {studios.map((s) => (
                <li key={`${s.city}-${s.country}`}>
                  {s.city}, {s.country}
                </li>
              ))}
              <li>Remote projects worldwide</li>
            </ul>
          </div>
        </div>
      </div>

      {/* The full logo, centred over one of the studio's façades */}
      <div className={styles.markWrap}>
        <Image
          src="/ProjectsAssets/p2/detail-1.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={70}
          className={styles.markImg}
        />
        <div className={`container ${styles.markInner}`} data-reveal>
          <BrandTowers className={styles.markTowers} gradientId="footer-gold" strokeWidth={2} />
          <div className={styles.markRow} aria-hidden="true">
            <span className={styles.markRule} />
            <span className={styles.markWord}>EICAD</span>
            <span className={styles.markRule} />
          </div>
          <span className={styles.markGroup} aria-hidden="true">
            Group
          </span>
          <p className={styles.markTagline}>
            <span className="sr-only">EICAD Group: </span>{company.tagline}
          </p>
        </div>
      </div>

      <div className="container">
        <div className={styles.bottom}>
          <p>© {year} {company.name}. Designed and built in Tunis.</p>
          {socials.length > 0 && (
            <ul className={styles.social} aria-label="Social media">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
