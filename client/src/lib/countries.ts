import { useMemo } from 'react';
import siteContent from '../../../content/site-content.json';
import { useCms } from '@/contexts/CmsContext';

/**
 * Country reference data for the destination pages.
 *
 * THE DATA NOW LIVES IN THE CMS: `content.countries` in
 * content/site-content.json, edited in the admin under Website pages >
 * Countries. This file keeps the shape (the types), the built-in copy, and
 * the helpers. Pages read the live list through `useCountries()`; build-time
 * code (the sitemap, the page titles) uses the fixed list of slugs in
 * lib/seo.ts, because a slug is a route and never changes from the admin.
 *
 * Everything in the built-in copy was checked against government, ministry or institution
 * sources in late October / early November 2026. Visa rules in particular
 * change often (several of the figures below changed in 2025 and 2026), so
 * treat this file as a snapshot with a date on it, not a permanent record.
 *
 * Rules for editing:
 *  - Cost figures are indicative bands, never quotes. Every `note` must say
 *    what moves the figure and that the student has to confirm it with the
 *    institution.
 *  - Do not add a world ranking number to a university unless you have
 *    verified it on the ranking publisher's own site. A qualitative note is
 *    preferred.
 *  - Where a rule is uncertain or has just changed, say so in the text.
 *  - Nothing in here describes Study Hub BD's own relationships with any
 *    institution. It describes the countries only.
 *
 * Last reviewed: 1 November 2026.
 */

export type CountryCost = {
  /** Per academic year, international undergraduate. */
  tuitionLow: number;
  tuitionHigh: number;
  /** Per year. */
  livingLow: number;
  livingHigh: number;
  /** ISO-ish currency code as students will see it quoted. */
  currency: string;
  /** What the range covers and what moves it. */
  note: string;
};

export type University = {
  name: string;
  city: string;
  note?: string;
};

export type Country = {
  slug: string;
  name: string;
  flag: string;
  capital: string;
  /** Language(s) of instruction available to international students. */
  language: string;
  /** One line, max 60 characters. */
  tagline: string;
  summary: string;
  culture: string;
  educationSystem: string;
  universities: University[];
  opportunities: string[];
  benefits: string[];
  economy: string;
  intakes: string;
  cost: CountryCost;
  /** The country's 16:9 photograph: its page hero and the compare table. */
  photo: string;
  /** The 4:5 crop of it, for the destination cards. */
  cardPhoto: string;
};

/** The built-in copy, as shipped in content/site-content.json. Code that
 *  runs outside React, or before the saved copy has loaded, reads this. */
export const COUNTRIES: Country[] = siteContent.countries;

const BUILT_IN = new Map(COUNTRIES.map((c) => [c.slug, c]));

const num = (v: unknown, fallback: number) => {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && String(v ?? '').trim() !== '' ? n : fallback;
};

/** The saved list made safe to render: only countries with a known slug
 *  (each slug is a route), every field present (a field missing from an
 *  older save is taken from the built-in copy), and the cost figures as
 *  numbers even if they were saved as text. */
export function normalizeCountries(list: unknown): Country[] {
  if (!Array.isArray(list)) return COUNTRIES;
  const out: Country[] = [];
  for (const item of list as Partial<Country>[]) {
    const base = item && typeof item.slug === 'string' ? BUILT_IN.get(item.slug) : undefined;
    if (!base || out.some((c) => c.slug === base.slug)) continue;
    const cost: Partial<CountryCost> = item.cost ?? {};
    out.push({
      ...base,
      ...item,
      slug: base.slug,
      universities: Array.isArray(item.universities) ? item.universities : base.universities,
      opportunities: Array.isArray(item.opportunities) ? item.opportunities : base.opportunities,
      benefits: Array.isArray(item.benefits) ? item.benefits : base.benefits,
      cost: {
        ...base.cost,
        ...cost,
        tuitionLow: num(cost.tuitionLow, base.cost.tuitionLow),
        tuitionHigh: num(cost.tuitionHigh, base.cost.tuitionHigh),
        livingLow: num(cost.livingLow, base.cost.livingLow),
        livingHigh: num(cost.livingHigh, base.cost.livingHigh),
      },
      photo: item.photo || base.photo,
      cardPhoto: item.cardPhoto || base.cardPhoto,
    });
  }
  if (!out.length) return COUNTRIES;
  /* A country the code ships but the saved list lacks was added after the
   * admin last saved (the admin cannot remove one: each slug is a route).
   * Show it from the built-in copy rather than hide a page the sitemap,
   * the menus and the globe all point to. */
  for (const c of COUNTRIES) {
    if (!out.some((o) => o.slug === c.slug)) out.push(c);
  }
  return out;
}

/** The countries as the admin last saved them (or the built-in copy). */
export function useCountries(): Country[] {
  const { content } = useCms();
  const list = (content as { countries?: unknown }).countries;
  return useMemo(() => normalizeCountries(list), [list]);
}

/** "ten" for 10: the pages say how many countries there are in words. */
export function countWord(n: number): string {
  const words = [
    'no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
    'eighteen', 'nineteen', 'twenty',
  ];
  return words[n] ?? String(n);
}

export function getCountry(slug: string, list: Country[] = COUNTRIES): Country | undefined {
  return list.find(country => country.slug === slug);
}
