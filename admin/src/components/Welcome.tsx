import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { primed } from '../lib/primed';
import type { AdminUser } from '../lib/types';
import { Icon } from './Icon';

type StepState = 'wait' | 'done' | 'warn';

// Long enough to read after signing in; quicker when a reload restores the session
const MIN_MS = { signin: 1500, restore: 800 };
const EXIT_MS = 550;

const TOWERS: Array<[number, number, number]> = [
  [4, 168, 250], [11, 158, 250], [18, 150, 250], [25, 144, 250],
  [44, 40, 250], [51, 32, 250], [58, 25, 250], [65, 18, 250], [72, 12, 250], [79, 7, 250],
  [90, 2, 92], [97, 0, 100], [104, 4, 108],
  [118, 116, 250], [125, 112, 250], [132, 110, 250], [139, 113, 250], [146, 118, 250], [153, 124, 250],
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/**
 * Shown after signing in (and when a saved session is restored).
 * Each line is a real request; the dashboard then opens with its data ready.
 */
export function Welcome({ user, onDone, returning }: { user: AdminUser; onDone: () => void; returning?: boolean }) {
  const [steps, setSteps] = useState<Record<string, StepState>>({
    projects: 'wait',
    inquiries: 'wait',
    settings: 'wait',
    stats: 'wait',
  });
  const [counts, setCounts] = useState<{ projects?: number; newInquiries?: number }>({});
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let alive = true;
    const started = performance.now();
    const mark = (key: string, state: StepState) => alive && setSteps((s) => ({ ...s, [key]: state }));

    const jobs = [
      api.projects().then((p) => {
        if (alive) setCounts((c) => ({ ...c, projects: p.length }));
        mark('projects', 'done');
      }),
      api.inquiryCounts().then((c) => {
        if (alive) setCounts((x) => ({ ...x, newInquiries: c.new }));
        mark('inquiries', 'done');
      }),
      api.settings().then(() => mark('settings', 'done')),
      api.stats().then((s) => {
        primed.setStats(s);
        mark('stats', 'done');
      }),
    ].map((job, i) =>
      // A failed step never blocks the way in: the page shows its own error
      job.catch(() => mark(['projects', 'inquiries', 'settings', 'stats'][i], 'warn')),
    );

    Promise.all(jobs).then(() => {
      const wait = Math.max(0, MIN_MS[returning ? 'signin' : 'restore'] - (performance.now() - started));
      window.setTimeout(() => {
        if (!alive) return;
        setLeaving(true);
        window.setTimeout(() => alive && doneRef.current(), EXIT_MS);
      }, wait);
    });

    return () => {
      alive = false;
    };
  }, [returning]);

  const total = Object.keys(steps).length;
  const finished = Object.values(steps).filter((s) => s !== 'wait').length;
  const firstName = (user.name || '').split(' ')[0];
  const name = firstName && firstName !== 'EICAD' ? firstName : '';

  const rows: Array<{ key: string; label: string; detail?: string }> = [
    { key: 'projects', label: 'Projects', detail: counts.projects !== undefined ? `${counts.projects} in the portfolio` : undefined },
    {
      key: 'inquiries',
      label: 'Messages',
      detail: counts.newInquiries !== undefined ? (counts.newInquiries ? `${counts.newInquiries} new` : 'All caught up') : undefined,
    },
    { key: 'settings', label: 'Site settings' },
    { key: 'stats', label: 'Statistics' },
  ];

  return (
    <div className={`welcome ${leaving ? 'is-leaving' : ''}`} role="status" aria-live="polite" aria-label="Preparing the back office">
      <div className="welcome-inner">
        <svg className="welcome-mark" viewBox="0 0 157 252" fill="none" aria-hidden="true">
          {TOWERS.map(([x, top, bottom], i) => {
            const hangs = bottom < 250;
            return (
              <line
                key={x}
                x1={x}
                x2={x}
                y1={hangs ? top : bottom}
                y2={hangs ? bottom : top}
                pathLength={1}
                stroke="var(--gold)"
                strokeWidth={3}
                style={{ animationDelay: `${i * 0.03}s` }}
              />
            );
          })}
        </svg>

        <h1 className="welcome-title">
          {returning ? 'Welcome back' : greeting()}
          {name && <>, <span>{name}</span></>}
        </h1>
        <p className="welcome-sub">Getting the back office ready</p>

        <ul className="welcome-steps">
          {rows.map((r, i) => (
            <li key={r.key} className={`is-${steps[r.key]}`} style={{ animationDelay: `${0.25 + i * 0.07}s` }}>
              <span className="welcome-icon" aria-hidden="true">
                {steps[r.key] === 'wait' ? <span className="spinner" /> : steps[r.key] === 'done' ? <Icon name="check" size={14} /> : <Icon name="alert" size={14} />}
              </span>
              <span className="welcome-label">{r.label}</span>
              <span className="welcome-detail">{steps[r.key] === 'warn' ? 'Will retry on the page' : r.detail ?? ''}</span>
            </li>
          ))}
        </ul>
      </div>

      <span className="welcome-progress" style={{ transform: `scaleX(${0.08 + (finished / total) * 0.92})` }} aria-hidden="true" />
    </div>
  );
}
