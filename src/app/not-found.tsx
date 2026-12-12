import Link from 'next/link';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <section className={styles.wrap}>
      <div className="container">
        <span className="label">Error 404</span>
        <h1 className={styles.title}>This page doesn&apos;t exist</h1>
        <p className={styles.text}>
          The link may be old or mistyped. Our projects and contact details are
          one click away.
        </p>
        <div className={styles.actions}>
          <Link href="/projects" className="btn btn-accent">
            See our projects
          </Link>
          <Link href="/" className="btn btn-outline">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  );
}
