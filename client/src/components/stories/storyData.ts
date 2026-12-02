/* ====================================================================== *
 *  SUCCESS STORIES: shared helpers                                       *
 *                                                                        *
 *  The rule the whole page is built on: nobody's face is shown unless    *
 *  Study Hub owns the photograph and has the student's permission. A     *
 *  student is a monogram unless `image` points at a file this site       *
 *  serves itself (`/images/...`, or an admin upload under `/api/media/`);*
 *  a remote URL is ignored on purpose,                                   *
 *  which also keeps the page free of third-party requests.               *
 *                                                                        *
 *  The pictures beside each story are flat vector scenes recoloured into *
 *  the site's palette. A drawn figure makes no claim to be anyone.       *
 * ====================================================================== */

export type Story = {
  id: string;
  name: string;
  university: string;
  country: string;
  quote: string;
  image?: string;
  /** A photograph of the destination, shown when there is no student photo. */
  destinationImage?: string;
};

/** Pale tint plus dark ink of the same hue; every pair clears 8:1. */
const TINTS = [
  { bg: "#e8edf5", fg: "#16366b" },
  { bg: "#dcfae5", fg: "#04250e" },
  { bg: "#fdf0d5", fg: "#5c3d00" },
  { bg: "#ffedea", fg: "#831c1e" },
];

/** A stable tint per person, so the same student keeps the same colour. */
export function tintFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}

export function initials(name: string): string {
  return name
    .replace(/^(Md\.?|Mohammad|Muhammad)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Only a photograph this site serves itself is ever rendered. */
export function ownPhoto(src?: string): string | null {
  if (!src) return null;
  // /images/... ships with the site; /api/media/... is a photo uploaded in
  // the admin and served by this site's own API. Both are first-party.
  return src.startsWith("/images/") || src.startsWith("/api/media/") ? src : null;
}

const SCENES = [
  "around-the-world",
  "exam-prep",
  "at-the-airport",
  "doctors",
  "education",
  "next-adventure",
] as const;

function preferredScene(story: { university?: string; quote?: string }): string | null {
  const said = `${story.university ?? ""} ${story.quote ?? ""}`.toLowerCase();
  if (/medic|medical|health|nurs|pharmac|dental/.test(said)) return "doctors";
  if (/ielts|exam|test|language|training/.test(said)) return "exam-prep";
  return null;
}

/**
 * One scene per story, no two alike. A preference (medical, exam) is
 * honoured once and then gives way to the next unused scene, so three
 * students at one medical university do not get three identical drawings.
 */
export function scenesFor(
  stories: ReadonlyArray<{ university?: string; quote?: string }>,
): string[] {
  const taken = new Set<string>();
  return stories.map((story, i) => {
    const wanted = preferredScene(story);
    const scene =
      wanted && !taken.has(wanted)
        ? wanted
        : (SCENES.find((s) => !taken.has(s)) ?? SCENES[i % SCENES.length]);
    taken.add(scene);
    return scene;
  });
}
