import siteContent from "../../../../content/site-content.json";

/**
 * The study destinations the hero globe flies to (sixteen as of December
 * 2026; the scene's schema caps the list, see `destinations.max` in
 * interactive.js).
 *
 * This is the single source: HeroGlobe hands it to the scene through
 * `window.__HERO_CONFIG__.destinations`, and the page renders the same array
 * as the list a visitor gets without JavaScript or WebGL. Nothing re-types it.
 *
 * `landmark` must name a proxy the scene bundles; the keys below are all in
 * the scene's own LANDMARK_KEYS list. `order` drives the arc sequence.
 * `city` is the page's, not the scene's -- the scene reads only lat/lon and
 * drops any field outside its schema.
 */

/** A landmark proxy the scene can build. Only these are used here (some
 *  twice: "cathedral" stands in Moscow and Helsinki, "clock-tower" in
 *  Valletta and Vilnius). */
export type HeroLandmark =
  | "brandenburg-gate"
  | "eiffel"
  | "liberty"
  | "petronas"
  | "opera-house"
  | "cn-tower"
  | "colosseum"
  | "clock-tower"
  | "korean-gate"
  | "big-ben"
  | "torii"
  | "dome-tower"
  | "cathedral"
  | "spire";

/** A country's intake months, from the built-in copy of content.countries
 *  (the same data the destination pages show), so the two cannot disagree.
 *  The built-in copy, not the admin-saved one: the globe's config is fixed
 *  when the scene loads, before the saved content arrives. */
function intakeOf(slug: string): string {
  return siteContent.countries.find((c) => c.slug === slug)?.intakes ?? "";
}

export interface HeroDestination {
  /** The country guide's slug (/destinations/<slug>). Page-side only: the
   *  scene drops it, like `city`. "usa" is not slugOf("United States"). */
  slug: string;
  /** ISO 3166-1 alpha-2, shown on the globe pin. */
  code: string;
  /** Country name, as the destination card and the pin button say it. */
  label: string;
  /** The city the pin sits on -- page copy only; the scene uses lat/lon. */
  city: string;
  lat: number;
  lon: number;
  landmark: HeroLandmark;
  /** Intake months, in prose. */
  intake: string;
  href: string;
  /** Arc sequence, 1-based. */
  order: number;
  enabled: boolean;
}

export const HERO_DESTINATIONS: HeroDestination[] = [
  { slug: "australia",      code: "AU", label: "Australia",      city: "Sydney",     lat: -33.8688, lon: 151.2093, landmark: "opera-house", intake: intakeOf("australia"),        href: "/destinations", order: 1,  enabled: true },
  { slug: "canada",         code: "CA", label: "Canada",         city: "Toronto",    lat:  43.6532, lon: -79.3832, landmark: "cn-tower",    intake: intakeOf("canada"),           href: "/destinations", order: 2,  enabled: true },
  { slug: "italy",          code: "IT", label: "Italy",          city: "Rome",       lat:  41.9028, lon:  12.4964, landmark: "colosseum",   intake: intakeOf("italy"),            href: "/destinations", order: 3,  enabled: true },
  { slug: "malta",          code: "MT", label: "Malta",          city: "Valletta",   lat:  35.8989, lon:  14.5146, landmark: "clock-tower", intake: intakeOf("malta"),            href: "/destinations", order: 4,  enabled: true },
  { slug: "south-korea",    code: "KR", label: "South Korea",    city: "Seoul",      lat:  37.5665, lon: 126.9780, landmark: "korean-gate", intake: intakeOf("south-korea"),      href: "/destinations", order: 5,  enabled: true },
  { slug: "united-kingdom", code: "GB", label: "United Kingdom", city: "London",     lat:  51.5072, lon:  -0.1276, landmark: "big-ben",     intake: intakeOf("united-kingdom"),   href: "/destinations", order: 6,  enabled: true },
  { slug: "japan",          code: "JP", label: "Japan",          city: "Tokyo",      lat:  35.6762, lon: 139.6503, landmark: "torii",       intake: intakeOf("japan"),            href: "/destinations", order: 7,  enabled: true },
  { slug: "cyprus",         code: "CY", label: "Cyprus",         city: "Nicosia",    lat:  35.1856, lon:  33.3823, landmark: "dome-tower",  intake: intakeOf("cyprus"),           href: "/destinations", order: 8,  enabled: true },
  { slug: "russia",         code: "RU", label: "Russia",         city: "Moscow",     lat:  55.7558, lon:  37.6173, landmark: "cathedral",   intake: intakeOf("russia"),           href: "/destinations", order: 9,  enabled: true },
  { slug: "denmark",        code: "DK", label: "Denmark",        city: "Copenhagen", lat:  55.6761, lon:  12.5683, landmark: "spire",       intake: intakeOf("denmark"),          href: "/destinations", order: 10, enabled: true },
  { slug: "germany",        code: "DE", label: "Germany",        city: "Berlin",     lat:  52.5200, lon:  13.4050, landmark: "brandenburg-gate", intake: intakeOf("germany"),     href: "/destinations", order: 11, enabled: true },
  { slug: "france",         code: "FR", label: "France",         city: "Paris",      lat:  48.8566, lon:   2.3522, landmark: "eiffel",      intake: intakeOf("france"),           href: "/destinations", order: 12, enabled: true },
  { slug: "finland",        code: "FI", label: "Finland",        city: "Helsinki",   lat:  60.1699, lon:  24.9384, landmark: "cathedral",   intake: intakeOf("finland"),          href: "/destinations", order: 13, enabled: true },
  // the Vilnius Cathedral belfry, which carries the city's old clock
  { slug: "lithuania",      code: "LT", label: "Lithuania",      city: "Vilnius",    lat:  54.6872, lon:  25.2797, landmark: "clock-tower", intake: intakeOf("lithuania"),        href: "/destinations", order: 14, enabled: true },
  { slug: "malaysia",       code: "MY", label: "Malaysia",       city: "Kuala Lumpur", lat: 3.1390, lon: 101.6869, landmark: "petronas",    intake: intakeOf("malaysia"),         href: "/destinations", order: 15, enabled: true },
  { slug: "usa",            code: "US", label: "United States",  city: "New York",   lat:  40.7128, lon: -74.0060, landmark: "liberty",     intake: intakeOf("usa"),              href: "/destinations", order: 16, enabled: true },
];

/** Where every arc leaves from. */
export const HERO_ORIGIN = {
  label: "Tangail",
  lat: 24.2513,
  lon: 89.9167,
} as const;
