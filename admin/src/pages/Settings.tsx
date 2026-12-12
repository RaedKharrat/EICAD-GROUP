import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api, session, SITE_URL } from '../lib/api';
import type { AdminUser, ProjectItem, SitePhone, SiteSettings } from '../lib/types';
import { formatDate, formatPhone, timeAgo } from '../lib/format';
import { href } from '../lib/router';
import { useToast } from '../lib/toast';
import { Button, Card, ConfirmDialog, Field, IconButton, PageHeader, Skeleton, TextArea, TextInput, Toggle } from '../components/ui';
import { Icon, type IconName } from '../components/Icon';
import { HeroPicker } from '../components/HeroPicker';

const TABS: Array<{ id: string; label: string; icon: IconName; text: string }> = [
  { id: 'contact', label: 'Contact', icon: 'phone', text: 'Email, phone and WhatsApp numbers' },
  { id: 'company', label: 'Company', icon: 'building', text: 'Name, tagline, studios and social links' },
  { id: 'homepage', label: 'Homepage', icon: 'chart', text: 'Figures, intro and featured projects' },
  { id: 'account', label: 'Account & security', icon: 'shield', text: 'Your profile and password' },
];

/* ── Site settings (contact, company, homepage) share one form ── */

function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saved, setSaved] = useState('');
  useEffect(() => {
    api.settings().then((s) => {
      setSettings(s);
      setSaved(JSON.stringify(s));
    });
  }, []);
  return { settings, setSettings, saved, setSaved };
}

function PhonesEditor({ phones, onChange }: { phones: SitePhone[]; onChange: (p: SitePhone[]) => void }) {
  const update = (i: number, patch: Partial<SitePhone>) => onChange(phones.map((p, k) => (k === i ? { ...p, ...patch } : p)));
  return (
    <div className="repeater">
      {phones.map((p, i) => (
        <div className="repeater-row phone-row" key={i}>
          <Field label="Label" htmlFor={`pl-${i}`}>
            <TextInput id={`pl-${i}`} value={p.label} onChange={(e) => update(i, { label: e.target.value })} placeholder="Tunis" />
          </Field>
          <Field label="Number" htmlFor={`pn-${i}`} hint={p.number ? `Shown as ${formatPhone(p.number)}` : 'Country code first, digits only'}>
            <div className="input-affix">
              <span className="affix">+</span>
              <TextInput
                id={`pn-${i}`}
                inputMode="tel"
                value={p.number}
                onChange={(e) => update(i, { number: e.target.value.replace(/\D/g, '') })}
                placeholder="21655566536"
              />
            </div>
          </Field>
          <label className="check">
            <input type="checkbox" checked={p.whatsapp} onChange={(e) => update(i, { whatsapp: e.target.checked })} />
            <span>WhatsApp</span>
          </label>
          <IconButton icon="trash" label="Remove this number" type="button" onClick={() => onChange(phones.filter((_, k) => k !== i))} />
        </div>
      ))}
      {phones.length < 6 && (
        <Button type="button" size="sm" variant="ghost" icon="plus" onClick={() => onChange([...phones, { label: '', number: '', whatsapp: true }])}>
          Add a number
        </Button>
      )}
    </div>
  );
}

