import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, SITE_URL } from '../lib/api';
import type { Inquiry, InquiryCounts, InquiryStatus } from '../lib/types';
import { formatDate, STATUS_LABELS, timeAgo } from '../lib/format';
import { href, navigate } from '../lib/router';
import { useToast } from '../lib/toast';
import { Badge, Button, ConfirmDialog, EmptyState, PageHeader, Segmented, Skeleton, TextArea, TextInput } from '../components/ui';
import { Icon } from '../components/Icon';

type Filter = InquiryStatus | 'all';

const TONES: Record<InquiryStatus, 'gold' | 'blue' | 'green' | 'muted'> = {
  new: 'gold',
  in_progress: 'blue',
  replied: 'green',
  archived: 'muted',
};

function toCsv(rows: Inquiry[]) {
  const cols: Array<keyof Inquiry> = ['createdAt', 'status', 'name', 'email', 'phone', 'service', 'location', 'projectSlug', 'message', 'note'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

export function Inquiries({ selectedId, onChanged }: { selectedId?: string; onChanged: () => void }) {
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>('new');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Inquiry[] | null>(null);
  const [counts, setCounts] = useState<InquiryCounts | null>(null);
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [toDelete, setToDelete] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, c] = await Promise.all([api.inquiries(filter, q), api.inquiryCounts()]);
      setItems(list);
      setCounts(c);
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }, [filter, q, toast]);

  // Debounce search typing
  useEffect(() => {
    const t = window.setTimeout(load, q ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [load, q]);

  const selected = useMemo(() => items?.find((i) => i.id === selectedId) ?? null, [items, selectedId]);

  // Opened from a link (e.g. the dashboard) but filtered out: show every message
  useEffect(() => {
    if (selectedId && items && !selected && filter !== 'all' && !q) setFilter('all');
  }, [selectedId, items, selected, filter, q]);

  useEffect(() => setNote(selected?.note ?? ''), [selected?.id, selected?.note]);

  const patch = async (inquiry: Inquiry, body: { status?: InquiryStatus; note?: string }, message?: string) => {
    try {
      const updated = await api.updateInquiry(inquiry.id, body);
      setItems((list) => list?.map((i) => (i.id === updated.id ? updated : i)) ?? null);
      api.inquiryCounts().then(setCounts).catch(() => {});
      onChanged();
      if (message) toast(message);
      return updated;
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  // Opening a new message moves it to "In progress", like marking it read
  useEffect(() => {
    if (selected?.status === 'new') patch(selected, { status: 'in_progress' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);

  const saveNote = async () => {
    if (!selected || note === selected.note) return;
    setSavingNote(true);
    await patch(selected, { note }, 'Note saved');
    setSavingNote(false);
  };

  const exportCsv = () => {
    if (!items?.length) return;
    const blob = new Blob([`﻿${toCsv(items)}`], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `eicad-inquiries-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.deleteInquiry(toDelete.id);
      setItems((list) => list?.filter((i) => i.id !== toDelete.id) ?? null);
      api.inquiryCounts().then(setCounts).catch(() => {});
      onChanged();
      toast('Inquiry deleted');
      setToDelete(null);
      navigate('inquiries');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const replyHref = (i: Inquiry) =>
    `mailto:${i.email}?subject=${encodeURIComponent('Your project with EICAD Group')}&body=${encodeURIComponent(
      `Hello ${i.name.split(' ')[0]},\n\nThank you for your message.\n\n\n\n--\nEICAD Group\n\n> ${i.message.split('\n').join('\n> ')}`,
    )}`;
  const digits = (p: string | null) => (p ?? '').replace(/\D/g, '');

  return (
    <div className="page">
      <PageHeader
        title="Inquiries"
        subtitle="Messages sent from the contact form on the site."
        actions={
          <Button variant="ghost" icon="upload" onClick={exportCsv} disabled={!items?.length}>
            Export CSV
          </Button>
        }
      />

      <div className="toolbar">
        <Segmented<Filter>
          label="Filter by status"
          value={filter}
          onChange={(v) => {
            setFilter(v);
            navigate('inquiries');
          }}
          options={[
            { value: 'new', label: 'New', count: counts?.new },
            { value: 'in_progress', label: 'In progress', count: counts?.in_progress },
            { value: 'replied', label: 'Replied', count: counts?.replied },
            { value: 'archived', label: 'Archived', count: counts?.archived },
            { value: 'all', label: 'All', count: counts?.all },
          ]}
        />
        <div className="search">
          <Icon name="search" size={16} />
          <TextInput type="search" placeholder="Search name, email, message" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search inquiries" />
        </div>
      </div>

      <div className={`inbox ${selected ? 'has-selection' : ''}`}>
        <div className="inbox-list">
          {!items ? (
            <div className="card-body">
              {[0, 1, 2].map((i) => <div key={i} className="skeleton-row"><Skeleton h={14} w="60%" /><Skeleton h={12} w="90%" /></div>)}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon="inbox"
              title={q ? 'No message matches your search' : filter === 'new' ? 'No new messages' : 'Nothing here'}
              text={filter === 'new' && !q ? 'New messages from the site will appear here.' : undefined}
            />
          ) : (
            <ul>
              {items.map((i) => (
                <li key={i.id}>
                  <a href={href(`inquiries/${i.id}`)} className={`inbox-item ${i.id === selectedId ? 'is-active' : ''} ${i.status === 'new' ? 'is-unread' : ''}`}>
                    <span className="inbox-item-top">
                      <span className="inbox-name">{i.name}</span>
                      <span className="muted small">{timeAgo(i.createdAt)}</span>
                    </span>
                    <span className="inbox-meta">
                      {i.service || 'No service chosen'}
                      {i.location ? ` · ${i.location}` : ''}
                    </span>
                    <span className="inbox-snippet">{i.message}</span>
                    {filter === 'all' && <Badge tone={TONES[i.status]}>{STATUS_LABELS[i.status]}</Badge>}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="inbox-detail">
          {!selected ? (
            <EmptyState icon="mail" title="Select a message" text="Pick a message on the left to read it and reply." />
          ) : (
            <article className="message">
              <a className="page-back inbox-back" href={href('inquiries')}>
                <Icon name="back" size={15} /> All messages
              </a>
              <header className="message-head">
                <span className="avatar avatar-lg" aria-hidden="true">{selected.name.slice(0, 1).toUpperCase()}</span>
                <div>
                  <h2>{selected.name}</h2>
                  <p className="muted small">Received {formatDate(selected.createdAt, true)}</p>
                </div>
                <Badge tone={TONES[selected.status]} dot>{STATUS_LABELS[selected.status]}</Badge>
              </header>

              <dl className="message-facts">
                <div><dt>Email</dt><dd><a className="link" href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
                {selected.phone && <div><dt>Phone</dt><dd><a className="link" href={`tel:+${digits(selected.phone)}`}>{selected.phone}</a></dd></div>}
                {selected.service && <div><dt>Service</dt><dd>{selected.service}</dd></div>}
                {selected.location && <div><dt>Location</dt><dd>{selected.location}</dd></div>}
                {selected.projectSlug && (
                  <div>
                    <dt>Came from</dt>
                    <dd><a className="link" href={`${SITE_URL}/projects/${selected.projectSlug}`} target="_blank" rel="noopener noreferrer">{selected.projectSlug.replace(/-/g, ' ')}</a></dd>
                  </div>
                )}
              </dl>

              <div className="message-body">{selected.message}</div>

              <div className="message-actions">
                <a className="btn btn-primary btn-md" href={replyHref(selected)} onClick={() => patch(selected, { status: 'replied' })}>
                  <Icon name="mail" size={16} /><span>Reply by email</span>
                </a>
                {selected.phone && digits(selected.phone).length >= 8 && (
                  <a className="btn btn-secondary btn-md" href={`https://wa.me/${digits(selected.phone)}`} target="_blank" rel="noopener noreferrer">
                    <Icon name="whatsapp" size={16} /><span>WhatsApp</span>
                  </a>
                )}
                <div className="spacer" />
                {selected.status !== 'replied' && (
                  <Button variant="ghost" size="sm" icon="check" onClick={() => patch(selected, { status: 'replied' }, 'Marked as replied')}>Mark replied</Button>
                )}
                {selected.status !== 'archived' ? (
                  <Button variant="ghost" size="sm" onClick={() => patch(selected, { status: 'archived' }, 'Archived')}>Archive</Button>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => patch(selected, { status: 'in_progress' }, 'Moved back to the inbox')}>Restore</Button>
                )}
                <Button variant="ghost" size="sm" icon="trash" onClick={() => setToDelete(selected)} aria-label="Delete" />
              </div>

              <div className="message-note">
                <label className="field-label" htmlFor="note">Internal note</label>
                <TextArea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} placeholder="Only visible to the team. Saved when you click outside." />
                {savingNote && <span className="muted small">Saving…</span>}
              </div>
            </article>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this message?"
        text={<>The message from <strong>{toDelete?.name}</strong> will be deleted for good. Archive it instead to keep a record.</>}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
