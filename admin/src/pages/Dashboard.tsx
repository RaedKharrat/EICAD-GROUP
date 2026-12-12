import { useCallback, useEffect, useState } from 'react';
import { api, mediaUrl } from '../lib/api';
import { primed } from '../lib/primed';
import type { AdminUser, StatsOverview } from '../lib/types';
import { delta, formatDate, formatNumber, phaseLabel, serviceLabel, STATUS_LABELS, timeAgo } from '../lib/format';
import { href } from '../lib/router';
import { AreaChart, BarList, ColumnChart, Donut, Sparkline } from '../components/charts';
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui';
import { Icon, type IconName } from '../components/Icon';

const dayLabel = (k: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(k));
const weekLabel = (k: string) => `Week of ${dayLabel(k)}`;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function Kpi({ label, value, change, icon, spark, foot, link }: { label: string; value: number; change?: number | null; icon: IconName; spark?: number[]; foot?: string; link?: string }) {
  const body = (
    <>
      <div className="kpi-top">
        <span className="kpi-icon"><Icon name={icon} size={16} /></span>
        <span className="kpi-label">{label}</span>
      </div>
      <div className="kpi-value-row">
        <span className="kpi-value">{formatNumber(value)}</span>
        {change !== undefined && change !== null && (
          <span className={`kpi-delta ${change > 0 ? 'up' : change < 0 ? 'down' : ''}`}>
            {change > 0 ? '+' : ''}
            {change}%
          </span>
        )}
      </div>
      {spark && <Sparkline data={spark} />}
      {foot && <p className="kpi-foot">{foot}</p>}
    </>
  );
  return link ? (
    <a className="kpi kpi-link" href={link}>{body}</a>
  ) : (
    <div className="kpi">{body}</div>
  );
}

