import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Series } from '../lib/types';
import { formatNumber } from '../lib/format';

/* Hand-built SVG charts: no library, themed by CSS variables. */

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** 0, then "nice" round steps above the max. */
function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  if (max <= count) return Array.from({ length: Math.ceil(max) + 1 }, (_, i) => i);
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  // Counts are whole numbers: never step by less than 1
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw);
  const ticks: number[] = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(Math.round(v * 100) / 100);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

/** Arrow keys move through points; returns handlers for a focusable chart. */
function useKeyboardIndex(length: number, setActive: (fn: (i: number | null) => number | null) => void) {
  return (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActive((i) => {
        const cur = i ?? (e.key === 'ArrowRight' ? -1 : length);
        return Math.min(length - 1, Math.max(0, cur + (e.key === 'ArrowRight' ? 1 : -1)));
      });
    }
    if (e.key === 'Escape') setActive(() => null);
  };
}

type Formatter = (key: string) => string;

export function AreaChart({
  data,
  height = 220,
  label,
  formatKey = (k) => k,
  formatTick = formatKey,
  unit = '',
}: {
  data: Series[];
  height?: number;
  label: string;
  formatKey?: Formatter;
  formatTick?: Formatter;
  unit?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const onKey = useKeyboardIndex(data.length, setActive);

  const pad = { top: 16, right: 12, bottom: 28, left: 34 };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const max = Math.max(...data.map((d) => d.count), 0);
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] || 1;

  const pts = useMemo(
    () =>
      data.map((d, i) => ({
        x: pad.left + (data.length > 1 ? (i / (data.length - 1)) * w : w / 2),
        y: pad.top + h - (d.count / top) * h,
      })),
    [data, w, h, top, pad.left, pad.top],
  );

  // Smooth curve through the points (monotone-ish cubic)
  const line = pts.reduce((acc, p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = pts[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }, '');
  const area = pts.length ? `${line} L${pts[pts.length - 1].x},${pad.top + h} L${pts[0].x},${pad.top + h} Z` : '';

  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 70))));

  const onMove = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !data.length) return;
    const x = clientX - rect.left - pad.left;
    const i = Math.round((x / Math.max(w, 1)) * (data.length - 1));
    setActive(Math.min(data.length - 1, Math.max(0, i)));
  };

  const a = active !== null ? pts[active] : null;
  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <div
      ref={ref}
      className="chart"
      style={{ height }}
      tabIndex={0}
      role="img"
      aria-label={`${label}: ${formatNumber(total)} in total. Use the arrow keys to read each point.`}
      onKeyDown={onKey}
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseLeave={() => setActive(null)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={height}>
          <defs>
            <linearGradient id={`area-${label.replace(/\W/g, '')}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => {
            const y = pad.top + h - (t / top) * h;
            return (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + w} y1={y} y2={y} className="chart-grid" />
                <text x={pad.left - 8} y={y + 4} className="chart-tick" textAnchor="end">
                  {formatNumber(t)}
                </text>
              </g>
            );
          })}
          {data.map((d, i) =>
            (i % labelEvery === 0 && data.length - 1 - i > labelEvery / 2) || i === data.length - 1 ? (
              <text key={d.key} x={pts[i].x} y={height - 8} className="chart-tick" textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>
                {formatTick(d.key)}
              </text>
            ) : null,
          )}
          <path d={area} fill={`url(#area-${label.replace(/\W/g, '')})`} className="chart-area" />
          <path d={line} className="chart-line" />
          {a && (
            <g>
              <line x1={a.x} x2={a.x} y1={pad.top} y2={pad.top + h} className="chart-guide" />
              <circle cx={a.x} cy={a.y} r={4.5} className="chart-dot" />
            </g>
          )}
        </svg>
      )}
      {a && active !== null && (
        <div
          className="chart-tip"
          style={{ left: Math.min(Math.max(a.x, 70), width - 70), top: Math.max(a.y - 12, 8) }}
          aria-live="polite"
        >
          <strong>
            {formatNumber(data[active].count)}
            {unit && ` ${data[active].count === 1 ? unit : `${unit}s`}`}
          </strong>
          <span>{formatKey(data[active].key)}</span>
        </div>
      )}
    </div>
  );
}

