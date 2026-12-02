import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { ownPhoto } from "@/components/stories/storyData";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES: visa day                                             *
 *                                                                        *
 *  The office's own photographs of students on the day the visa or the   *
 *  offer came through. They are the strongest proof on the page, so they *
 *  sit straight under the hero, on the navy field the office's own       *
 *  posters use.                                                          *
 *                                                                        *
 *    - a bento wall: the first photo is set large, the rest fill round   *
 *      it with no hole left in the last row (the LAST photos widen, so   *
 *      a landscape photo belongs at the end of the list);                *
 *    - one live thing: filter by country, counted off the photos;        *
 *    - every tile opens the full photo in a native <dialog> (focus is    *
 *      trapped and restored by the browser, Esc closes, arrow keys step).*
 *                                                                        *
 *  Only first-party photos are shown (ownPhoto). A photo with no name is *
 *  captioned by its country alone: nothing is invented.                  *
 * ====================================================================== */

export type VisaPhoto = {
  id: string;
  image: string;
  name: string;
  country: string;
  caption: string;
};

const ALL = "All";

/** How many trailing tiles widen to two columns so the last row is full. */
function holes(slots: number, cols: number) {
  return (cols - (slots % cols)) % cols;
}

export default function VisaWall({
  title,
  lead,
  items,
}: {
  /** successPage.visaWall */
  title: string;
  lead: string;
  items: VisaPhoto[];
}) {
  const photos = useMemo(
    () =>
      items
        .map((p) => ({ ...p, src: ownPhoto(p.image) }))
        .filter((p): p is VisaPhoto & { src: string } => Boolean(p.src)),
    [items],
  );

  const countries = useMemo(() => {
    const seen = new Map<string, number>();
    for (const p of photos) {
      const c = p.country.trim();
      if (c) seen.set(c, (seen.get(c) ?? 0) + 1);
    }
    return Array.from(seen.entries());
  }, [photos]);

  const [filter, setFilter] = useState(ALL);
  const shown = filter === ALL ? photos : photos.filter((p) => p.country.trim() === filter);
  const featured = filter === ALL && shown.length >= 4;

  /* Slots taken: the featured tile is 2x2 (4 slots), every other tile 1. */
  const slots = (featured ? 4 : 1) + shown.length - 1;
  /* Only the full wall fills its last row; a filtered handful just sits
     in the grid, so a small portrait is never stretched two columns wide. */
  const wide4 = featured ? holes(slots, 4) : 0;
  const wide2 = featured ? holes(slots, 2) : 0;

  const view = useInView<HTMLDivElement>(0.08);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) {
      d.showModal();
      /* start on Close, the one control every visitor can use */
      d.querySelector<HTMLButtonElement>(".st-lightbox-close")?.focus();
    }
    if (open === null && d.open) d.close();
  }, [open]);

  if (!photos.length) return null;

  const step = (by: number) =>
    setOpen((i) => (i === null ? i : (i + by + shown.length) % shown.length));
  const current = open === null ? null : shown[open];

  return (
    <section className="lp-section st-visa" aria-labelledby="ss-visa">
      <div ref={view.ref} {...view.stateProps} className="lp-frame">
        <div className="st-visa-head ab-stagger">
          <div>
            <p className="lp-meta">Visa day</p>
            <h2 id="ss-visa" className="lp-head mt-2">
              {title}
            </h2>
          </div>
          <p className="lp-body st-visa-lead">{lead}</p>
        </div>

        {countries.length > 1 && (
          <div className="st-visa-filter" role="group" aria-label="Show photos by country">
            {[[ALL, photos.length] as const, ...countries].map(([c, n]) => (
              <button
                key={c}
                type="button"
                className="st-visa-chip"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c}
                <span className="st-visa-chip-n" aria-hidden="true">
                  {n}
                </span>
                <span className="sr-only">
                  {n === 1 ? " photo" : " photos"}
                </span>
              </button>
            ))}
          </div>
        )}

        <ul className="st-visa-grid" data-featured={featured} key={filter}>
          {shown.map((p, i) => {
            const fromEnd = shown.length - 1 - i;
            const label = [p.name, p.country, p.caption].filter(Boolean).join(", ");
            return (
              <li
                key={p.id}
                className="st-visa-tile"
                data-wide4={!(featured && i === 0) && fromEnd < wide4 ? "" : undefined}
                data-wide2={!(featured && i === 0) && fromEnd < wide2 ? "" : undefined}
                style={{ "--i": i } as React.CSSProperties}
              >
                <button
                  type="button"
                  className="st-visa-open"
                  onClick={() => setOpen(i)}
                  aria-label={`Open photo: ${label || "student with visa"}`}
                >
                  <Picture
                    src={p.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="st-visa-img"
                  />
                  <span className="st-visa-cap" aria-hidden="true">
                    {p.country && <span className="st-visa-country">{p.country}</span>}
                    {p.name && <span className="st-visa-name">{p.name}</span>}
                    {p.caption && <span className="st-visa-note">{p.caption}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <dialog
        ref={dialog}
        className="st-lightbox"
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current && (
          <figure className="st-lightbox-fig">
            <Picture
              key={current.id}
              src={current.src}
              alt={[current.name || "A student", "with a visa", current.country && `for ${current.country}`]
                .filter(Boolean)
                .join(" ")}
              className="st-lightbox-img"
            />
            <figcaption className="st-lightbox-cap">
              <span>
                {current.name && <strong>{current.name}</strong>}
                {[current.country, current.caption].filter(Boolean).join(" · ")}
              </span>
              <span className="st-lightbox-count">
                {(open ?? 0) + 1} / {shown.length}
              </span>
            </figcaption>
          </figure>
        )}
        {shown.length > 1 && (
          <>
            <button type="button" className="st-lightbox-btn st-lightbox-prev" onClick={() => step(-1)} aria-label="Previous photo">
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" className="st-lightbox-btn st-lightbox-next" onClick={() => step(1)} aria-label="Next photo">
              <ChevronRight aria-hidden="true" />
            </button>
          </>
        )}
        <button type="button" className="st-lightbox-btn st-lightbox-close" onClick={() => setOpen(null)} aria-label="Close photo">
          <X aria-hidden="true" />
        </button>
      </dialog>
    </section>
  );
}
