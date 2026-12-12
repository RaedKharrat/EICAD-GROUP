import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { api, isVideo, mediaUrl, SITE_URL } from '../lib/api';
import type { EvolutionPhaseSection, ProjectItem, ProjectPhaseStatus, ProjectServiceType } from '../lib/types';
import { PHASE_LABELS, SERVICE_LABELS, timeAgo } from '../lib/format';
import { href, navigate } from '../lib/router';
import { useToast } from '../lib/toast';
import { Button, Card, ConfirmDialog, Field, IconButton, PageHeader, Select, Skeleton, TextArea, TextInput, Toggle } from '../components/ui';
import { Icon } from '../components/Icon';

interface FormState {
  titre: string;
  slug: string;
  summary: string;
  description: string;
  highlights: string;
  service: ProjectServiceType;
  phaseDeProjet: ProjectPhaseStatus;
  category: string;
  location: string;
  dateDeConstruction: string;
  metrage: string;
  span: 'normal' | 'wide';
  coverImage: string;
  supplImages: string[];
  videos: string[];
  evolution: Required<EvolutionPhaseSection>;
  comingSoon: boolean;
}

const EMPTY: FormState = {
  titre: '',
  slug: '',
  summary: '',
  description: '',
  highlights: '',
  service: 'architecture',
  phaseDeProjet: 'terminer',
  category: 'Residential',
  location: '',
  dateDeConstruction: String(new Date().getFullYear()),
  metrage: '',
  span: 'normal',
  coverImage: '',
  supplImages: [],
  videos: [],
  evolution: { enabled: false, includeInProgress: false, beforeImages: [], inProgressImages: [], afterImages: [], description: '' },
  comingSoon: false,
};

function fromProject(p: ProjectItem): FormState {
  const ev = p.evolutionSection;
  return {
    titre: p.titre ?? '',
    slug: p.slug ?? '',
    summary: p.summary ?? '',
    description: p.description ?? '',
    highlights: (p.highlights ?? []).join('\n'),
    service: p.service,
    phaseDeProjet: p.phaseDeProjet,
    category: p.category ?? '',
    location: p.location ?? '',
    dateDeConstruction: p.dateDeConstruction ?? '',
    metrage: p.metrage ?? '',
    span: p.span ?? 'normal',
    coverImage: p.coverImage ?? '',
    supplImages: [...(p.supplImages ?? [])],
    videos: [...(p.videos ?? [])],
    evolution: {
      enabled: Boolean(ev?.enabled),
      includeInProgress: Boolean(ev?.includeInProgress) || (ev?.inProgressImages?.length ?? 0) > 0,
      beforeImages: [...(ev?.beforeImages ?? [])],
      inProgressImages: [...(ev?.inProgressImages ?? [])],
      afterImages: [...(ev?.afterImages ?? [])],
      description: ev?.description ?? '',
    },
    comingSoon: Boolean(p.comingSoon),
  };
}

function toPayload(f: FormState): Partial<ProjectItem> {
  return {
    titre: f.titre.trim(),
    slug: f.slug.trim() || undefined,
    summary: f.summary.trim() || f.description.trim().slice(0, 160),
    description: f.description.trim(),
    highlights: f.highlights.split('\n').map((l) => l.trim()).filter(Boolean),
    service: f.service,
    phaseDeProjet: f.phaseDeProjet,
    category: f.category.trim(),
    location: f.location.trim() || null,
    dateDeConstruction: f.dateDeConstruction.trim() || null,
    metrage: f.metrage.trim() || null,
    span: f.span,
    coverImage: f.coverImage.trim(),
    supplImages: f.supplImages,
    videos: f.videos,
    evolutionSection: f.evolution.enabled
      ? {
          ...f.evolution,
          inProgressImages: f.evolution.includeInProgress ? f.evolution.inProgressImages : [],
        }
      : null,
    comingSoon: f.comingSoon,
  };
}

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* ── Media manager: drop, pick or paste a link; reorder; remove ── */

