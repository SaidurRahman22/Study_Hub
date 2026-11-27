import { Fragment } from "react";

/**
 * A headline that rises a word at a time out of its own clip box.
 *
 * The Contact hero uses the same entrance as the About hero, so it uses the
 * same styles: `.ab-w` / `.ab-w-i` in index.css, whose hidden starting state
 * lives inside `prefers-reduced-motion: no-preference`. Spaces are real text
 * nodes between the boxes, so copying the headline gives a sentence.
 */
export default function WordRise({
  text,
  start = 0,
  step = 55,
  gold = false,
}: {
  text: string;
  /** ms before the first word moves */
  start?: number;
  /** ms between words */
  step?: number;
  gold?: boolean;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="ab-w">
            <span
              className={`ab-w-i${gold ? " lp-gold" : ""}`}
              style={{ animationDelay: `${start + i * step}ms` }}
            >
              {w}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}
