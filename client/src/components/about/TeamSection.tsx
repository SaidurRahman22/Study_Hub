import Picture from "@/components/Picture";
import { asset } from "@/lib/asset";
import { useInView } from "./useInView";
import { usePointerTilt } from "./usePointerTilt";
import type { Person, TeamContent } from "./types";
import "@/styles/about-sections.css";

/* ====================================================================== *
 *  MEET OUR TEAM                                                         *
 *                                                                        *
 *  The leader first, given the room a founder's statement needs, then    *
 *  the people a student actually meets, at one size, in one row.         *
 *                                                                        *
 *  The CEO's portrait sits in the site's arch, the gate motif the hero    *
 *  draws, inside a slow gold orbit, and it opens upward from its own    *
 *  sill as it comes into view. The quote is the vision statement the     *
 *  business already publishes, said in the first person, so the face of  *
 *  the company is attached to the one promise the site keeps making:     *
 *  the honest answer before any fee.                                     *
 *                                                                        *
 *  The member cards keep every word visible. No bio hidden behind a      *
 *  hover: a phone cannot hover, and text that only appears for a mouse   *
 *  is text half the audience never reads. Hover adds lift and light, and *
 *  takes nothing away when it is absent.                                 *
 *                                                                        *
 *  REAL PEOPLE: the CEO and every member are the client's own staff,   *
 *  with their own photographs (no stock, so no credit line). They live   *
 *  in site-content.json under about.team and are edited from the admin   *
 *  About page. A new photo goes in /images/team/ as a 4:5 JPEG with an   *
 *  .avif beside it, under the person's own file name.                    *
 *                                                                        *
 *  THE GRID FOLLOWS THE HEAD COUNT. Four or more members sit in a row of *
 *  four portrait cards. One or two would leave that row half empty, so   *
 *  they switch to wide cards, photo beside the words, two to a row on a  *
 *  desktop and stacked on a phone, where a swipe row of two would hide   *
 *  half the team for no gain. Three keep the portrait cards, three wide. *
 * ====================================================================== */

function ArchLine() {
  return (
    <svg
      className="ab-arch-line"
      viewBox="0 0 100 125"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1 124V50A49 49 0 0 1 99 50V124" pathLength={1} />
    </svg>
  );
}

function Leader({ ceo }: { ceo: TeamContent["ceo"] }) {
  const view = useInView<HTMLElement>(0.25);

  return (
    <article
      ref={view.ref}
      {...view.stateProps}
      className="tm-ceo"
      aria-labelledby="tm-ceo-name"
    >
      <div className="tm-ceo-media">
        {/* two gold rings turning slowly in opposite directions behind the
            arch; decoration only, and frozen under reduced motion */}
        <svg
          className="tm-orbit"
          viewBox="0 0 200 200"
          aria-hidden="true"
          focusable="false"
        >
          <circle className="tm-orbit-a" cx="100" cy="100" r="96" />
          <circle className="tm-orbit-b" cx="100" cy="100" r="84" />
        </svg>

        <div className="ab-arch-frame tm-ceo-photo">
          <Picture
            src={asset(ceo.photo)}
            alt={`${ceo.name}, ${ceo.role} of Study Hub BD`}
            width={900}
            height={1125}
            loading="lazy"
            decoding="async"
          />
          <ArchLine />
        </div>

        <span className="tm-ceo-tag">{ceo.role}</span>
      </div>

      <div className="tm-ceo-body ab-stagger">
        <p className="lp-meta">Leadership</p>
        <h3 id="tm-ceo-name" className="tm-ceo-name">
          {ceo.name}
        </h3>
        <p className="tm-ceo-role">{ceo.role}, Study Hub BD</p>

        <figure className="tm-quote">
          <span className="tm-quote-mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote>
            <p>{ceo.quote}</p>
          </blockquote>
          <figcaption className="sr-only">{ceo.name}</figcaption>
        </figure>

        <p className="lp-body lp-soft tm-ceo-bio">{ceo.bio}</p>
      </div>
    </article>
  );
}

function Member({ person, index }: { person: Person; index: number }) {
  const tilt = usePointerTilt<HTMLElement>(5);

  return (
    <li
      className="tm-item"
      style={{ "--i": index } as React.CSSProperties}
    >
      <article ref={tilt} className="tm-card">
        <div className="ab-arch-frame tm-card-photo">
          <Picture
            src={asset(person.photo)}
            alt={`${person.name}, ${person.role}`}
            width={720}
            height={900}
            loading="lazy"
            decoding="async"
          />
          <ArchLine />
        </div>
        <div className="tm-card-text">
          <h3 className="tm-card-name">{person.name}</h3>
          <p className="tm-card-role">{person.role}</p>
          <p className="tm-card-bio">{person.bio}</p>
        </div>
      </article>
    </li>
  );
}

export default function TeamSection({ content }: { content: TeamContent }) {
  const head = useInView<HTMLDivElement>(0.4);
  const grid = useInView<HTMLUListElement>(0.15);

  return (
    <section
      className="lp-field-ink lp-section tm-sec"
      aria-labelledby="team-title"
      id="team"
    >
      <span className="tm-glow" aria-hidden="true" />

      <div className="lp-frame relative">
        <div
          ref={head.ref}
          {...head.stateProps}
          className="tm-head ab-stagger"
        >
          <p className="lp-meta">{content.eyebrow}</p>
          <h2 id="team-title" className="lp-head mt-2">
            {content.title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{content.lead}</p>
        </div>

        <Leader ceo={content.ceo} />

        <ul
          ref={grid.ref}
          {...grid.stateProps}
          className="tm-grid"
          data-count={Math.min(content.members.length, 4)}
          aria-label="The team"
        >
          {content.members.map((m, i) => (
            <Member key={`${i}-${m.name}-${m.role}`} person={m} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
