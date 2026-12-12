import { useState, type FormEvent } from 'react';
import { api, ApiError, session } from '../lib/api';
import type { AdminUser } from '../lib/types';
import { BrandMark, Icon } from '../components/Icon';
import { Button, Field, TextInput } from '../components/ui';
import type { Theme } from '../lib/theme';

export function Login({ onSignedIn, notice, theme, onToggleTheme }: { onSignedIn: (u: AdminUser) => void; notice?: string; theme: Theme; onToggleTheme: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.login(email.trim(), password);
      session.set(res.accessToken);
      onSignedIn(res.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <div className="login-art" aria-hidden="true">
        <div className="login-art-inner">
          <BrandMark size={120} />
          <p className="login-art-word">EICAD</p>
          <p className="login-art-tag">From concept to key</p>
        </div>
      </div>

      <div className="login-panel">
        <button className="icon-btn login-theme" onClick={onToggleTheme} aria-label="Switch theme">
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
        <form className="login-form" onSubmit={submit} noValidate>
          <div className="login-head">
            <span className="login-mark"><BrandMark size={30} /></span>
            <h1>Sign in to the back office</h1>
            <p>Manage projects, messages and the details shown on the EICAD site.</p>
          </div>

          {notice && !error && <p className="notice notice-info">{notice}</p>}
          {error && (
            <p className="notice notice-error" role="alert">
              <Icon name="alert" size={16} />
              {error}
            </p>
          )}

          <Field label="Email" htmlFor="email">
            <TextInput id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Password" htmlFor="password">
            <div className="input-affix">
              <TextInput
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="affix-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </Field>

          <Button type="submit" variant="primary" loading={busy} disabled={!email || !password} className="btn-block">
            Sign in
          </Button>
          <p className="login-foot">Access is limited to EICAD staff. Sessions end after 3 days.</p>
        </form>
      </div>
    </div>
  );
}
