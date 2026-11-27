import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { useCountries } from "@/lib/countries";
import { asset } from "@/lib/asset";
import type { Placement } from "./StoriesHero";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES: where they went                                      *
 *                                                                        *
 *  The featured students grouped by country, counted off the stories     *
 *  themselves, so the numbers here are exactly the stories on this page  *
 *  and nothing more. Where a country has a destination guide on this     *
 *  site, the card links to it.                                           *
 * ====================================================================== */

const PLACE_PHOTO: Record<string, string> = {
  malta: "/images/stories/place-malta.jpg",
  russia: "/images/stories/place-russia.jpg",
  malaysia: "/images/stories/place-malaysia.jpg",
};

export default function WhereTheyWent({
  title,
  lead,
  placements,
}: {
  /** successPage.went; `{count}` in the lead becomes the number of
   *  destinations, and a "compare them all" link follows it */
  title: string;
  lead: string;
  placements: Placement[];
}) {
  const COUNTRIES = useCountries();
  const view = useInView<HTMLUListElement>(0.12);
  if (!placements.length) return null;

  return (
    <section className="lp-section st-went" aria-labelledby="ss-went">
      <div className="lp-frame">
        <div className="st-head">
          <p className="lp-meta">Destinations</p>
          <h2 id="ss-went" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">
            {lead.replaceAll("{count}", String(COUNTRIES.length))}{" "}
            <Link href="/destinations" className="lp-link">
              compare them all
            </Link>
            .
          </p>
        </div>

        <ul ref={view.ref} {...view.stateProps} className="st-places">
          {placements.map((p, i) => {
            const guide = COUNTRIES.find(
              (c) => c.name.toLowerCase() === p.country.toLowerCase(),
            );
            const photo = PLACE_PHOTO[p.country.toLowerCase()];
            const body = (
              <>
                <span className="st-place-photo">
                  {photo ? (
                    <Picture
                      src={asset(photo)}
                      alt=""
                      width={960}
                      height={600}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <img
                      src={asset("/images/illustrations/around-the-world.svg")}
                      alt=""
                      width={720}
                      height={405}
                      loading="lazy"
                      decoding="async"
                      className="st-place-art"
                    />
                  )}
                  <span className="st-place-count">
                    {p.students} {p.students === 1 ? "student" : "students"}
                  </span>
                </span>
                <span className="st-place-body">
                  <span className="st-place-name">{p.country}</span>
                  <span className="st-place-uni">{p.universities.join(", ")}</span>
                  {guide && (
                    <span className="st-place-more">
                      Read the {guide.name} guide
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  )}
                </span>
              </>
            );
            return (
              <li
                key={p.country}
                style={{ "--i": i } as React.CSSProperties}
              >
                {guide ? (
                  <Link href={`/destinations/${guide.slug}`} className="st-place">
                    {body}
                  </Link>
                ) : (
                  <div className="st-place">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
