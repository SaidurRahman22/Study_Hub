/* ======================================================================= *
 *  Saved content over built-in content
 *
 *  The site's text lives in two places: the copy built into the bundle
 *  (content/site-content.json) and the copy the admin last saved (the
 *  database, served at /api/content). The saved copy wins, EXCEPT where it
 *  has nothing to say: a section added to the code after the last save
 *  would otherwise be undefined, and the page that reads it would crash.
 *
 *  Rules, kept deliberately simple:
 *  - objects merge key by key, recursively;
 *  - arrays are taken whole from the saved copy (an editor who deleted a
 *    list item meant it), unless the saved value is not an array at all;
 *  - a saved value of a different type than the built-in one (a number
 *    where text belongs, null) is ignored, so one bad field cannot blank a
 *    page.
 * ======================================================================= */

type Plain = Record<string, unknown>;

const isPlain = (v: unknown): v is Plain =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export function mergeContent<T>(builtIn: T, saved: unknown): T {
  if (saved === undefined) return builtIn;

  if (Array.isArray(builtIn)) {
    return (Array.isArray(saved) ? saved : builtIn) as T;
  }

  if (isPlain(builtIn)) {
    if (!isPlain(saved)) return builtIn;
    const out: Plain = { ...saved };
    for (const key of Object.keys(builtIn)) {
      out[key] = mergeContent((builtIn as Plain)[key], saved[key]);
    }
    return out as T;
  }

  // a leaf: keep the saved value only if it is the same kind of thing
  return (typeof saved === typeof builtIn ? saved : builtIn) as T;
}
