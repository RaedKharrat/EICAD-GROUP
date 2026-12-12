import { useEffect, useState, type ReactNode } from 'react';
import { Icon, BrandMark, type IconName } from './Icon';
import { href } from '../lib/router';
import { SITE_URL } from '../lib/api';
import type { AdminUser } from '../lib/types';
import type { Theme } from '../lib/theme';

const NAV: Array<{ id: string; label: string; icon: IconName }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'projects', label: 'Projects', icon: 'projects' },
  { id: 'inquiries', label: 'Inquiries', icon: 'inbox' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

type Props = {
  section: string;
  user: AdminUser;
  theme: Theme;
  onToggleTheme: () => void;
  onSignOut: () => void;
  newInquiries: number;
  entering?: boolean;
  children: ReactNode;
};

export function Shell({ section, user, theme, onToggleTheme, onSignOut, newInquiries, entering, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile drawer whenever the page changes
  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  const initials = (user.name || user.email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  return (
    <div className={`shell ${menuOpen ? 'menu-open' : ''} ${entering ? 'is-entering' : ''}`}>
      <aside className="sidebar" aria-label="Main">
        <a className="brand" href={href('dashboard')}>
          <BrandMark size={28} />
          <span className="brand-text">
            <span className="brand-name">EICAD</span>
            <span className="brand-sub">Back office</span>
          </span>
        </a>

        <nav className="nav">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={href(item.id)}
              className={`nav-link ${section === item.id ? 'is-active' : ''}`}
              aria-current={section === item.id ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === 'inquiries' && newInquiries > 0 && (
                <span className="nav-count" aria-label={`${newInquiries} new`}>
                  {newInquiries}
                </span>
              )}
            </a>
          ))}
        </nav>

        <div className="sidebar-foot">
          <a className="nav-link" href={SITE_URL} target="_blank" rel="noopener noreferrer">
            <Icon name="external" />
            <span>View the site</span>
          </a>
          <button className="nav-link" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
          </button>

          <div className="me">
            <span className="avatar" aria-hidden="true">{initials}</span>
            <span className="me-text">
              <span className="me-name">{user.name}</span>
              <span className="me-email">{user.email}</span>
            </span>
            <button className="icon-btn" onClick={onSignOut} aria-label="Sign out" title="Sign out">
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />

      <div className="main">
        <div className="mobilebar">
          <button className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <a className="brand brand-compact" href={href('dashboard')}>
            <BrandMark size={22} />
            <span className="brand-name">EICAD</span>
          </a>
          <button className="icon-btn" onClick={onToggleTheme} aria-label="Switch theme">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
        <main className="content" id="content">
          {children}
        </main>
      </div>
    </div>
  );
}