export function Dashboard({ user }: { user: AdminUser }) {
  // Opens with the numbers the loading screen just fetched, if any
  const [data, setData] = useState<StatsOverview | null>(primed.stats);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!data);

  const load = useCallback(() => {
    setLoading(true);
    api
      .stats()
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!primed.stats()) load();
  }, [load]);

  // Fresh numbers whenever you come back to the tab
  useEffect(() => {
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);

  const firstName = (user.name || '').split(' ')[0];

  return (
    <div className="page">
      <PageHeader
        title={`${greeting()}${firstName && firstName !== 'EICAD' ? `, ${firstName}` : ''}`}
        subtitle={
          data ? (
            <>
              How the site is doing over the last 30 days. Updated {timeAgo(data.generatedAt)}.
            </>
          ) : (
            'How the site is doing over the last 30 days.'
          )
        }
        actions={
          <>
            <Button variant="ghost" icon="refresh" onClick={load} loading={loading && Boolean(data)} aria-label="Refresh">
              Refresh
            </Button>
            <a className="btn btn-primary btn-md" href={href('projects/new')}>
              <Icon name="plus" size={17} />
              <span>Add a project</span>
            </a>
          </>
        }
      />

      {error && (
        <div className="notice notice-error">
          <Icon name="alert" size={16} /> {error}
          <Button size="sm" variant="ghost" onClick={load}>Try again</Button>
        </div>
      )}

      {!data && loading ? (
        <div className="grid kpis">
          {[0, 1, 2, 3].map((i) => (
            <div className="kpi" key={i}>
              <Skeleton h={14} w={120} />
              <Skeleton h={32} w={80} />
              <Skeleton h={28} />
            </div>
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid kpis">
            <Kpi
              label="Project page views"
              value={data.views.last30}
              change={delta(data.views.last30, data.views.prev30)}
              icon="eye"
              spark={data.views.byDay.map((d) => d.count)}
              foot="Last 30 days, vs the 30 before"
            />
            <Kpi
              label="New inquiries"
              value={data.inquiries.new}
              icon="inbox"
              foot={data.inquiries.new ? 'Waiting for a first reply' : 'All caught up'}
              link={href('inquiries')}
            />
            <Kpi
              label="Inquiries received"
              value={data.inquiries.last30}
              change={delta(data.inquiries.last30, data.inquiries.prev30)}
              icon="mail"
              spark={data.inquiries.byWeek.map((d) => d.count)}
              foot={`${formatNumber(data.inquiries.total)} in total`}
            />
            <Kpi
              label="Published projects"
              value={data.projects.published}
              icon="projects"
              foot={data.projects.comingSoon ? `${data.projects.comingSoon} marked “coming soon”` : 'All projects are live'}
              link={href('projects')}
            />
          </div>

          <div className="grid two-one">
            <Card title="Project page views" action={<span className="muted small">Last 30 days</span>}>
              {data.views.total === 0 ? (
                <EmptyState icon="chart" title="No visits counted yet" text="Views appear here as people open project pages on the site." />
              ) : (
                <AreaChart data={data.views.byDay} label="Project page views per day" formatKey={(k) => formatDate(k)} formatTick={dayLabel} unit="view" height={240} />
              )}
            </Card>
            <Card title="Projects by status">
              <Donut data={data.projects.byPhase} label="Projects by status" formatKey={phaseLabel} centerLabel="projects" />
            </Card>
          </div>

          <div className="grid halves">
            <Card title="Inquiries per week" action={<span className="muted small">Last 12 weeks</span>}>
              {data.inquiries.total === 0 ? (
                <EmptyState icon="inbox" title="No inquiries yet" text="Messages sent from the contact form on the site land here." />
              ) : (
                <ColumnChart data={data.inquiries.byWeek} label="Inquiries per week" formatKey={weekLabel} formatTick={dayLabel} unit="inquiry" />
              )}
            </Card>

            <Card title="Most viewed projects" action={<span className="muted small">Last 30 days</span>}>
              {data.views.topProjects.length === 0 ? (
                <EmptyState icon="eye" title="Nothing to rank yet" text="The most visited project pages will show here." />
              ) : (
                <ol className="ranked">
                  {data.views.topProjects.map((p, i) => (
                    <li key={p.id}>
                      <a href={href(`projects/${p.id}`)} className="ranked-row">
                        <span className="ranked-no">{i + 1}</span>
                        <img src={mediaUrl(p.coverImage)} alt="" className="thumb" loading="lazy" />
                        <span className="ranked-text">
                          <span className="ranked-title">{p.titre}</span>
                          <span className="muted small">{serviceLabel(p.service)}</span>
                        </span>
                        <span className="ranked-value">{formatNumber(p.views)}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>

          <div className="grid halves">
            <Card
              title="Latest inquiries"
              action={<a className="link small" href={href('inquiries')}>Open inbox</a>}
              padded={false}
            >
              {data.inquiries.recent.length === 0 ? (
                <div className="card-body">
                  <EmptyState icon="mail" title="Inbox is empty" />
                </div>
              ) : (
                <ul className="list">
                  {data.inquiries.recent.map((q) => (
                    <li key={q.id}>
                      <a className="list-row" href={href(`inquiries/${q.id}`)}>
                        <span className="avatar avatar-sm" aria-hidden="true">{q.name.slice(0, 1).toUpperCase()}</span>
                        <span className="list-text">
                          <span className="list-title">{q.name}</span>
                          <span className="muted small">{q.service || 'No service chosen'} · {timeAgo(q.createdAt)}</span>
                        </span>
                        <Badge tone={q.status === 'new' ? 'gold' : q.status === 'replied' ? 'green' : 'muted'} dot={q.status === 'new'}>
                          {STATUS_LABELS[q.status]}
                        </Badge>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <div className="stack">
              <Card title="What people ask about">
                <BarList data={data.inquiries.byService} empty="No inquiries yet" />
              </Card>
              <Card title="Portfolio by service">
                <BarList data={data.projects.byService} formatKey={serviceLabel} />
              </Card>
            </div>
          </div>

          <Card title="Recently edited" padded={false} action={<a className="link small" href={href('projects')}>All projects</a>}>
            <ul className="list list-cols">
              {data.recentProjects.map((p) => (
                <li key={p.id}>
                  <a className="list-row" href={href(`projects/${p.id}`)}>
                    <img src={mediaUrl(p.coverImage)} alt="" className="thumb" loading="lazy" />
                    <span className="list-text">
                      <span className="list-title">{p.titre}</span>
                      <span className="muted small">{phaseLabel(p.phaseDeProjet)} · edited {timeAgo(p.updatedAt)}</span>
                    </span>
                    <Icon name="edit" size={15} className="muted" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}
    </div>
  );
}
