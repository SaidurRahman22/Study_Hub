import { useEffect, useRef } from "react";

/**
 * Writes how far an element has travelled through the viewport as `--p`
 * (0..1) on the element itself, for effects that are TIED to the scroll
 * rather than played once: a line that fills as you read, words that light
 * up as you reach them. Scrolling back up rewinds them.
 *
 * `start` and `end` are fractions of the viewport height measured from the
 * top: with the defaults, `--p` is 0 when the element's top reaches 85% of
 * the way down the screen and 1 when its bottom reaches 40%.
 *
 * The CSS default for `--p` must be 1 (the finished state). This hook only
 * ever runs when motion is welcome, so with reduced motion or no script the
 * element simply shows its end state. One passive listener, coalesced onto
 * rAF, and the callback receives the same value for anything that wants a
 * discrete state (for example a "lit" step count).
 */
export function useScrollProgress<T extends HTMLElement>(
  opts: {
    start?: number;
    end?: number;
    onProgress?: (p: number) => void;
  } = {},
) {
  const ref = useRef<T>(null);
  const { start = 0.85, end = 0.4 } = opts;
  const cb = useRef(opts.onProgress);
  cb.current = opts.onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof matchMedia !== "function") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const from = vh * start; // top of element here => 0
      const to = vh * end; // bottom of element here => 1
      const span = r.height + (from - to);
      const p = Math.min(1, Math.max(0, (from - r.top) / (span || 1)));
      el.style.setProperty("--p", p.toFixed(4));
      cb.current?.(p);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      el.style.removeProperty("--p");
    };
  }, [start, end]);

  return ref;
}
