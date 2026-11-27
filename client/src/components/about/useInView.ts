import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Marks an element when it first scrolls into view, for the About page's
 * section choreography (the arch that draws, the logo bars that rise, the
 * portraits that open).
 *
 * Same contract as <Reveal>: the element is only ARMED from a layout effect,
 * and every hidden starting state in about-sections.css is keyed on
 * `[data-armed="true"]` inside `prefers-reduced-motion: no-preference`. So
 * if the script never runs, if there is no IntersectionObserver, or if the
 * reader asked for less motion, the finished section is what renders. The
 * failure mode of a scroll effect must never be an invisible section.
 */
export function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);

  useLayoutEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    setArmed(true);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !armed) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      /* Capped low: on a phone a tall section never reaches 25% visible
         until it is mostly scrolled past, and sat blank meanwhile. */
      { threshold: Math.min(threshold, 0.08), rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [armed, threshold]);

  return {
    ref,
    /** spread onto the element: data-armed / data-in drive the CSS */
    stateProps: {
      "data-armed": armed ? "true" : undefined,
      "data-in": inView ? "true" : undefined,
    },
  };
}
