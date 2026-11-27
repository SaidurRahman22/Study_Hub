import type { ComponentType } from "react";
import {
  Award,
  BookOpen,
  BookOpenCheck,
  BriefcaseBusiness,
  CircleCheck,
  FilePen,
  Landmark,
  Languages,
  MessagesSquare,
  Plane,
  School,
  Sparkles,
  Stamp,
} from "lucide-react";

/* ====================================================================== *
 *  HOW A SERVICE IS CLASSIFIED, IN ONE PLACE                             *
 *                                                                        *
 *  The About page's journey and the Services page both sort the CMS      *
 *  services into the same three stages and give them the same icons.     *
 *  They read from here so the two pages cannot drift into disagreeing    *
 *  about where "Bank Support" belongs.                                   *
 *                                                                        *
 *  Everything matches on the TITLE, not the id, so a service the office  *
 *  adds or renames in the admin is placed and iconed by itself. Anything *
 *  that matches nothing falls into the last stage rather than vanishing. *
 * ====================================================================== */

export type StageKey = "prepare" | "apply" | "go";

const PREPARE = /ielts|english|japanese|language|jlpt/i;
const APPLY = /admission|scholarship|sop|moi|statement|motivation|profile|application/i;

export function stageOf(title: string): StageKey {
  if (PREPARE.test(title)) return "prepare";
  if (APPLY.test(title)) return "apply";
  return "go";
}

/** Speakeasy is the in-house IELTS and English centre. Japanese is NOT
 *  matched: nothing published says the centre teaches it. */
export const AT_SPEAKEASY = /\b(ielts|english)\b/i;
export const taughtAtSpeakeasy = (text: string) => AT_SPEAKEASY.test(text);

type Icon = ComponentType<{ size?: number; "aria-hidden"?: boolean | "true" }>;

const ICONS: [RegExp, Icon][] = [
  [/basic/i, BookOpen],
  [/ielts/i, BookOpenCheck],
  [/kids/i, Sparkles],
  [/spoken|english/i, MessagesSquare],
  [/japanese|jlpt/i, Languages],
  [/admission/i, School],
  [/scholarship/i, Award],
  [/sop|moi|statement|motivation/i, FilePen],
  [/bank|financ/i, Landmark],
  [/job|work|career/i, BriefcaseBusiness],
  [/ssw|titp/i, Plane],
  [/visa/i, Stamp],
];

/** An icon for each kind of service, by keyword; a check mark otherwise. */
export const iconFor = (title: string): Icon =>
  ICONS.find(([re]) => re.test(title))?.[1] ?? CircleCheck;
