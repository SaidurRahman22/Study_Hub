/* Shapes of the three About-page blocks held in content/site-content.json
 * under `about.speakeasy`, `about.team` and `about.partners`. Written out
 * here, rather than inferred from the JSON, so a component can be read on
 * its own and an editor can see which fields are optional. */

export type Person = {
  name: string;
  role: string;
  /** Public path to the JPEG; the AVIF beside it is picked up by <Picture>. */
  photo: string;
  bio: string;
};

export type SpeakeasySkill = {
  name: string;
  summary: string;
  points: string[];
};

export type SpeakeasyContent = {
  eyebrow: string;
  title: string;
  lead: string;
  body: string;
  courses: string[];
  facts: { value: string; label: string }[];
  skills: SpeakeasySkill[];
  /** `thumb` is the small round face on the Home page band; when empty,
   *  the portrait `photo` is used there instead. */
  trainer: Person & { teaches: string[]; thumb?: string };
};

export type TeamContent = {
  eyebrow: string;
  title: string;
  lead: string;
  ceo: Person & { quote: string };
  members: Person[];
};

export type Partner = {
  name: string;
  country: string;
  /** Short monogram for the drawn crest, used when there is no logo. */
  mark: string;
  /** Public path to a real logo. When empty, a crest is drawn instead. */
  logo?: string;
  url?: string;
};

export type PartnersContent = {
  eyebrow: string;
  title: string;
  lead: string;
  items: Partner[];
};