function SiteSettingsForm({ tab }: { tab: 'contact' | 'company' | 'homepage' }) {
  const toast = useToast();
  const { settings, setSettings, saved, setSaved } = useSiteSettings();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tab === 'homepage') api.projects().then(setProjects).catch(() => {});
  }, [tab]);

  const dirty = settings !== null && JSON.stringify(settings) !== saved;

  if (!settings) {
    return (
      <Card>
        <div className="form-stack"><Skeleton h={40} /><Skeleton h={40} /><Skeleton h={90} /></div>
      </Card>
    );
  }

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => setSettings({ ...settings, [key]: value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const next = await api.saveSettings(settings);
      setSettings(next);
      setSaved(JSON.stringify(next));
      toast('Saved. The site shows the new details right away.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const years = new Date().getFullYear() - settings.stats.foundedYear;
  const liveProjects = projects.filter((p) => !p.comingSoon);
  const completed = projects.filter((p) => p.phaseDeProjet === 'terminer').length;
  const countries = new Set(projects.map((p) => (p.location ?? '').split(',').pop()?.trim()).filter(Boolean)).size;

  return (
    <form onSubmit={submit} className="stack" noValidate>
      {error && <p className="notice notice-error"><Icon name="alert" size={16} /> {error}</p>}

      {tab === 'contact' && (
        <>
          <Card title="Email and hours">
            <div className="form-grid">
              <Field label="Contact email" htmlFor="email" hint="Shown on every page and used by the contact form">
                <TextInput id="email" type="email" value={settings.contact.email} onChange={(e) => set('contact', { ...settings.contact, email: e.target.value })} />
              </Field>
              <Field label="Opening hours" htmlFor="hours">
                <TextInput id="hours" value={settings.contact.hours} onChange={(e) => set('contact', { ...settings.contact, hours: e.target.value })} placeholder="Monday to Friday, 9:00 to 18:00" />
              </Field>
              <div className="span-2">
                <Field label="Reply promise" htmlFor="resp" hint="Shown under the contact form">
                  <TextInput id="resp" value={settings.contact.responseTime} onChange={(e) => set('contact', { ...settings.contact, responseTime: e.target.value })} />
                </Field>
              </div>
            </div>
          </Card>
          <Card title="Phone and WhatsApp numbers">
            <p className="muted small card-intro">
              Numbers marked WhatsApp appear in the green chat button on the site. The first one is used for “Ask on WhatsApp” links.
            </p>
            <PhonesEditor phones={settings.contact.phones} onChange={(phones) => set('contact', { ...settings.contact, phones })} />
          </Card>
        </>
      )}

      {tab === 'company' && (
        <>
          <Card title="Identity">
            <div className="form-grid">
              <Field label="Company name" htmlFor="cname">
                <TextInput id="cname" value={settings.company.name} onChange={(e) => set('company', { ...settings.company, name: e.target.value })} />
              </Field>
              <Field label="Tagline" htmlFor="tagline">
                <TextInput id="tagline" value={settings.company.tagline} onChange={(e) => set('company', { ...settings.company, tagline: e.target.value })} />
              </Field>
              <div className="span-2">
                <Field label="Short description" htmlFor="cdesc" hint={`${settings.company.description.length}/600. Used for search engines and link previews.`}>
                  <TextArea id="cdesc" rows={3} maxLength={600} value={settings.company.description} onChange={(e) => set('company', { ...settings.company, description: e.target.value })} />
                </Field>
              </div>
            </div>
          </Card>

          <Card title="Studios">
            <div className="repeater">
              {settings.studios.map((s, i) => (
                <div className="repeater-row studio-row" key={i}>
                  <Field label="City" htmlFor={`sc-${i}`}>
                    <TextInput id={`sc-${i}`} value={s.city} onChange={(e) => set('studios', settings.studios.map((x, k) => (k === i ? { ...x, city: e.target.value } : x)))} />
                  </Field>
                  <Field label="Country" htmlFor={`sn-${i}`}>
                    <TextInput id={`sn-${i}`} value={s.country} onChange={(e) => set('studios', settings.studios.map((x, k) => (k === i ? { ...x, country: e.target.value } : x)))} />
                  </Field>
                  <Field label="Note" htmlFor={`so-${i}`} optional>
                    <TextInput id={`so-${i}`} value={s.note} onChange={(e) => set('studios', settings.studios.map((x, k) => (k === i ? { ...x, note: e.target.value } : x)))} placeholder="Head office" />
                  </Field>
                  <IconButton icon="trash" label="Remove this studio" type="button" onClick={() => set('studios', settings.studios.filter((_, k) => k !== i))} />
                </div>
              ))}
              {settings.studios.length < 8 && (
                <Button type="button" size="sm" variant="ghost" icon="plus" onClick={() => set('studios', [...settings.studios, { city: '', country: '', note: '' }])}>
                  Add a studio
                </Button>
              )}
            </div>
          </Card>

          <Card title="Social links">
            <div className="form-grid">
              {(['instagram', 'linkedin', 'facebook'] as const).map((k) => (
                <Field key={k} label={k[0].toUpperCase() + k.slice(1)} htmlFor={k} optional>
                  <TextInput id={k} type="url" value={settings.social[k]} onChange={(e) => set('social', { ...settings.social, [k]: e.target.value })} placeholder={`https://www.${k}.com/…`} />
                </Field>
              ))}
            </div>
          </Card>
        </>
      )}

      {tab === 'homepage' && (
        <>
          <Card title="Key figures">
            <p className="muted small card-intro">Shown in the row of figures under the homepage photo. Leave a figure empty to count it from your projects.</p>
            <div className="form-grid three">
              <Field label="Year the studio started" htmlFor="founded" hint={`Shows as “${years}+ years”`}>
                <TextInput id="founded" type="number" min={1950} max={new Date().getFullYear()} value={settings.stats.foundedYear}
                  onChange={(e) => set('stats', { ...settings.stats, foundedYear: Number(e.target.value) || settings.stats.foundedYear })} />
              </Field>
              <Field label="Projects completed" htmlFor="pov" optional hint={`Counted now: ${completed}`}>
                <TextInput id="pov" type="number" min={0} value={settings.stats.projectsOverride ?? ''} placeholder={String(completed)}
                  onChange={(e) => set('stats', { ...settings.stats, projectsOverride: e.target.value === '' ? null : Number(e.target.value) })} />
              </Field>
              <Field label="Countries" htmlFor="cov" optional hint={`Counted now: ${countries}`}>
                <TextInput id="cov" type="number" min={0} value={settings.stats.countriesOverride ?? ''} placeholder={String(countries)}
                  onChange={(e) => set('stats', { ...settings.stats, countriesOverride: e.target.value === '' ? null : Number(e.target.value) })} />
              </Field>
            </div>
          </Card>
          <Card title="First impression">
            <div className="form-stack">
              <Toggle
                checked={settings.home.showIntro}
                onChange={(v) => set('home', { ...settings.home, showIntro: v })}
                label="Logo intro on the homepage"
                description="The animated EICAD logo that plays before the homepage appears."
              />
            </div>
          </Card>
          <Card title="Homepage projects">
            <p className="muted small card-intro">The projects that take turns in the large photo at the top of the homepage.</p>
            {projects.length ? (
              <HeroPicker
                projects={liveProjects}
                value={settings.home.heroProjectSlugs}
                onChange={(heroProjectSlugs) => set('home', { ...settings.home, heroProjectSlugs })}
              />
            ) : (
              <Skeleton h={120} />
            )}
          </Card>
        </>
      )}

      <div className={`savebar ${dirty ? 'is-visible' : ''}`} aria-hidden={!dirty}>
        <span>You have unsaved changes</span>
        <Button type="button" variant="ghost" size="sm" onClick={() => setSettings(JSON.parse(saved))}>Discard</Button>
        <Button type="submit" variant="primary" size="sm" loading={busy}>Save changes</Button>
      </div>
      {settings.updatedAt && <p className="muted small">Last saved {timeAgo(settings.updatedAt)}. <a className="link" href={SITE_URL} target="_blank" rel="noopener noreferrer">Check the site</a></p>}
    </form>
  );
}

/* ── Account & security ── */

function strength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 10) score++;
  if (pw.length >= 14) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
  return { score, label: labels[score] };
}

