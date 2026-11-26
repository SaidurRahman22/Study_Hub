import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

/* ====================================================================== *
 *  THE OPENING                                                           *
 *                                                                        *
 *  The hero is a WebGL globe, and the most expensive thing it ever does  *
 *  is the first frame on a cold device: the shaders have to be compiled  *
 *  and linked before anything can be drawn. On a mid-range Android that  *
 *  is tens of milliseconds of frozen main thread, and it lands exactly   *
 *  when a first-time visitor is deciding whether this office looks real. *
 *                                                                        *
 *  So this is not decoration and it is not a spinner. It is a held       *
 *  curtain: somewhere deliberate to put the one unavoidable pause, with  *
 *  the brand on it, so the cost reads as an entrance instead of a        *
 *  stutter. The scene warms up behind it and is already running when the *
 *  curtain lifts.                                                        *
 *                                                                        *
 *  THE RULE THIS FILE MUST NEVER BREAK: it always lifts. On the hero's   *
 *  signal, on a hard deadline, or on an error — whichever comes first.   *
 *  A curtain that can stick is worse than no curtain, because it hides a *
 *  working site behind a bug. Every path below ends in `lift()`.         *
 * ====================================================================== */

/** Hard ceiling. The reference site this was measured against holds its own
 *  loader for about 9s on a throttled mid-range phone; there is no reason to
 *  spend that, and a visitor who waits longer than this has been failed by
 *  something the curtain cannot fix, so it gets out of the way. */
const MAX_MS = 4500;

/** Below this the curtain would be a flash, which reads as a glitch. If the
 *  scene is ready sooner, it is still held this long and then lifts. */
const MIN_MS = 650;

/** Shown once per browsing session, not once per navigation. A loader on
 *  every visit is the reference site's choice; on a consultancy site, where
 *  people come back to check a document, it would be a toll booth. */
const SEEN_KEY = "shb_opening_seen";

export default function SitePreloader() {
  const [state, setState] = useState<"idle" | "showing" | "lifting" | "done">(
    "idle",
  );
  const [pct, setPct] = useState(0);
  const lifted = useRef(false);

  useEffect(() => {
    // Never on a repeat visit, and never for someone who has asked for less
    // motion — for them the curtain is pure cost with none of the payoff.
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* private mode: treat as unseen, it still lifts */
    }
    const reduced =
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (seen || reduced) {
      setState("done");
      return;
    }

    setState("showing");
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }

    const started = performance.now();
    let raf = 0;
    let deadline = 0;
    let settleTimer = 0;

    /* The readout climbs on a curve that never reaches 100 on its own. It is
     * honest about the only thing it actually knows — that work is still in
     * flight — and the jump to 100 happens when the scene really is ready.
     * A bar that sits at 100 while the page is still frozen is the lie worth
     * avoiding here. */
    const tick = () => {
      const elapsed = performance.now() - started;
      const eased = 1 - Math.pow(1 - Math.min(elapsed / MAX_MS, 1), 3);
      setPct(Math.min(96, Math.round(eased * 96)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const lift = () => {
      if (lifted.current) return;
      lifted.current = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(deadline);
      setPct(100);
      // one beat at 100 so the number is read, then the curtain goes
      settleTimer = window.setTimeout(() => {
        setState("lifting");
        window.setTimeout(() => setState("done"), 620);
      }, 160);
    };

    const onReady = () => {
      const waited = performance.now() - started;
      if (waited >= MIN_MS) lift();
      else window.setTimeout(lift, MIN_MS - waited);
    };

    window.addEventListener("hero:ready", onReady, { once: true });
    // The deadline is the guarantee, not the plan.
    deadline = window.setTimeout(lift, MAX_MS);
    // A hero that throws before it ever signals must not strand anyone.
    window.addEventListener("error", onReady, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(deadline);
      window.clearTimeout(settleTimer);
      window.removeEventListener("hero:ready", onReady);
      window.removeEventListener("error", onReady);
    };
  }, []);

  if (state === "done" || state === "idle") return null;

  return (
    <div
      className={`shb-opening${state === "lifting" ? " is-lifting" : ""}`}
      // The page underneath is complete and in the DOM; this is a cover, so
      // it is hidden from assistive tech rather than announced as content.
      aria-hidden="true"
    >
      <div className="shb-opening__inner">
        <img
          src={asset("/images/logo-mark.png")}
          alt=""
          width={72}
          height={72}
          className="shb-opening__mark"
          // the one image that must not wait its turn
          fetchPriority="high"
          decoding="sync"
        />
        <p className="shb-opening__word">Study Hub BD</p>

        <div className="shb-opening__rail">
          <span
            className="shb-opening__fill"
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        </div>
        <p className="shb-opening__pct">{pct}%</p>
      </div>
    </div>
  );
}
