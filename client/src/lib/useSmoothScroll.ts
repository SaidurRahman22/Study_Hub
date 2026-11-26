import { useEffect } from "react";
import Lenis from "lenis";

/* ====================================================================== *
 *  SMOOTH SCROLL                                                         *
 *                                                                        *
 *  The single biggest difference between this site and the reference it  *
 *  was measured against was not an effect — it was that the reference    *
 *  interpolates the scroll position and this one did not. Everything     *
 *  else downstream (a pinned hero, anything scroll-linked) inherits that *
 *  smoothness or fights it.                                             *
 *                                                                        *
 *  Three things this must not break, in order of how badly:              *
 *                                                                        *
 *  1. ANYONE WHO ASKED FOR LESS MOTION. Smooth scrolling is motion, and  *
 *     for some people it is the specific motion that causes nausea. Under *
 *     prefers-reduced-motion this never starts at all, and native        *
 *     scrolling is left exactly as it was.                               *
 *  2. THE PORTAL AND THE ADMIN. They are tools, not a brochure; a reader *
 *     scanning their own document list wants the scroll to stop when     *
 *     they stop. The caller decides, via `enabled`.                      *
 *  3. IN-PAGE ANCHORS. Lenis takes over the scroll position, so the      *
 *     browser's own "jump to #id" lands in the wrong place. Handled      *
 *     below rather than left to rot.                                     *
 * ====================================================================== */

export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const lenis = new Lenis({
      /* Tuned against the reference's feel rather than copied: a little
       * shorter, because this site's pages are a third the length and a
       * long glide on a short page reads as lag rather than polish. */
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      /* Touch is left alone deliberately. Phone browsers have their own
       * tuned, GPU-driven inertia and a hidden URL bar whose show/hide is
       * tied to native scroll; intercepting it costs battery, breaks that
       * behaviour and feels worse than the thing it replaces. Most of this
       * site's visitors are on a phone, so this is the setting that matters
       * most and the one most often got wrong. */
      syncTouch: false,
    });

    let raf = 0;
    const frame = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Expose it the way the reference does, so anything else can drive it.
    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    /* Same-page anchors. `#countries` in the hero is one of these, and
     * without this it either does nothing or fights the interpolation. */
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("#") || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -80 });
    };
    document.addEventListener("click", onClick);

    /* If the setting is flipped while the page is open, stop immediately
     * rather than waiting for a navigation. */
    const onReduced = () => {
      if (reduced.matches) {
        lenis.destroy();
        cancelAnimationFrame(raf);
      }
    };
    reduced.addEventListener?.("change", onReduced);

    return () => {
      document.removeEventListener("click", onClick);
      reduced.removeEventListener?.("change", onReduced);
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, [enabled]);
}
