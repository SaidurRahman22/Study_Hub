import { Icon } from '@iconify/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import CardBox from 'src/components/shared/CardBox';
import { Button } from 'src/components/ui/button';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { Textarea } from 'src/components/ui/textarea';
import { useContentStore } from './store';
import { listContentVersions, uploadSiteImage, type ContentVersion } from './admin-api';

/* Shared building blocks for the website content editor pages. Every page is
 * composed from these so the forms look and behave the same. They wrap the
 * template's own ui components. */

export function PageHead({
  title,
  subtitle,
  previewUrl,
}: {
  title: string;
  subtitle?: string;
  previewUrl?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {previewUrl && (
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          View on the site
          <Icon icon="solar:arrow-right-up-linear" width={16} />
        </a>
      )}
    </div>
  );
}

export function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <CardBox className="mb-6">
      <div className="p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          {note && <p className="text-sm text-muted-foreground mt-1">{note}</p>}
        </div>
        <div className="flex flex-col gap-5">{children}</div>
      </div>
    </CardBox>
  );
}

export function TextField({
  label,
  path,
  placeholder,
  hint,
}: {
  label: string;
  path: string;
  placeholder?: string;
  hint?: string;
}) {
  const { read, update, loading } = useContentStore();
  const value = (read(path) as string) ?? '';
  return (
    <div>
      <Label htmlFor={path}>{label}</Label>
      <Input
        id={path}
        disabled={loading}
        type="text"
        className="mt-2"
        value={value}
        placeholder={placeholder}
        onChange={(e) => update(path, e.target.value)}
      />
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}

export function TextAreaField({
  label,
  path,
  rows = 3,
  hint,
}: {
  label: string;
  path: string;
  rows?: number;
  hint?: string;
}) {
  const { read, update, loading } = useContentStore();
  const value = (read(path) as string) ?? '';
  return (
    <div>
      <Label htmlFor={path}>{label}</Label>
      <Textarea
        id={path}
        disabled={loading}
        rows={rows}
        className="mt-2"
        value={value}
        onChange={(e) => update(path, e.target.value)}
      />
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}

/** Textarea bound to an array of strings: one line per item. */
export function TextAreaListField({
  label,
  path,
  rows,
  hint,
}: {
  label: string;
  path: string;
  rows?: number;
  hint?: string;
}) {
  const { read, update } = useContentStore();
  const list = (read(path) as string[]) ?? [];
  const joined = Array.isArray(list) ? list.join('\n') : String(list ?? '');
  /* The box keeps its own text while it has focus. Cleaning on every
   * keystroke (trim, drop empty lines) made Enter at the end of the last
   * line do nothing, so a new last item could not be typed. Blank lines
   * are dropped on blur instead. */
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div>
      <Label htmlFor={path}>{label}</Label>
      <Textarea
        id={path}
        rows={rows ?? Math.max(3, list.length + 1)}
        className="mt-2"
        value={draft ?? joined}
        onFocus={() => setDraft(joined)}
        onChange={(e) => {
          setDraft(e.target.value);
          update(
            path,
            e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
          );
        }}
        onBlur={() => setDraft(null)}
      />
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}

/** A bordered sub-card for one item in a repeating list. */
export function ItemCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-ld p-4 flex flex-col gap-4">{children}</div>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

/** Amber notice naming content on the site that is not yet editable here. */
export function GapNotice({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4">
      <Icon
        icon="solar:info-circle-linear"
        width={20}
        className="shrink-0 text-warning mt-0.5"
      />
      <div className="text-sm text-foreground/90">{children}</div>
    </div>
  );
}

/** Sticky save bar. Shown while there are unsaved edits, while saving, and
 *  for a few seconds after, so the editor always sees what a save did. */
export function SaveBar() {
  const { dirty, save, reset, saveState, loadError } = useContentStore();
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    if (saveState.kind !== 'saved') return;
    setShowSaved(true);
    const t = window.setTimeout(() => setShowSaved(false), 6000);
    return () => window.clearTimeout(t);
  }, [saveState]);

  const saving = saveState.kind === 'saving';
  const error = saveState.kind === 'error' ? saveState.message : null;

  /* The saved text did not load. Offering Save here would publish the
   * built-in text over every saved edit, so the only action is a reload. */
  if (loadError) {
    return (
      <div
        className="sticky bottom-0 z-20 mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/40 bg-card px-5 py-3 shadow-md"
        role="alert"
      >
        <span className="flex items-center gap-2 text-sm text-error">
          <Icon icon="solar:danger-circle-linear" width={18} aria-hidden="true" />
          Could not load the website text ({loadError}). Saving is switched off so nothing live is overwritten.
        </span>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    );
  }

  if (!dirty && !saving && !error && !showSaved) return null;

  return (
    <div
      className="sticky bottom-0 z-20 mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ld bg-card px-5 py-3 shadow-md"
      role="status"
      aria-live="polite"
    >
      <span className="flex items-center gap-2 text-sm">
        {saving ? (
          <>
            <Icon icon="solar:refresh-linear" width={16} className="animate-spin" aria-hidden="true" />
            Saving and publishing...
          </>
        ) : error ? (
          <span className="flex items-center gap-2 text-error">
            <Icon icon="solar:danger-circle-linear" width={18} aria-hidden="true" />
            Not saved: {error}
          </span>
        ) : dirty ? (
          <span className="text-muted-foreground">You have unsaved changes.</span>
        ) : (
          <span className="flex items-center gap-2 text-success">
            <Icon icon="solar:check-circle-linear" width={18} aria-hidden="true" />
            Saved. The live site shows it on the next page load.
          </span>
        )}
      </span>
      {(dirty || error) && (
        <div className="flex gap-2">
          <Button variant="outline" onClick={reset} disabled={saving}>
            Discard
          </Button>
          <Button onClick={() => void save()} disabled={saving}>
            {saving ? 'Saving...' : 'Save and publish'}
          </Button>
        </div>
      )}
    </div>
  );
}

