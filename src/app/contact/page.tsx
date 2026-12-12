import { getSiteSettings, formatPhone, whatsappNumbers } from "@/lib/settingsApi";
import { getDynamicProjectBySlug } from "@/lib/projectsApi";
import ContactForm from "./ContactForm";
import styles from "./contact.module.css";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ project?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { project: slug } = await searchParams;
  const [settings, project] = await Promise.all([
    getSiteSettings(),
    slug && /^[a-z0-9-]{1,160}$/.test(slug) ? getDynamicProjectBySlug(slug) : Promise.resolve(null),
  ]);
  const { contact, studios } = settings;

  return (
    <div className={styles.page}>
      <section className={styles.intro}>
        <div className="container">
          <span className={`label ${styles.introLabel}`}>Contact</span>
          <h1 className={styles.title}>
            <span className={styles.line}><span>Tell us about</span></span>
            <span className={styles.line}><span>your project</span></span>
          </h1>
          <p className={styles.lead}>
            A few lines are enough to start: what you want to build or change,
            where, and roughly when. {contact.responseTime}
          </p>
        </div>
      </section>

      <section className={styles.body}>
        <div className={`container ${styles.grid}`}>
          <ContactForm
            email={contact.email}
            whatsapp={whatsappNumbers(settings)[0]?.number ?? null}
            responseTime={contact.responseTime}
            project={project && !project.comingSoon ? { slug: project.slug, title: project.title } : null}
          />

          <aside className={styles.aside} aria-label="Direct contact">
            <dl>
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
              <div>
                <dt>Studios</dt>
                <dd>{studios.map((s) => `${s.city}, ${s.country}`).join(" and ")}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </div>
  );
}
