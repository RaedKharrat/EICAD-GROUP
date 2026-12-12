import type { ProjectItem } from '../lib/types';
import { mediaUrl } from '../lib/api';
import { serviceLabel } from '../lib/format';
import { Icon } from './Icon';
import { IconButton } from './ui';

const MAX = 8;

/** Chooses and orders the projects shown in turn at the top of the homepage. */
export function HeroPicker({ projects, value, onChange }: { projects: ProjectItem[]; value: string[]; onChange: (slugs: string[]) => void }) {
  const chosen = value.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
  const others = projects.filter((p) => !value.includes(p.slug));
  const slugs = chosen.map((p) => p.slug);
  const full = chosen.length >= MAX;

  const move = (i: number, dir: -1 | 1) => {
    const next = [...slugs];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };

  return (
    <div className="hero-picker">
      <div className="media-head">
        <span className="field-label">Shown on the homepage</span>
        <span className="muted small">{chosen.length} of {MAX}</span>
      </div>
      <ol className="hero-list">
        {chosen.map((p, i) => (
          <li key={p.id}>
            <span className="hero-no">{i + 1}</span>
            <img src={mediaUrl(p.coverImage)} alt="" className="thumb thumb-lg" />
            <span className="list-text">
              <span className="list-title">{p.titre}</span>
              <span className="muted small">{i === 0 ? 'Shows first' : [serviceLabel(p.service), p.location].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="hero-actions">
              <IconButton type="button" icon="up" label={`Move ${p.titre} up`} disabled={i === 0} onClick={() => move(i, -1)} />
              <IconButton type="button" icon="down" label={`Move ${p.titre} down`} disabled={i === chosen.length - 1} onClick={() => move(i, 1)} />
              <IconButton
                type="button"
                icon="close"
                label={chosen.length === 1 ? 'Keep at least one project' : `Remove ${p.titre}`}
                disabled={chosen.length === 1}
                onClick={() => onChange(slugs.filter((s) => s !== p.slug))}
              />
            </span>
          </li>
        ))}
      </ol>
      <p className="field-hint">
        {chosen.length > 1 ? 'The photo changes every 10 seconds, in this order.' : 'One project stays in place. Add more to make the photo change every 10 seconds.'}
      </p>

      {others.length > 0 && (
        <>
          <span className="field-label">{full ? `Remove one to add another (${MAX} at most)` : 'Add a project'}</span>
          <div className="hero-add">
            {others.map((p) => (
              <button key={p.id} type="button" disabled={full} onClick={() => onChange([...slugs, p.slug])} aria-label={`Add ${p.titre}`}>
                <img src={mediaUrl(p.coverImage)} alt="" loading="lazy" />
                <span>
                  {p.titre}
                  <Icon name="plus" size={15} />
                </span>
              </button>
            ))}
          </div>
          <p className="field-hint">Photos with the building near the centre work best. “Coming soon” projects can't be shown here.</p>
        </>
      )}
    </div>
  );
}
