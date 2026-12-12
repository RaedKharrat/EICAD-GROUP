import { useCallback, useEffect, useState } from 'react';
import { api, session, SESSION_EXPIRED } from './lib/api';
import type { AdminUser } from './lib/types';
import { useRoute, navigate } from './lib/router';
import { useTheme } from './lib/theme';
import { ToastProvider } from './lib/toast';
import { Shell } from './components/Shell';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { ProjectEditor } from './pages/ProjectEditor';
import { Inquiries } from './pages/Inquiries';
import { Settings } from './pages/Settings';
import { BrandMark } from './components/Icon';
import { Welcome } from './components/Welcome';

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  inquiries: 'Inquiries',
  settings: 'Settings',
};

export default function App() {
  const { theme, toggle } = useTheme();
  const route = useRoute();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(() => Boolean(session.get()));
  const [notice, setNotice] = useState<string>();
  const [newInquiries, setNewInquiries] = useState(0);
  // Loading screen after sign-in or a restored session, then a soft entrance
  const [welcome, setWelcome] = useState<null | 'signin' | 'restore'>(null);
  const [entering, setEntering] = useState(false);

  const section = TITLES[route[0]] ? route[0] : 'dashboard';

  // Restore the session on load
  useEffect(() => {
    if (!session.get()) return;
    api
      .me()
      .then((u) => {
        setUser(u);
        setWelcome('restore');
      })
      .catch(() => session.clear())
      .finally(() => setChecking(false));
  }, []);

  // Any 401 from the API lands back here
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setNotice('Your session has ended. Please sign in again.');
    };
    window.addEventListener(SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired);
  }, []);

  const refreshCounts = useCallback(() => {
    if (!session.get()) return;
    api.inquiryCounts().then((c) => setNewInquiries(c.new)).catch(() => {});
  }, []);

  // Keep the unread badge fresh: on navigation, every minute, and when the tab regains focus
  useEffect(() => {
    if (!user || welcome) return;
    refreshCounts();
    const t = window.setInterval(refreshCounts, 60_000);
    window.addEventListener('focus', refreshCounts);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('focus', refreshCounts);
    };
  }, [user, welcome, route, refreshCounts]);

  useEffect(() => {
    document.title = user ? `${TITLES[section]} · EICAD back office` : 'Sign in · EICAD back office';
  }, [section, user]);

  const signOut = () => {
    session.clear();
    setUser(null);
    setNotice('You have signed out.');
    navigate('dashboard');
  };

  if (checking) {
    return (
      <div className="boot" aria-label="Loading">
        <BrandMark size={44} />
      </div>
    );
  }

  return (
    <ToastProvider>
      {!user ? (
        <Login
          notice={notice}
          theme={theme}
          onToggleTheme={toggle}
          onSignedIn={(u) => {
            setNotice(undefined);
            setUser(u);
            setWelcome('signin');
          }}
        />
      ) : welcome ? (
        <Welcome
          user={user}
          returning={welcome === 'signin'}
          onDone={() => {
            setWelcome(null);
            setEntering(true);
            window.setTimeout(() => setEntering(false), 900);
          }}
        />
      ) : (
        <Shell entering={entering} section={section} user={user} theme={theme} onToggleTheme={toggle} onSignOut={signOut} newInquiries={newInquiries}>
          {section === 'dashboard' && <Dashboard user={user} />}
          {section === 'projects' && (route[1] ? <ProjectEditor id={route[1]} /> : <Projects />)}
          {section === 'inquiries' && <Inquiries selectedId={route[1]} onChanged={refreshCounts} />}
          {section === 'settings' && <Settings tab={route[1]} user={user} onUserChange={setUser} />}
        </Shell>
      )}
    </ToastProvider>
  );
}
