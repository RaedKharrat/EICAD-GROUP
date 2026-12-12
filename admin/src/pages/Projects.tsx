import { useEffect, useMemo, useState } from 'react';
import { api, mediaUrl, SITE_URL } from '../lib/api';
import type { ProjectItem, ProjectPhaseStatus, ProjectServiceType } from '../lib/types';
import { PHASE_LABELS, SERVICE_LABELS, timeAgo } from '../lib/format';
import { href } from '../lib/router';
import { useToast } from '../lib/toast';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, PageHeader, Select, Skeleton, TextInput } from '../components/ui';
import { Icon } from '../components/Icon';

const phaseTone = (p: ProjectPhaseStatus) => (p === 'terminer' ? 'green' : p === 'encours' ? 'gold' : 'blue');

export function Projects() {
  const toast = useToast();
  const [projects, setProjects] = useState<ProjectItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [service, setService] = useState<'' | ProjectServiceType>('');
  const [phase, setPhase] = useState<'' | ProjectPhaseStatus>('');
  const [toDelete, setToDelete] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () =>
    api
      .projects()
      .then((p) => {
        setProjects(p);
        setError(null);
      })
      .catch((e: Error) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!projects) return [];
    const needle = q.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (!service || p.service === service) &&
        (!phase || p.phaseDeProjet === phase) &&
        (!needle || `${p.titre} ${p.location ?? ''} ${p.category}`.toLowerCase().includes(needle)),
    );
  }, [projects, q, service, phase]);

  const filtering = Boolean(q || service || phase);

  // Move one place up or down, save the whole order, roll back on failure
  const move = async (index: number, dir: -1 | 1) => {
    if (!projects) return;
    const next = [...projects];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    const before = projects;
    setProjects(next);
    try {
      await api.reorderProjects(next.map((p) => p.id));
    } catch (e) {
      setProjects(before);
      toast((e as Error).message, 'error');
    }
  };

  const toggleVisibility = async (p: ProjectItem) => {
    setBusyId(p.id);
    try {
      const updated = await api.updateProject(p.id, { comingSoon: !p.comingSoon });
      setProjects((list) => list?.map((x) => (x.id === p.id ? { ...x, comingSoon: updated.comingSoon } : x)) ?? null);
      toast(updated.comingSoon ? `“${p.titre}” is now shown as coming soon` : `“${p.titre}” is live on the site`);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.deleteProject(toDelete.id);
      setProjects((list) => list?.filter((x) => x.id !== toDelete.id) ?? null);
      toast(`“${toDelete.titre}” was deleted`);
      setToDelete(null);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const live = projects?.filter((p) => !p.comingSoon).length ?? 0;

  return (
    <div className="page">
      <PageHeader
        title="Projects"
        subtitle={projects ? `${projects.length} projects, ${live} live on the site. The order here is the order visitors see.` : 'Your portfolio, as it appears on the site.'}
        actions={
          <a className="btn btn-primary btn-md" href={href('projects/new')}>
            <Icon name="plus" size={17} />
            <span>Add a project</span>
          </a>
        }
      />

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={16} />
          <TextInput type="search" placeholder="Search by name, place or type" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
        </div>
        <Select value={service} onChange={(e) => setService(e.target.value as ProjectServiceType | '')} aria-label="Filter by service">
          <option value="">All services</option>
          {Object.entries(SERVICE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        <Select value={phase} onChange={(e) => setPhase(e.target.value as ProjectPhaseStatus | '')} aria-label="Filter by status">
          <option value="">Any status</option>
          {Object.entries(PHASE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        {filtering && (
          <Button variant="ghost" size="sm" onClick={() => { setQ(''); setService(''); setPhase(''); }}>
            Clear filters
          </Button>
        )}
      </div>

      {error && <div className="notice notice-error"><Icon name="alert" size={16} /> {error}</div>}

      <div className="table-card">
        {!projects ? (
          <div className="card-body">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton-row"><Skeleton h={48} w={64} /><Skeleton h={14} w="40%" /></div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="projects"
            title={filtering ? 'No project matches these filters' : 'No projects yet'}
            text={filtering ? 'Try another search or clear the filters.' : 'Add your first project and it will appear on the site.'}
            action={!filtering ? <a className="btn btn-primary btn-md" href={href('projects/new')}>Add a project</a> : undefined}
          />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="col-order" title="Display order">#</th>
                <th>Project</th>
                <th className="hide-sm">Service</th>
                <th>Status</th>
                <th className="hide-md">Visible</th>
                <th className="hide-md">Edited</th>
                <th className="col-actions"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const index = projects.indexOf(p);
                return (
                  <tr key={p.id}>
                    <td className="col-order">
                      {filtering ? (
                        <span className="muted">{index + 1}</span>
                      ) : (
                        <span className="order">
                          <button className="order-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${p.titre} up`}>
                            <Icon name="up" size={13} />
                          </button>
                          <span className="order-no">{index + 1}</span>
                          <button className="order-btn" onClick={() => move(index, 1)} disabled={index === projects.length - 1} aria-label={`Move ${p.titre} down`}>
                            <Icon name="down" size={13} />
                          </button>
                        </span>
                      )}
                    </td>
                    <td>
                      <a className="project-cell" href={href(`projects/${p.id}`)}>
                        <img src={mediaUrl(p.coverImage)} alt="" className="thumb thumb-lg" loading="lazy" />
                        <span>
                          <span className="list-title">{p.titre}</span>
                          <span className="muted small">{[p.category, p.location, p.dateDeConstruction].filter(Boolean).join(' · ')}</span>
                        </span>
                      </a>
                    </td>
                    <td className="hide-sm">{SERVICE_LABELS[p.service]}</td>
                    <td>
                      <Badge tone={phaseTone(p.phaseDeProjet)} dot>{PHASE_LABELS[p.phaseDeProjet]}</Badge>
                    </td>
                    <td className="hide-md">
                      <label className="mini-switch" title={p.comingSoon ? 'Shown as “coming soon”' : 'Live on the site'}>
                        <input
                          type="checkbox"
                          role="switch"
                          checked={!p.comingSoon}
                          disabled={busyId === p.id}
                          onChange={() => toggleVisibility(p)}
                          aria-label={`${p.titre} visible on the site`}
                        />
                        <span className="toggle" aria-hidden="true" />
                        <span className="small">{p.comingSoon ? 'Coming soon' : 'Live'}</span>
                      </label>
                    </td>
                    <td className="hide-md muted small">{timeAgo(p.updatedAt)}</td>
                    <td className="col-actions">
                      <div className="row-actions">
                        {!p.comingSoon && (
                          <a className="icon-btn" href={`${SITE_URL}/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View on the site" title="View on the site">
                            <Icon name="external" size={16} />
                          </a>
                        )}
                        <a className="icon-btn" href={href(`projects/${p.id}`)} aria-label={`Edit ${p.titre}`} title="Edit">
                          <Icon name="edit" size={16} />
                        </a>
                        <IconButton icon="trash" label={`Delete ${p.titre}`} onClick={() => setToDelete(p)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {filtering && projects && projects.length > 0 && (
        <p className="muted small table-note">Clear the filters to change the display order.</p>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this project?"
        text={
          <>
            <strong>{toDelete?.titre}</strong> will be removed from the site and the back office, with its view history.
            Uploaded photos stay in storage. This can't be undone.
          </>
        }
        confirmLabel="Delete project"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
