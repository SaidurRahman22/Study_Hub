import "@/styles/speakeasy.css";

/* ====================================================================== *
 *  SPEAKEASY, the in-house IELTS and English centre                      *
 *                                                                        *
 *  The mark is a speech bubble holding three rising bars. The bubble is  *
 *  the thing the centre exists for: speaking, in a second language, to   *
 *  an examiner or an embassy officer or a lecturer. The bars are a level *
 *  meter and a band scale at once, a voice getting stronger and a score  *
 *  going up, without printing a number the centre would then have to     *
 *  stand behind.                                                         *
 *                                                                        *
 *  It is drawn in the parent brand's own gold and navy so it reads as    *
 *  part of Study Hub BD rather than a franchise bolted onto it, and the  *
 *  wordmark is set in Lexend, the site's display face, as live text      *
 *  rather than outlines: it inherits the page font and stays selectable  *
 *  and indexable, which matters for a name we want search to learn.     *
 *                                                                        *
 *  A standalone copy of the mark (no text) is at                         *
 *  /images/speakeasy/mark.svg for favicons, share cards and print.       *
 * ====================================================================== */

/** The bubble, as one path: rounded body plus a tail at the lower left. */
const BUBBLE =
  "M14 4H34a10 10 0 0 1 10 10V26a10 10 0 0 1-10 10H21l-8 7.5V36H14a10 10 0 0 1-10-10V14A10 10 0 0 1 14 4Z";

type MarkProps = {
  size?: number;
  /** Bars rise in turn when the mark comes into view. */
  animate?: boolean;
  className?: string;
};

export function SpeakeasyMark({
  size = 40,
  animate = false,
  className = "",
}: MarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={`se-mark${animate ? " se-mark-live" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={BUBBLE} fill="var(--color-golden, #d4af37)" />
      <rect className="se-bar" x="14" y="22" width="5" height="8" rx="2.5" />
      <rect className="se-bar" x="21.5" y="17" width="5" height="13" rx="2.5" />
      <rect className="se-bar" x="29" y="12" width="5" height="18" rx="2.5" />
    </svg>
  );
}

type LogoProps = {
  /** `light` on the navy field, `dark` on white. */
  tone?: "light" | "dark";
  /** Show the "IELTS & English by Study Hub BD" line under the name. */
  tagline?: boolean;
  size?: "sm" | "md" | "lg";
  animate?: boolean;
  className?: string;
};

const MARK_PX = { sm: 30, md: 42, lg: 56 } as const;

/** Mark plus wordmark. The accessible name is the plain brand name. */
export default function SpeakeasyLogo({
  tone = "dark",
  tagline = true,
  size = "md",
  animate = false,
  className = "",
}: LogoProps) {
  return (
    <span
      className={`se-logo se-logo-${tone} se-logo-${size} ${className}`}
      role="img"
      aria-label="Speakeasy, IELTS and English by Study Hub BD"
    >
      <SpeakeasyMark size={MARK_PX[size]} animate={animate} />
      <span className="se-logo-text" aria-hidden="true">
        <span className="se-logo-name">
          Speak<span className="se-logo-easy">easy</span>
        </span>
        {tagline && (
          <span className="se-logo-tag">IELTS &amp; English by Study Hub BD</span>
        )}
      </span>
    </span>
  );
}
