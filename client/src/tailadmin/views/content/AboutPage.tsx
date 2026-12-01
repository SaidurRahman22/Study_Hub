import { Label } from 'src/components/ui/label';
import {
  GapNotice,
  ImageField,
  ItemCard,
  newId,
  ObjectListField,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  StringListField,
  TextAreaField,
  TextAreaListField,
  TextField,
} from 'src/content/fields';
import { useContentStore } from 'src/content/store';

/* About page editor. Drives content.about on the public About page ("/about").
 * Several blocks here are shared: the Speakeasy block also shows on Home,
 * Services and IELTS; the values, mission and "why choose us" list also show
 * on Home. Each section note says where its text appears. */

/** A small heading inside a section, to group related fields. */
function Group({ children }: { children: string }) {
  return <p className="text-sm font-semibold text-foreground">{children}</p>;
}

export default function AboutPage() {
  const { content } = useContentStore();
  const skills = content.about?.speakeasy?.skills ?? [];

  return (
    <>
      <PageHead
        title="About page"
        subtitle="The hero, Speakeasy, the team, the partners, the values, the reasons to choose the office, and the closing banner."
        previewUrl="/about"
      />

      <PublishNotice />

      <Section title="Hero" note="The heading and intro at the top of the About page.">
        <Row>
          <TextField label="Title" path="about.hero.title" />
          <TextField
            label="Highlighted words"
            path="about.hero.titleHighlight"
            hint="Shown in the brand colour after the title."
          />
        </Row>
        <TextAreaField label="Subtitle" path="about.hero.subtitle" rows={3} />
      </Section>

      <Section
        title="Speakeasy (IELTS and English centre)"
        note="The block straight after the hero on About. The same text also shows on the Home page (the navy Speakeasy band), the Services page and the IELTS page, so a change here changes all four."
      >
        <TextField
          label="Small heading"
          path="about.speakeasy.eyebrow"
          hint="The short line above the title, on About."
        />
        <TextField label="Title" path="about.speakeasy.title" hint="About page only." />
        <TextAreaField label="Lead" path="about.speakeasy.lead" rows={3} hint="The larger first paragraph, About page." />
        <TextAreaField label="Body" path="about.speakeasy.body" rows={3} hint="The second paragraph, About page." />
        <TextAreaListField
          label="Courses"
          path="about.speakeasy.courses"
          hint="One course per line. Shown as small tags on About."
        />
        <ObjectListField
          label="Figures"
          path="about.speakeasy.facts"
          noun="figure"
          note="The course in numbers. About shows them all, the Home band shows the first four, the Services page the first three. The IELTS page has its own Course at a glance numbers (IELTS page editor): change both together."
          newItem={() => ({ value: '', label: '' })}
          titleOf={(f) => [f.value, f.label].filter(Boolean).join(' ')}
          render={(base) => (
            <Row>
              <TextField label="Number" path={`${base}.value`} hint='For example "12" or "500+".' />
              <TextField label="What it counts" path={`${base}.label`} />
            </Row>
          )}
        />

        <Group>The four test papers</Group>
        <p className="text-xs text-muted-foreground -mt-3">
          Shown as tabs on About, as tiles on the Home band, and in the paper
          explorer on the IELTS page. The paper names are fixed because the site
          matches its icons and timings on them.
        </p>
        {skills.map((s, i) => (
          <ItemCard key={s.name}>
            <div>
              <Label>Paper</Label>
              <p className="mt-1 text-sm font-medium text-foreground">{s.name}</p>
            </div>
            <TextAreaField
              label="Summary"
              path={`about.speakeasy.skills.${i}.summary`}
              rows={2}
            />
            <StringListField
              label="How it is practised"
              path={`about.speakeasy.skills.${i}.points`}
              noun="point"
              hint="The bullet points under the summary, on About and IELTS."
            />
          </ItemCard>
        ))}

        <Group>The trainer</Group>
        <Row>
          <TextField label="Name" path="about.speakeasy.trainer.name" />
          <TextField label="Job title" path="about.speakeasy.trainer.role" />
        </Row>
        <ImageField
          label="Portrait"
          path="about.speakeasy.trainer.photo"
          ratio="4 / 5"
          hint="The tall portrait on the About, Services and IELTS pages. Upload a portrait (taller than wide)."
        />
        <ImageField
          label="Small round photo"
          path="about.speakeasy.trainer.thumb"
          ratio="1 / 1"
          hint="The small face beside the trainer's name on the Home page. A square crop of the face works best. Leave empty to use the portrait."
        />
        <TextAreaField label="Bio" path="about.speakeasy.trainer.bio" rows={4} />
        <TextAreaListField
          label="Teaches"
          path="about.speakeasy.trainer.teaches"
          hint="One subject per line. Shown as tags under the bio."
        />
      </Section>

      <Section
        title="Meet our team"
        note="The team block on About: the founder first, then the member cards. The trainer above also appears here as a member, so a change to his name or photo goes in both places."
      >
        <TextField label="Small heading" path="about.team.eyebrow" />
        <TextField label="Title" path="about.team.title" />
        <TextAreaField label="Lead" path="about.team.lead" rows={2} />

        <Group>The founder</Group>
        <Row>
          <TextField label="Name" path="about.team.ceo.name" />
          <TextField label="Job title" path="about.team.ceo.role" />
        </Row>
        <ImageField label="Portrait" path="about.team.ceo.photo" ratio="4 / 5" />
        <TextAreaField label="Quote" path="about.team.ceo.quote" rows={2} />
        <TextAreaField label="Bio" path="about.team.ceo.bio" rows={4} />

        <ObjectListField
          label="Team members"
          path="about.team.members"
          noun="member"
          note="The cards under the founder, in this order. One or two members show as wide cards, photo beside the words; three or more as a row of portrait cards."
          newItem={() => ({ name: '', role: '', photo: '', bio: '' })}
          titleOf={(m) => [m.name, m.role].filter(Boolean).join(', ')}
          render={(base) => (
            <>
              <Row>
                <TextField label="Name" path={`${base}.name`} />
                <TextField label="Job title" path={`${base}.role`} />
              </Row>
              <ImageField label="Portrait" path={`${base}.photo`} ratio="4 / 5" />
              <TextAreaField label="Bio" path={`${base}.bio`} rows={3} />
            </>
          )}
        />
      </Section>

      <Section
        title="Our partners"
        note="The two scrolling rows of partner tiles on About. Only name a university or school here once there is a real agreement with it."
      >
        <TextField label="Small heading" path="about.partners.eyebrow" />
        <TextField label="Title" path="about.partners.title" />
        <TextAreaField label="Lead" path="about.partners.lead" rows={2} />
        <ObjectListField
          label="Partners"
          path="about.partners.items"
          noun="partner"
          newItem={() => ({ name: '', country: '', mark: '', logo: '', url: '' })}
          titleOf={(p) => [p.name, p.country].filter(Boolean).join(', ')}
          render={(base) => (
            <>
              <Row>
                <TextField label="Name" path={`${base}.name`} />
                <TextField label="Country" path={`${base}.country`} />
              </Row>
              <Row>
                <TextField
                  label="Monogram"
                  path={`${base}.mark`}
                  hint="Two or three letters, drawn as a crest when there is no logo."
                />
                <TextField
                  label="Website (optional)"
                  path={`${base}.url`}
                  placeholder="https://"
                />
              </Row>
              <ImageField
                label="Logo (optional)"
                path={`${base}.logo`}
                  fit="contain"
                ratio="3 / 2"
                hint="Shown instead of the monogram. A logo on a transparent background (PNG) looks best; uploads keep the transparency."
              />
            </>
          )}
        />
      </Section>

      <Section
        title="Featured partners"
        note="Real companies the office works with, shown as large cards at the top of Our partners. With at least one here, the partner tiles above drop to one quieter row, headed by the Small heading and Lead. With the list empty, the section is unchanged."
      >
        <TextAreaField
          label="Line beside the title (featured partners only)"
          path="about.partners.featuredLead"
          rows={2}
          hint="Shown only when there is at least one featured partner. Leave empty for none."
        />
        <ObjectListField
          label="Featured partners"
          path="about.partners.featured"
          noun="featured partner"
          newItem={() => ({
            name: '',
            role: '',
            url: '',
            blurb: '',
            logo: '',
            logoOnDark: '',
            brandColor: '',
          })}
          titleOf={(p) => [p.name, p.role].filter(Boolean).join(', ')}
          render={(base) => (
            <>
              <Row>
                <TextField label="Name" path={`${base}.name`} />
                <TextField
                  label="Role"
                  path={`${base}.role`}
                  placeholder="Technical partner"
                  hint="The label on the card, e.g. Technical partner, IELTS training partner."
                />
              </Row>
              <Row>
                <TextField
                  label="Website"
                  path={`${base}.url`}
                  placeholder="https://"
                />
                <TextField
                  label="Brand colour (optional)"
                  path={`${base}.brandColor`}
                  placeholder="#RRGGBB"
                  hint="Tints the soft light behind the logo. Leave empty for gold."
                />
              </Row>
              <TextAreaField label="Blurb" path={`${base}.blurb`} rows={3} />
              <Row>
                <ImageField
                  label="Logo"
                  path={`${base}.logo`}
                  fit="contain"
                  ratio="3 / 2"
                  hint="Dark ink on a transparent background (SVG or PNG). Used if there is no light version."
                />
                <ImageField
                  label="Logo on dark"
                  path={`${base}.logoOnDark`}
                  fit="contain"
                  ratio="3 / 2"
                  hint="A light version for dark backgrounds: the card shows the logo on navy."
                />
              </Row>
            </>
          )}
        />
      </Section>

      <Section
        title="Our services"
        note="The block that lists the services in three stages on About. The services themselves are edited on the Services page."
      >
        <TextField label="Small heading" path="about.servicesJourney.eyebrow" />
        <TextField label="Title" path="about.servicesJourney.title" />
        <TextAreaField
          label="Lead"
          path="about.servicesJourney.lead"
          rows={3}
          hint="{count} is replaced by the number of services."
        />
      </Section>

      <Section
        title="Values"
        note="Shown as a row of cards on About, and on the Home page under the mission."
      >
        <TextField label="Heading on About" path="about.valuesTitle" />
        <ObjectListField
          label="Values"
          path="about.values"
          noun="value"
          newItem={() => ({ id: newId('value'), title: '', description: '' })}
          titleOf={(v) => v.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="Description" path={`${base}.description`} rows={2} />
            </>
          )}
        />
      </Section>

      <Section
        title="Mission"
        note="The navy 'Our mission' card on the Home page: a short headline, then the promises as numbered steps joined by a gold line."
      >
        <TextField
          label="Headline"
          path="about.missionHeadline"
          hint="Keep it to 6 to 10 words. The last few words get the gold underline automatically."
        />
        <ObjectListField
          label="Steps"
          path="about.missionPillars"
          noun="step"
          note="2 to 4 steps work best; 3 is the design. Each is a short title and one line."
          newItem={() => ({ title: '', body: '' })}
          titleOf={(p) => String(p.title || '')}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="One line" path={`${base}.body`} rows={2} />
            </>
          )}
        />
        <TextAreaField
          label="Full mission sentence (for reference)"
          path="about.mission"
          rows={3}
          hint="Not shown on the site any more; kept as the long form of the headline and steps above."
        />
      </Section>

      <Section
        title="Why choose us"
        note="The numbered reasons on the Home page and the cards beside the passport photo on About."
      >
        <Row>
          <TextField label="Title" path="about.whyChooseTitle" />
          <TextField
            label="Highlighted words"
            path="about.whyChooseHighlight"
            hint="Shown after the title, on both pages."
          />
        </Row>
        <ObjectListField
          label="Reasons"
          path="about.whyChooseUs"
          noun="reason"
          newItem={() => ({ id: newId('reason'), title: '', description: '', aboutDescription: '' })}
          titleOf={(r) => r.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField
                label="Description"
                path={`${base}.description`}
                rows={2}
                hint="Shown on the Home page, and on About when the box below is empty."
              />
              <TextAreaField
                label="Longer description for About (optional)"
                path={`${base}.aboutDescription`}
                rows={2}
                hint="Only the About page. Leave empty to show the description above on both pages."
              />
            </>
          )}
        />
      </Section>

      <Section
        title="Where our students go"
        note="The grid of destination cards on About. The countries come from the country list, not from here."
      >
        <TextField label="Title" path="about.whereStudentsGo.title" />
      </Section>

      <Section
        title="Visit us (route map)"
        note="The block with the animated map from the office to the destinations. The address, hours and phone come from the Contact page and site settings."
      >
        <TextField label="Title" path="about.officeMap.title" />
        <TextAreaField
          label="Lead"
          path="about.officeMap.lead"
          rows={3}
          hint="{count} is replaced by the number of destinations on the map."
        />
      </Section>

      <Section title="Closing call to action" note="The gold banner at the foot of the About page.">
        <TextField label="Title" path="about.ctaTitle" />
        <TextAreaField label="Subtitle" path="about.ctaSubtitle" rows={2} />
        <TextField label="Button" path="about.ctaButton" />
      </Section>

      <GapNotice>
        A few things on the About page stay in the page code: the small line above the hero
        title (built from the site name in Settings), the hero photographs, the passport
        photograph beside &ldquo;Why choose us&rdquo;, and the destination photographs.
      </GapNotice>

      <SaveBar />
    </>
  );
}
