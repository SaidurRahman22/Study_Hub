import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { get, set } from 'lodash';
import defaultContent from '../../../../content/site-content.json';
import { mergeContent } from '../../lib/mergeContent';
import {
  fetchContent,
  restoreContentVersion,
  saveContent,
  type ContentVersion,
} from './admin-api';

/* ======================================================================= *
 *  Website content store
 *
 *  Loads the site's text the way the public site does: the copy last saved
 *  to the API (GET /api/content), merged over the copy built into the
 *  bundle, so a section added in code appears here before anyone has saved
 *  it. Edits stay in this browser until Save, which PUTs the WHOLE content
 *  to /api/content. Every save is a version on the server, and any version
 *  can be restored (copied forward) from the history list.
 *
 *  A visitor sees a saved edit on their next page load: the public site
 *  fetches /api/content on every visit and the API marks it uncacheable.
 * ======================================================================= */

export type SiteContent = typeof defaultContent;

export type SaveState =
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'saved'; version: ContentVersion }
  | { kind: 'error'; message: string };

type Store = {
  content: SiteContent;
  loading: boolean;
  dirty: boolean;
  /** what the last save did, for the save bar */
  saveState: SaveState;
  /** true when the server has never been saved to: the site shows the built-in copy */
  neverSaved: boolean;
  /** set when the saved text could not be loaded: saving is then refused,
   *  because a save would publish the built-in text over every saved edit */
  loadError: string | null;
  read: (path: string) => unknown;
  update: (path: string, value: unknown) => void;
  reset: () => void;
  save: () => Promise<void>;
  restore: (id: number) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

const builtIn = () => structuredClone(defaultContent) as SiteContent;

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(builtIn);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [neverSaved, setNeverSaved] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'idle' });
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Read inside callbacks without re-creating them on every keystroke. */
  const loadingRef = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    loadingRef.current = true;
    try {
      const saved = await fetchContent();
      setNeverSaved(saved === null);
      setContent(saved === null ? builtIn() : mergeContent(builtIn(), saved));
      setDirty(false);
      setLoadError(null);
    } catch (e) {
      // Nothing reliable is on screen: refuse to save until a reload works.
      setLoadError((e as Error).message);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* Leaving the admin with unsaved edits asks first. */
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = useCallback((path: string, value: unknown) => {
    // While the saved text is loading, an edit would be overwritten the
    // moment it arrives, so it is not accepted (the fields are disabled too).
    if (loadingRef.current) return;
    setContent((prev) => {
      const next = structuredClone(prev);
      set(next as object, path, value);
      return next;
    });
    setDirty(true);
    setSaveState((s) => (s.kind === 'saved' ? { kind: 'idle' } : s));
  }, []);

  const read = useCallback((path: string) => get(content, path), [content]);
  const reset = useCallback(() => {
    setSaveState({ kind: 'idle' });
    void load();
  }, [load]);

  const save = useCallback(async () => {
    if (loadError) {
      setSaveState({ kind: 'error', message: 'The saved website text did not load, so saving is off. Reload the page.' });
      return;
    }
    setSaveState({ kind: 'saving' });
    try {
      const version = await saveContent(content);
      setDirty(false);
      setNeverSaved(false);
      setSaveState({ kind: 'saved', version });
    } catch (e) {
      setSaveState({ kind: 'error', message: (e as Error).message });
    }
  }, [content, loadError]);

  const restore = useCallback(
    async (id: number) => {
      setSaveState({ kind: 'saving' });
      try {
        const version = await restoreContentVersion(id);
        await load();
        setSaveState({ kind: 'saved', version });
      } catch (e) {
        setSaveState({ kind: 'error', message: (e as Error).message });
      }
    },
    [load]
  );

  const value: Store = {
    content,
    loading,
    dirty,
    saveState,
    neverSaved,
    loadError,
    read,
    update,
    reset,
    save,
    restore,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContentStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useContentStore must be used inside <ContentProvider>');
  return ctx;
}