export function ColumnChart({
  data,
  height = 220,
  label,
  formatKey = (k) => k,
  formatTick = formatKey,
  unit = '',
}: {
  data: Series[];
  height?: number;
  label: string;
  formatKey?: Formatter;
  formatTick?: Formatter;
  unit?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const onKey = useKeyboardIndex(data.length, setActive);

  const pad = { top: 16, right: 8, bottom: 28, left: 30 };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const ticks = niceTicks(Math.max(...data.map((d) => d.count), 0));
  const top = ticks[ticks.length - 1] || 1;
  const slot = data.length ? w / data.length : 0;
  const bar = Math.min(28, slot * 0.56);
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 56))));

  return (
    <div
      ref={ref}
      className="chart"
      style={{ height }}
      tabIndex={0}
      role="img"
      aria-label={`${label}. Use the arrow keys to read each column.`}
      onKeyDown={onKey}
      onMouseLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={height}>
          {ticks.map((t) => {
            const y = pad.top + h - (t / top) * h;
            return (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + w} y1={y} y2={y} className="chart-grid" />
                <text x={pad.left - 8} y={y + 4} className="chart-tick" textAnchor="end">
                  {formatNumber(t)}
                </text>
              </g>
            );
          })}
          {data.map((d, i) => {
            const bh = (d.count / top) * h;
            const x = pad.left + slot * i + (slot - bar) / 2;
            return (
              <g key={d.key} onMouseEnter={() => setActive(i)}>
                {/* Full-height hit area, easier to hover than a thin bar */}
                <rect x={pad.left + slot * i} y={pad.top} width={slot} height={h} fill="transparent" />
                <rect
                  x={x}
                  y={pad.top + h - Math.max(bh, d.count ? 2 : 0)}
                  width={bar}
                  height={Math.max(bh, d.count ? 2 : 0)}
                  className={`chart-bar ${active === i ? 'is-active' : ''} ${active !== null && active !== i ? 'is-dim' : ''}`}
                />
                {((i % labelEvery === 0 && data.length - 1 - i > labelEvery / 2) || i === data.length - 1) && (
                  <text x={x + bar / 2} y={height - 8} className="chart-tick" textAnchor="middle">
                    {formatTick(d.key)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {active !== null && data[active] && (
        <div
          className="chart-tip"
          style={{
            left: Math.min(Math.max(pad.left + slot * active + slot / 2, 70), width - 70),
            top: Math.max(pad.top + h - (data[active].count / top) * h - 12, 8),
          }}
        >
          <strong>
            {formatNumber(data[active].count)}
            {unit && ` ${data[active].count === 1 ? unit : `${unit}s`}`}
          </strong>
          <span>{formatKey(data[active].key)}</span>
        </div>
      )}
    </div>
  );
}

const DONUT_COLORS = ['var(--gold)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];

export function Donut({ data, label, formatKey = (k) => k, centerLabel }: { data: Series[]; label: string; formatKey?: Formatter; centerLabel: string }) {
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.count, 0);
  const r = 58;
  const c = 2 * Math.PI * r;
  let offset = 0;

  const shown = active !== null ? data[active] : null;

  return (
    <div className="donut" role="group" aria-label={label}>
      <svg viewBox="0 0 160 160" className="donut-svg" aria-hidden="true">
        <circle cx="80" cy="80" r={r} className="donut-track" />
        {total > 0 &&
          data.map((d, i) => {
            const len = (d.count / total) * c;
            const gap = data.length > 1 ? 2 : 0;
            const el = (
              <circle
                key={d.key}
                cx="80"
                cy="80"
                r={r}
                stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
                strokeDasharray={`${Math.max(len - gap, 0)} ${c}`}
                strokeDashoffset={-offset}
                className={`donut-seg ${active !== null && active !== i ? 'is-dim' : ''}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              />
            );
            offset += len;
            return el;
          })}
        <text x="80" y="78" textAnchor="middle" className="donut-value">
          {formatNumber(shown ? shown.count : total)}
        </text>
        <text x="80" y="97" textAnchor="middle" className="donut-caption">
          {shown ? `${Math.round((shown.count / Math.max(total, 1)) * 100)}%` : centerLabel}
        </text>
      </svg>
      <ul className="legend">
        {data.map((d, i) => (
          <li key={d.key}>
            <button
              type="button"
              className={active === i ? 'is-on' : ''}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <span className="legend-swatch" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
              <span className="legend-label">{formatKey(d.key)}</span>
              <span className="legend-value">{formatNumber(d.count)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked horizontal bars: label, value and a proportional track. */
export function BarList({ data, formatKey = (k) => k, empty = 'Nothing yet' }: { data: Series[]; formatKey?: Formatter; empty?: string }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  if (!data.length) return <p className="muted small">{empty}</p>;
  return (
    <ul className="barlist">
      {data.map((d) => (
        <li key={d.key}>
          <div className="barlist-row">
            <span className="barlist-label">{formatKey(d.key)}</span>
            <span className="barlist-value">{formatNumber(d.count)}</span>
          </div>
          <span className="barlist-track">
            <span className="barlist-fill" style={{ width: `${(d.count / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Tiny trend line for stat cards */
export function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${28 - (v / max) * 26}`).join(' ');
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="spark" aria-hidden="true">
      <polyline points={pts} />
    </svg>
  );
}