function Account({ user, onUserChange }: { user: AdminUser; onUserChange: (u: AdminUser) => void }) {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [profilePw, setProfilePw] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const [confirmAll, setConfirmAll] = useState(false);
  const [allBusy, setAllBusy] = useState(false);

  const emailChanged = email.trim().toLowerCase() !== user.email;
  const st = useMemo(() => strength(next), [next]);
  const pwValid = next.length >= 10 && /[A-Za-z]/.test(next) && /\d/.test(next) && next === confirm && current.length > 0;

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileBusy(true);
    try {
      const res = await api.updateProfile({ name: name.trim(), email: email.trim(), currentPassword: emailChanged ? profilePw : undefined });
      session.set(res.accessToken);
      onUserChange(res.user);
      setProfilePw('');
      toast('Profile updated');
    } catch (err) {
      setProfileError((err as Error).message);
    } finally {
      setProfileBusy(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwBusy(true);
    try {
      const res = await api.changePassword(current, next);
      session.set(res.accessToken);
      setCurrent('');
      setNext('');
      setConfirm('');
      toast('Password changed. Other devices have been signed out.');
    } catch (err) {
      setPwError((err as Error).message);
    } finally {
      setPwBusy(false);
    }
  };

  const signOutEverywhere = async () => {
    setAllBusy(true);
    try {
      const res = await api.signOutEverywhere();
      session.set(res.accessToken);
      toast('Signed out on every other device');
      setConfirmAll(false);
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setAllBusy(false);
    }
  };

  return (
    <div className="stack">
      <Card title="Profile">
        <form className="form-grid" onSubmit={saveProfile} noValidate>
          {profileError && <p className="notice notice-error span-2"><Icon name="alert" size={16} /> {profileError}</p>}
          <Field label="Your name" htmlFor="pname">
            <TextInput id="pname" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Sign-in email" htmlFor="pemail">
            <TextInput id="pemail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          {emailChanged && (
            <div className="span-2">
              <Field label="Current password" htmlFor="ppw" hint="Needed to change the sign-in email">
                <TextInput id="ppw" type="password" value={profilePw} onChange={(e) => setProfilePw(e.target.value)} autoComplete="current-password" />
              </Field>
            </div>
          )}
          <div className="span-2 form-actions">
            <span className="muted small">
              {user.lastLoginAt ? `Previous sign-in ${formatDate(user.lastLoginAt, true)}` : `Account created ${formatDate(user.createdAt)}`}
            </span>
            <Button type="submit" variant="primary" loading={profileBusy} disabled={(name.trim() === user.name && !emailChanged) || (emailChanged && !profilePw)}>
              Save profile
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Change password">
        <form className="form-stack narrow" onSubmit={changePassword} noValidate>
          {pwError && <p className="notice notice-error"><Icon name="alert" size={16} /> {pwError}</p>}
          <Field label="Current password" htmlFor="cur">
            <TextInput id="cur" type={show ? 'text' : 'password'} value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
          </Field>
          <Field label="New password" htmlFor="new" hint="At least 10 characters, with letters and a number">
            <TextInput id="new" type={show ? 'text' : 'password'} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
          </Field>
          {next && (
            <div className="meter" aria-live="polite">
              <span className="meter-track">
                {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`meter-seg ${i < st.score ? `on s${st.score}` : ''}`} />)}
              </span>
              <span className="small muted">{st.label}</span>
            </div>
          )}
          <Field label="Repeat the new password" htmlFor="rep" error={confirm && confirm !== next ? 'The two passwords are different' : undefined}>
            <TextInput id="rep" type={show ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </Field>
          <label className="check">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            <span>Show passwords</span>
          </label>
          <div className="form-actions">
            <span className="muted small">Changing it signs you out on other devices.</span>
            <Button type="submit" variant="primary" loading={pwBusy} disabled={!pwValid}>Change password</Button>
          </div>
        </form>
      </Card>

      <Card title="Sessions">
        <div className="form-actions">
          <p className="muted small">Lost a laptop or signed in on a shared computer? End every other session at once.</p>
          <Button variant="secondary" icon="logout" onClick={() => setConfirmAll(true)}>Sign out other devices</Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmAll}
        title="Sign out other devices?"
        text="Every other browser signed in to this account will need to sign in again. You stay signed in here."
        confirmLabel="Sign them out"
        busy={allBusy}
        onConfirm={signOutEverywhere}
        onCancel={() => setConfirmAll(false)}
      />
    </div>
  );
}

export function Settings({ tab, user, onUserChange }: { tab?: string; user: AdminUser; onUserChange: (u: AdminUser) => void }) {
  const active = TABS.find((t) => t.id === tab)?.id ?? 'contact';
  return (
    <div className="page">
      <PageHeader title="Settings" subtitle="Details shown on the public site, and your account." />
      <div className="settings">
        <nav className="settings-nav" aria-label="Settings sections">
          {TABS.map((t) => (
            <a key={t.id} href={href(`settings/${t.id}`)} className={`settings-link ${active === t.id ? 'is-active' : ''}`} aria-current={active === t.id ? 'page' : undefined}>
              <Icon name={t.icon} size={17} />
              <span>
                <span className="settings-link-label">{t.label}</span>
                <span className="settings-link-text">{t.text}</span>
              </span>
            </a>
          ))}
        </nav>
        <div className="settings-body" key={active}>
          {active === 'account' ? <Account user={user} onUserChange={onUserChange} /> : <SiteSettingsForm tab={active as 'contact' | 'company' | 'homepage'} />}
        </div>
      </div>
    </div>
  );
}