/** Says, once, that nothing has been saved yet: the site still runs on the
 *  text built into it, and the first save publishes everything. */
export function PublishNotice() {
  const { neverSaved, loading } = useContentStore();
  if (loading || !neverSaved) return null;
  return (
    <div className="mb-6 flex gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
      <Icon icon="solar:info-circle-linear" width={20} className="shrink-0 text-primary mt-0.5" />
      <span>
        The live site is still showing the text built into it. Your first save
        publishes the whole website text from here, and from then on every
        change you save goes live on the next page load.
      </span>
    </div>
  );
}

/* ======================================================================= *
 *  Images
 * ======================================================================= */

/** An image on the site: preview, upload a new one, or type a path.
 *  Uploads are resized and cleaned on the server and served from
 *  /api/media/... ; existing site images keep their /images/... path. */
export function ImageField({
  label,
  path,
  hint,
  ratio = '4 / 3',
  fit = 'cover',
}: {
  label: string;
  path: string;
  hint?: string;
  /** the shape the site shows it at, for the preview */
  ratio?: string;
  /** 'contain' for logos and wordmarks, which a cover crop cuts off */
  fit?: 'cover' | 'contain';
}) {
  const { read, update } = useContentStore();
  const value = (read(path) as string) ?? '';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const url = await uploadSiteImage(file);
      update(path, url);
      setUploaded(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div>
      <Label htmlFor={path}>{label}</Label>
      <div className="mt-2 flex flex-wrap items-start gap-4">
        <div
          className="w-32 shrink-0 overflow-hidden rounded-lg border border-ld bg-muted"
          style={{ aspectRatio: ratio }}
        >
          {value ? (
            <img src={value} alt="" className={`h-full w-full ${fit === 'contain' ? 'object-contain p-2' : 'object-cover'}`} />
          ) : (
            <div className="grid h-full place-items-center text-xs text-muted-foreground">
              No image
            </div>
          )}
        </div>
        <div className="flex min-w-[14rem] flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              <Icon icon="solar:upload-linear" width={16} className="mr-1.5" />
              {busy ? 'Uploading...' : value ? 'Replace image' : 'Upload image'}
            </Button>
            {value && (
              <Button type="button" variant="ghost" onClick={() => update(path, '')}>
                Remove
              </Button>
            )}
          </div>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => void pick(e.target.files?.[0])}
          />
          <Input
            id={path}
            type="text"
            value={value}
            placeholder="/images/... or upload"
            onChange={(e) => update(path, e.target.value)}
          />
          {error && <p className="text-xs text-error">{error}</p>}
          {uploaded && !error && (
            <p className="text-xs text-success" role="status">
              Uploaded. Press Save and publish at the bottom to put it live.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {hint ?? 'JPEG, PNG, WebP or AVIF, up to 10 MB. Large photos are resized automatically.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================= *
 *  Lists you can add to, remove from and reorder
 * ======================================================================= */

function move<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** A short random id for a new list item: the site uses ids as React keys
 *  and, for legal sections, as the #anchor in the address bar. */
export function newId(prefix = 'item'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function ItemTools({
  index,
  count,
  onMove,
  onRemove,
  noun,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  noun: string;
}) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Move ${noun} up`}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        <Icon icon="solar:alt-arrow-up-linear" width={18} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Move ${noun} down`}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
      >
        <Icon icon="solar:alt-arrow-down-linear" width={18} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Remove ${noun}`}
        onClick={onRemove}
      >
        <Icon icon="solar:trash-bin-trash-linear" width={18} className="text-error" />
      </Button>
    </div>
  );
}

/** A list of objects (team members, FAQ questions, legal sections...).
 *  `render` draws one item's fields from its base path, e.g.
 *  `about.team.members.2`; fields inside use `${base}.name`. */
export function ObjectListField<T extends Record<string, unknown>>({
  label,
  path,
  noun = 'item',
  note,
  newItem,
  titleOf,
  render,
  min = 0,
}: {
  label: string;
  path: string;
  /** "member", "question": used on the buttons */
  noun?: string;
  note?: string;
  newItem: () => T;
  titleOf: (item: T, index: number) => string;
  render: (base: string, index: number) => ReactNode;
  /** the site needs at least this many */
  min?: number;
}) {
  const { read, update } = useContentStore();
  const list = ((read(path) as T[]) ?? []).filter(Boolean);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <Label>{label}</Label>
        <span className="text-xs text-muted-foreground">
          {list.length} {list.length === 1 ? noun : `${noun}s`}
        </span>
      </div>
      {note && <p className="mb-3 text-xs text-muted-foreground">{note}</p>}
      <div className="flex flex-col gap-3">
        {list.map((item, i) => {
          const isOpen = open === i;
          const key = (item.id as string) ?? `${path}.${i}`;
          return (
            <div key={key} className="rounded-lg border border-ld">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2">
                <button
                  type="button"
                  className="flex min-w-[10rem] flex-1 items-center gap-2 text-left text-sm font-medium"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <Icon
                    icon={isOpen ? 'solar:alt-arrow-down-linear' : 'solar:alt-arrow-right-linear'}
                    width={16}
                    className="shrink-0"
                  />
                  <span className="line-clamp-2">{titleOf(item, i) || `New ${noun}`}</span>
                </button>
                <ItemTools
                  index={i}
                  count={list.length}
                  noun={noun}
                  onMove={(to) => {
                    update(path, move(list, i, to));
                    setOpen(isOpen ? to : open);
                  }}
                  onRemove={() => {
                    if (list.length <= min) {
                      window.alert(`The site needs at least ${min} ${noun}${min === 1 ? '' : 's'} here.`);
                      return;
                    }
                    if (!window.confirm(`Remove "${titleOf(item, i) || noun}"? You can still Discard before saving.`)) return;
                    update(path, list.filter((_, j) => j !== i));
                    setOpen(null);
                  }}
                />
              </div>
              {isOpen && (
                <div className="flex flex-col gap-4 border-t border-ld p-4">{render(`${path}.${i}`, i)}</div>
              )}
            </div>
          );
        })}
      </div>
      <Button
        type="button"
        variant="outline"
        className="mt-3"
        onClick={() => {
          update(path, [...list, newItem()]);
          setOpen(list.length);
        }}
      >
        <Icon icon="solar:add-circle-linear" width={16} className="mr-1.5" />
        Add {noun}
      </Button>
    </div>
  );
}

/** A list of strings where each one is its own box (paragraphs, bullet
 *  points): unlike the one-per-line box, an item may hold a long paragraph. */
export function StringListField({
  label,
  path,
  noun = 'line',
  multiline = false,
  hint,
}: {
  label: string;
  path: string;
  noun?: string;
  multiline?: boolean;
  hint?: string;
}) {
  const { read, update } = useContentStore();
  const list = (read(path) as string[]) ?? [];
  const set = (i: number, v: string) => update(path, list.map((x, j) => (j === i ? v : x)));

  return (
    <div>
      <Label>{label}</Label>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-2 flex flex-col gap-2">
        {list.map((text, i) => (
          <div key={i} className="flex items-start gap-2">
            {multiline ? (
              <Textarea
                aria-label={`${label} ${i + 1}`}
                rows={Math.min(8, Math.max(2, Math.ceil(text.length / 90)))}
                value={text}
                onChange={(e) => set(i, e.target.value)}
              />
            ) : (
              <Input
                aria-label={`${label} ${i + 1}`}
                value={text}
                onChange={(e) => set(i, e.target.value)}
              />
            )}
            <ItemTools
              index={i}
              count={list.length}
              noun={noun}
              onMove={(to) => update(path, move(list, i, to))}
              onRemove={() => update(path, list.filter((_, j) => j !== i))}
            />
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-2"
        onClick={() => update(path, [...list, ''])}
      >
        <Icon icon="solar:add-circle-linear" width={16} className="mr-1.5" />
        Add {noun}
      </Button>
    </div>
  );
}

/* ======================================================================= *
 *  Save history
 * ======================================================================= */

/** Every save, newest first, each one restorable. A restore is itself a new
 *  save, so nothing is ever lost by restoring. */
export function VersionHistory() {
  const { restore, dirty, saveState } = useContentStore();
  const [rows, setRows] = useState<ContentVersion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listContentVersions()
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, [saveState]);

  if (error) return <p className="text-sm text-error">{error}</p>;
  if (!rows) return <p className="text-sm text-muted-foreground">Loading the save history...</p>;
  if (!rows.length)
    return <p className="text-sm text-muted-foreground">Nothing has been saved from the admin yet.</p>;

  return (
    <ul className="divide-y divide-border rounded-lg border border-ld">
      {rows.map((v, i) => (
        <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
          <span>
            <strong className="font-medium">
              {v.saved_at ? new Date(v.saved_at).toLocaleString() : `Version ${v.id}`}
            </strong>
            <span className="text-muted-foreground">
              {v.saved_by ? ` by ${v.saved_by}` : ''}
              {v.note ? ` (${v.note})` : ''}
              {i === 0 ? ' - live now' : ''}
            </span>
          </span>
          {i > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saveState.kind === 'saving'}
              onClick={() => {
                const msg = dirty
                  ? 'Restore this version? Your unsaved changes on this screen will be lost.'
                  : 'Restore this version? It becomes what the live site shows.';
                if (window.confirm(msg)) void restore(v.id);
              }}
            >
              Restore
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