function MediaManager({
  items,
  onChange,
  accept = 'image/*',
  label,
  hint,
  single,
  onMakeCover,
}: {
  items: string[];
  onChange: (next: string[]) => void;
  accept?: string;
  label: string;
  hint?: string;
  single?: boolean;
  onMakeCover?: (url: string) => void;
}) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [link, setLink] = useState('');

  const upload = async (files: File[]) => {
    if (!files.length) return;
    const list = single ? files.slice(0, 1) : files;
    setUploading(list.length);
    try {
      const res = await api.upload(list);
      const urls = res.map((r) => r.url);
      onChange(single ? urls.slice(0, 1) : [...items, ...urls]);
      toast(list.length === 1 ? 'File uploaded' : `${list.length} files uploaded`);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setUploading(0);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    upload(Array.from(e.dataTransfer.files));
  };

  const addLink = () => {
    const url = link.trim();
    if (!/^(https?:\/\/|\/)/.test(url)) {
      toast('Paste a full link starting with https://', 'error');
      return;
    }
    onChange(single ? [url] : [...items, url]);
    setLink('');
  };

  const move = (i: number, dir: -1 | 1) => {
    const next = [...items];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="media">
      <div className="media-head">
        <span className="field-label">{label}</span>
        {!single && items.length > 0 && <span className="muted small">{items.length} files</span>}
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={!single}
        hidden
        onChange={(e) => {
          upload(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />

      {items.length > 0 && (
        <ul className={`media-grid ${single ? 'is-single' : ''}`}>
          {items.map((url, i) => (
            <li key={`${url}-${i}`} className="media-item">
              {isVideo(url) ? (
                <video src={mediaUrl(url)} muted preload="metadata" />
              ) : (
                <img src={mediaUrl(url)} alt="" loading="lazy" />
              )}
              {!single && <span className="media-index">{i + 1}</span>}
              <div className="media-actions">
                {!single && (
                  <>
                    <IconButton icon="back" label="Move earlier" onClick={() => move(i, -1)} disabled={i === 0} type="button" />
                    <IconButton icon="external" label="Open" onClick={() => window.open(mediaUrl(url), '_blank', 'noopener')} type="button" />
                  </>
                )}
                {onMakeCover && !isVideo(url) && <IconButton icon="star" label="Use as cover" onClick={() => onMakeCover(url)} type="button" />}
                <IconButton icon="trash" label="Remove" onClick={() => onChange(items.filter((_, k) => k !== i))} type="button" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {(!single || items.length === 0) && (
        <div
          className={`dropzone ${over ? 'is-over' : ''} ${uploading ? 'is-busy' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
          onClick={() => input.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
        >
          {uploading ? (
            <>
              <span className="spinner" />
              <span>Uploading {uploading} file{uploading > 1 ? 's' : ''}…</span>
            </>
          ) : (
            <>
              <Icon name="upload" size={20} />
              <span>
                <strong>Drop files here</strong> or click to choose
              </span>
              {hint && <span className="muted small">{hint}</span>}
            </>
          )}
        </div>
      )}

      {single && items.length > 0 && (
        <Button type="button" size="sm" variant="ghost" icon="refresh" onClick={() => input.current?.click()} loading={Boolean(uploading)}>
          Replace image
        </Button>
      )}

      <div className="media-link">
        <TextInput
          placeholder={single ? 'Or paste an image link' : 'Or paste a link (image, YouTube, Vimeo)'}
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())}
          aria-label={`${label}: add by link`}
        />
        <Button type="button" size="sm" onClick={addLink} disabled={!link.trim()}>Add</Button>
      </div>
    </div>
  );
}

/* ── Editor ── */

export function ProjectEditor({ id }: { id: string }) {
  const isNew = id === 'new';
  const toast = useToast();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [initial, setInitial] = useState<string>(JSON.stringify(EMPTY));
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isNew) {
      setForm(EMPTY);
      setInitial(JSON.stringify(EMPTY));
      setProject(null);
      setSlugTouched(false);
      return;
    }
    setLoading(true);
    api
      .project(id)
      .then((p) => {
        const f = fromProject(p);
        setProject(p);
        setForm(f);
        setInitial(JSON.stringify(f));
      })
      .catch((e: Error) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isNew, toast]);

  const dirty = useMemo(() => JSON.stringify(form) !== initial, [form, initial]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const setEvo = <K extends keyof FormState['evolution']>(key: K, value: FormState['evolution'][K]) =>
    setForm((f) => ({ ...f, evolution: { ...f.evolution, [key]: value } }));

  const validate = () => {
    const e: typeof errors = {};
    if (!form.titre.trim()) e.titre = 'Give the project a name';
    if (form.description.trim().length < 20) e.description = 'Write at least a couple of sentences';
    if (!form.category.trim()) e.category = 'Add a type, for example Residential or Clinic';
    if (!form.coverImage) e.coverImage = 'Add a cover photo: it is the first thing visitors see';
    setErrors(e);
    if (Object.keys(e).length) {
      document.querySelector(`[data-field="${Object.keys(e)[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  };

  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = toPayload(form);
      const saved = isNew ? await api.createProject(payload) : await api.updateProject(id, payload);
      const f = fromProject(saved);
      setProject(saved);
      setForm(f);
      setInitial(JSON.stringify(f));
      toast(isNew ? `“${saved.titre}” was created` : 'Changes saved');
      if (isNew) navigate(`projects/${saved.id}`);
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Ctrl/Cmd + S saves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const leave = (e: React.MouseEvent) => {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) e.preventDefault();
  };

  const remove = async () => {
    if (!project) return;
    setDeleting(true);
    try {
      await api.deleteProject(project.id);
      toast(`“${project.titre}” was deleted`);
      setInitial(JSON.stringify(form));
      navigate('projects');
    } catch (err) {
      toast((err as Error).message, 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <Skeleton h={28} w={240} />
        <div className="editor">
          <div className="stack"><Skeleton h={320} /><Skeleton h={220} /></div>
          <Skeleton h={300} />
        </div>
      </div>
    );
  }

  const slugPreview = form.slug || slugify(form.titre) || 'project-name';

  return (
    <form className="page" onSubmit={save} noValidate>
      <PageHeader
        back={{ href: href('projects'), label: 'Projects' }}
        title={isNew ? 'New project' : form.titre || 'Untitled project'}
        subtitle={
          isNew
            ? 'Fill in the essentials, add a cover photo, then publish.'
            : `Last edited ${timeAgo(project?.updatedAt)}`
        }
        actions={
          <>
            {dirty && <span className="dirty-dot">Unsaved changes</span>}
            <a className="btn btn-ghost btn-md" href={href('projects')} onClick={leave}>Cancel</a>
            <Button type="submit" variant="primary" icon="check" loading={saving} disabled={!dirty && !isNew}>
              {isNew ? 'Create project' : 'Save changes'}
            </Button>
          </>
        }
      />

      <div className="editor">
        <div className="stack">
          <Card title="Essentials">
            <div className="form-grid">
              <div data-field="titre" className="span-2">
                <Field label="Project name" htmlFor="titre" error={errors.titre}>
                  <TextInput
                    id="titre"
                    value={form.titre}
                    onChange={(e) => {
                      set('titre', e.target.value);
                      if (!slugTouched) set('slug', slugify(e.target.value));
                    }}
                    placeholder="Villa La Marsa"
                  />
                </Field>
              </div>
              <div className="span-2">
                <Field label="Page address" htmlFor="slug" hint={<>Shown as <code>{SITE_URL.replace(/^https?:\/\//, '')}/projects/{slugPreview}</code></>}>
                  <TextInput
                    id="slug"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      set('slug', slugify(e.target.value));
                    }}
                    placeholder={slugify(form.titre) || 'villa-la-marsa'}
                  />
                </Field>
              </div>
              <Field label="Service" htmlFor="service">
                <Select id="service" value={form.service} onChange={(e) => set('service', e.target.value as ProjectServiceType)}>
                  {Object.entries(SERVICE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              </Field>
              <div data-field="category">
                <Field label="Type of building" htmlFor="category" error={errors.category}>
                  <TextInput id="category" value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="Residential, Clinic, Hotel…" list="category-list" />
                  <datalist id="category-list">
                    {['Residential', 'Medical Office', 'Clinic', 'Hotel', 'Commercial', 'Retail', 'Office', 'Hospitality'].map((c) => <option key={c} value={c} />)}
                  </datalist>
                </Field>
              </div>
              <Field label="Location" htmlFor="location" optional>
                <TextInput id="location" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="La Marsa, Tunisia" />
              </Field>
              <Field label="Year" htmlFor="year" optional>
                <TextInput id="year" inputMode="numeric" value={form.dateDeConstruction} onChange={(e) => set('dateDeConstruction', e.target.value)} placeholder="2025" />
              </Field>
              <Field label="Surface" htmlFor="metrage" optional>
                <TextInput id="metrage" value={form.metrage} onChange={(e) => set('metrage', e.target.value)} placeholder="210 m²" />
              </Field>
              <Field label="Card size in the gallery" htmlFor="span">
                <Select id="span" value={form.span} onChange={(e) => set('span', e.target.value as 'normal' | 'wide')}>
                  <option value="normal">Standard</option>
                  <option value="wide">Wide (stands out)</option>
                </Select>
              </Field>
            </div>
          </Card>

          <Card title="Story">
            <div className="form-stack">
              <Field label="One-line summary" htmlFor="summary" optional hint={`${form.summary.length}/160. Shown under the title. Left empty, the start of the description is used.`}>
                <TextInput id="summary" maxLength={160} value={form.summary} onChange={(e) => set('summary', e.target.value)} placeholder="A contemporary villa built around a central patio." />
              </Field>
              <div data-field="description">
                <Field label="Description" htmlFor="description" error={errors.description}>
                  <TextArea id="description" rows={7} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What was the brief, what did you design, and how did it turn out?" />
                </Field>
              </div>
              <Field label="What we did" htmlFor="highlights" optional hint="One point per line. Shown as a numbered list.">
                <TextArea id="highlights" rows={4} value={form.highlights} onChange={(e) => set('highlights', e.target.value)} placeholder={'Full structural redesign\nCustom joinery in oak\nSite supervision to handover'} />
              </Field>
            </div>
          </Card>

          <Card title="Photos and videos">
            <div className="form-stack">
              <div data-field="coverImage" className={errors.coverImage ? 'has-error' : ''}>
                <MediaManager
                  single
                  label="Cover photo"
                  hint="Landscape works best, at least 1600px wide"
                  items={form.coverImage ? [form.coverImage] : []}
                  onChange={(next) => set('coverImage', next[0] ?? '')}
                />
                {errors.coverImage && <p className="field-error">{errors.coverImage}</p>}
              </div>
              <MediaManager
                label="Gallery"
                hint="JPG, PNG, WEBP or AVIF. Select several at once."
                items={form.supplImages}
                onChange={(next) => set('supplImages', next)}
                onMakeCover={(url) => {
                  set('coverImage', url);
                  toast('Cover photo updated');
                }}
              />
              <MediaManager
                label="Videos"
                accept="video/*"
                hint="MP4 or WEBM, or paste a YouTube or Vimeo link"
                items={form.videos}
                onChange={(next) => set('videos', next)}
              />
            </div>
          </Card>

          <Card title="Before and after">
            <div className="form-stack">
              <Toggle
                checked={form.evolution.enabled}
                onChange={(v) => setEvo('enabled', v)}
                label="Show a before / after section"
                description="Visitors get a drag-to-compare slider between the first “before” and “after” photos."
              />
              {form.evolution.enabled && (
                <>
                  <Field label="Short explanation" htmlFor="evo-desc" optional>
                    <TextArea id="evo-desc" rows={3} value={form.evolution.description} onChange={(e) => setEvo('description', e.target.value)} placeholder="What changed, and why." />
                  </Field>
                  <div className="evo-grid">
                    <MediaManager label="Before" items={form.evolution.beforeImages} onChange={(n) => setEvo('beforeImages', n)} />
                    <MediaManager label="After" items={form.evolution.afterImages} onChange={(n) => setEvo('afterImages', n)} />
                  </div>
                  <Toggle checked={form.evolution.includeInProgress} onChange={(v) => setEvo('includeInProgress', v)} label="Add photos taken during the works" />
                  {form.evolution.includeInProgress && (
                    <MediaManager label="During works" items={form.evolution.inProgressImages} onChange={(n) => setEvo('inProgressImages', n)} />
                  )}
                </>
              )}
            </div>
          </Card>
        </div>

        <aside className="editor-side">
          <Card title="Publishing">
            <div className="form-stack">
              <Field label="Project status" htmlFor="phase">
                <Select id="phase" value={form.phaseDeProjet} onChange={(e) => set('phaseDeProjet', e.target.value as ProjectPhaseStatus)}>
                  {Object.entries(PHASE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              </Field>
              <Toggle
                checked={!form.comingSoon}
                onChange={(v) => set('comingSoon', !v)}
                label="Live on the site"
                description={form.comingSoon ? 'Shown as “coming soon”, without a page.' : 'Visitors can open the project page.'}
              />
              <Button type="submit" variant="primary" icon="check" loading={saving} disabled={!dirty && !isNew} className="btn-block">
                {isNew ? 'Create project' : 'Save changes'}
              </Button>
              <p className="muted small center">Tip: press Ctrl + S to save.</p>
            </div>
          </Card>

          {(form.coverImage || form.titre) && (
            <Card title="Preview">
              <div className="preview-card">
                <div className="preview-media">
                  {form.coverImage ? <img src={mediaUrl(form.coverImage)} alt="" /> : <span className="muted small">No cover yet</span>}
                </div>
                <p className="preview-title">{form.titre || 'Project name'}</p>
                <p className="muted small">
                  {[SERVICE_LABELS[form.service], form.location, form.dateDeConstruction].filter(Boolean).join(' · ')}
                </p>
              </div>
              {!isNew && project && !project.comingSoon && (
                <a className="btn btn-ghost btn-sm btn-block" href={`${SITE_URL}/projects/${project.slug}`} target="_blank" rel="noopener noreferrer">
                  <Icon name="external" size={15} />
                  <span>Open on the site</span>
                </a>
              )}
            </Card>
          )}

          {!isNew && (
            <Card title="Danger zone">
              <p className="muted small">Removes the project from the site and the back office.</p>
              <Button type="button" variant="danger" size="sm" icon="trash" onClick={() => setConfirmDelete(true)}>
                Delete project
              </Button>
            </Card>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this project?"
        text={<><strong>{project?.titre}</strong> will be removed from the site. This can't be undone.</>}
        confirmLabel="Delete project"
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}
