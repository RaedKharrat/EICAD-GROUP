'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';
import BrandTowers from './BrandTowers';

const LINKS = [
  { href: '/projects', label: 'Projects' },
  { href: '/#services', label: 'Services' },
  { href: '/about', label: 'Studio' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  // Solid bar after the first screen; tucks away while scrolling down,
  // returns as soon as you scroll up. One rAF-throttled listener.
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        setHidden(y > 320 && y > lastY.current + 4);
        if (y < lastY.current - 4 || y < 320) setHidden(false);
        lastY.current = y;
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Let sticky bars elsewhere (e.g. gallery filters) dock under the navbar
  useEffect(() => {
    document.documentElement.dataset.nav = hidden && !open ? 'hidden' : 'shown';
  }, [hidden, open]);

  // Close the mobile menu on navigation; lock page scroll while open
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) =>
    href.startsWith('/#') ? false : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`${styles.navbar} ${scrolled ? styles.scrolled : ''} ${
        hidden && !open ? styles.hidden : ''
      } ${open ? styles.menuOpen : ''}`}
      style={{ viewTransitionName: 'site-header' }}
    >
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="EICAD Group, home">
          <BrandTowers className={styles.logoMark} gradientId="nav-gold" strokeWidth={6.5} />
          <span className={styles.logoText}>
            <span className={styles.logoWord}>EICAD</span>
            <span className={styles.logoGroup}>Group</span>
          </span>
        </Link>

        <nav className={styles.links} aria-label="Main">
          {LINKS.slice(0, 3).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${styles.link} ${isActive(l.href) ? styles.active : ''}`}
              aria-current={isActive(l.href) ? 'page' : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <Link href="/contact" className={`btn btn-accent ${styles.cta}`}>
            Start a project
          </Link>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={styles.sheet} aria-hidden={!open}>
        <nav className={styles.sheetLinks} aria-label="Mobile">
          {[{ href: '/', label: 'Home' }, ...LINKS].map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              tabIndex={open ? 0 : -1}
              style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : '0s' }}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <p className={styles.sheetNote}>
          Studios in Tunis and Montréal. We reply within one working day.
        </p>
      </div>
    </header>
  );
}
