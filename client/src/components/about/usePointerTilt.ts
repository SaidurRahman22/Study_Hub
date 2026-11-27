import { useEffect, useRef } from "react";

/**
 * A gentle 3D tilt that follows the pointer, for the portrait cards.
 *
 * Writes `--tilt-x` / `--tilt-y` (degrees) and `--glare-x` / `--glare-y`
 * (percent) on the element; the CSS turns them into a perspective rotate
 * and a moving highlight. Skipped entirely on touch devices (no hovering
 * pointer to follow) and under reduced motion. Eased on rAF and parked once
 * it settles, so an idle card holds no frame loop open.
 */
export function usePointerTilt<T extends HTMLElement>(maxDeg = 6) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof matchMedia !== "function") return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let gx = 50;
    let gy = 30;

    const tick = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      el.style.setProperty("--tilt-x", `${(-cy * maxDeg).toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${(cx * maxDeg).toFixed(2)}deg`);
      el.style.setProperty("--glare-x", `${gx.toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${gy.toFixed(1)}%`);
      raf =
        Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002
          ? requestAnimationFrame(tick)
          : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tx = (px - 0.5) * 2;
      ty = (py - 0.5) * 2;
      gx = px * 100;
      gy = py * 100;
      el.dataset.tilting = "true";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      delete el.dataset.tilting;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [maxDeg]);

  return ref;
}
