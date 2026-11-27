import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useCms } from "@/contexts/CmsContext";

/**
 * The one persistent action. Flat fill, no gradient, and nothing animates on
 * its own: the old version bounced its icon forever, which is a WCAG 2.2.2
 * failure and cannot be stopped by the reader. The label is always in the
 * accessible name rather than in a hover-only tooltip, so it reaches the
 * keyboard and the screen reader too.
 *
 * 2026-11-27: it sat over cards and buttons as the page scrolled under it.
 * It now tucks itself away while the reader scrolls DOWN and comes straight
 * back on any scroll up, at the top of the page, or 900ms after scrolling
 * stops; and it steps aside while the footer (which prints the same
 * contacts) is on screen. On a desktop pointer a "Chat on WhatsApp" label
 * unfolds beside the icon on hover or keyboard focus. Nothing here runs
 * without script, and the default state is visible.
 */
export default function WhatsAppButton() {
  const { content } = useCms();
  const raw = content.global.whatsapp.replace(/\D/g, "");
  const phoneNumber = raw.startsWith("88") ? raw : `88${raw}`;
  const message =
    "Hello! I would like to book a consultation about studying abroad.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  const [tucked, setTucked] = useState(false);
  const footerSeen = useRef(false);
  const fabRef = useRef<HTMLAnchorElement>(null);
  const [location] = useLocation();

  useEffect(() => {
    let lastY = window.scrollY;
    let idle = 0;
    let raf = 0;
    let scrolledDown = false;
    let heroSeen = false;
    const phone = window.matchMedia("(max-width: 39.99rem)");

    /* Would the button land on something you can press? Probe the spot it
       occupies (its resting box, read from CSS so a tucked button reports
       where it WILL be) and stay away while a link, button or field is
       underneath. This is what stops it returning on top of "Book a
       consultation" when the reader stops scrolling. */
    const coversControl = () => {
      const el = fabRef.current;
      if (!el) return false;
      const cs = getComputedStyle(el);
      const w = el.offsetWidth || 52;
      const h = el.offsetHeight || 52;
      const right = window.innerWidth - (parseFloat(cs.right) || 16);
      const bottom = window.innerHeight - (parseFloat(cs.bottom) || 16);
      const pts: [number, number][] = [
        [right - w / 2, bottom - h / 2],
        [right - w + 4, bottom - h / 2],
        [right - w / 2, bottom - h + 4],
        [right - 4, bottom - 4],
        [right - w + 4, bottom - 4],
      ];
      return pts.some(([x, y]) =>
        document
          .elementsFromPoint(x, y)
          .some(
            (n) =>
              !el.contains(n) &&
              !!(n as HTMLElement).closest?.(
                "a, button, input, select, textarea, [role='tab'], label",
              ),
          ),
      );
    };

    const apply = () =>
      setTucked(
        footerSeen.current ||
          scrolledDown ||
          (phone.matches && heroSeen) ||
          coversControl(),
      );

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const dy = y - lastY;
        // a small dead zone, so a trembling thumb does not flicker it
        if (Math.abs(dy) > 6) {
          scrolledDown = dy > 0 && y > 160;
          lastY = y;
          apply();
        }
        window.clearTimeout(idle);
        idle = window.setTimeout(() => {
          scrolledDown = false;
          apply();
        }, 900);
      });
    };

    /* On a phone the first screen is the hero, whose own buttons are the
       call to action; the floating one would only sit on top of them. */
    const hero = document.querySelector(".lp > section");
    const heroIo =
      hero && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([e]) => {
              heroSeen = !!e && e.isIntersecting && e.intersectionRatio > 0.35;
              apply();
            },
            { threshold: [0, 0.35, 0.6, 1] },
          )
        : null;
    if (hero && heroIo) heroIo.observe(hero);
    // re-check once layout and fonts have settled
    const settle = window.setTimeout(apply, 600);

    const footer = document.querySelector("footer");
    const io =
      footer && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([e]) => {
              footerSeen.current = !!e?.isIntersecting;
              apply();
            },
            { threshold: 0.05 },
          )
        : null;
    if (footer && io) io.observe(footer);

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      heroIo?.disconnect();
      window.clearTimeout(settle);
    };
    // re-run on navigation: each page has its own hero and controls
  }, [location]);

  return (
    <a
      ref={fabRef}
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Book a consultation with Study Hub BD on WhatsApp"
      title="Chat on WhatsApp"
      data-tucked={tucked ? "true" : undefined}
      className="shb-fab fixed right-4 z-50 flex h-[52px] min-w-[52px] items-center justify-center rounded-full px-[13px] sm:right-6 sm:h-14 sm:min-w-14 sm:px-[15px]"
      style={{
        background: "var(--color-golden)",
        color: "var(--color-ink)",
        /* a ring in the page's own ground separates it from whatever
         * scrolls underneath. The control is icon-only, so its accessible
         * name lives entirely in aria-label and the native tooltip. */
        outline: "3px solid var(--color-ground)",
        transitionTimingFunction: "var(--ease-out)",
      }}
    >
      <span className="shb-fab-label" aria-hidden="true">
        Chat on WhatsApp
      </span>
      {/* WhatsApp's own glyph: lucide has no brand marks */}
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
      </svg>
    </a>
  );
}
