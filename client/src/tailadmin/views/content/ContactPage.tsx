import {
  ObjectListField,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  StringListField,
  TextAreaField,
  TextField,
} from 'src/content/fields';
import { useContentStore } from 'src/content/store';
import { Button } from 'src/components/ui/button';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';

/* Contact page editor. Drives content.contact on the public Contact page
 * ("/contact"): the header, the contact details, the opening hours (the
 * days and times that drive the live open/closed badge), the form's words,
 * the visit and "before you come in" sections, the map and the closing
 * banner. */

/** Office week order, Saturday first, with the stored three-letter key. */
const WEEK: { key: string; label: string }[] = [
  { key: 'Sat', label: 'Saturday' },
  { key: 'Sun', label: 'Sunday' },
  { key: 'Mon', label: 'Monday' },
  { key: 'Tue', label: 'Tuesday' },
  { key: 'Wed', label: 'Wednesday' },
  { key: 'Thu', label: 'Thursday' },
  { key: 'Fri', label: 'Friday' },
];

export default function ContactPage() {
  return (
    <>
      <PageHead
        title="Contact page"
        subtitle="The header, the contact details, the opening hours, the form, the visit section, the map and the closing banner."
        previewUrl="/contact"
      />
      <PublishNotice />

      <Section title="Header" note="The heading and intro at the top of the page.">
        <Row>
          <TextField label="Title" path="contact.hero.title" />
          <TextField label="Highlighted word" path="contact.hero.titleHighlight" />
        </Row>
        <TextAreaField label="Subtitle" path="contact.hero.subtitle" rows={2} />
      </Section>

      <Section
        title="Contact details"
        note="The phone numbers, email and address are set once in Settings and used everywhere on the site, this page included."
      >
        <TextField
          label="Reply time"
          path="contact.responseTime"
          hint='How soon a visitor hears back, as it reads after "Reply" or "get back to you", e.g. "within one working day". Shown on the email card, under the photo, in the form, and in the Book a consultation window on every page.'
        />
      </Section>

      <Section
        title="Opening hours"
        note="The days and times drive the live Open now / Closed now badge, the week strip beside the map, the note under the photo, and the opening hours Google shows. Times are Bangladesh time."
      >
        <ScheduleField />
        <TextField
          label="Hours, as a sentence"
          path="contact.hours"
          hint="The sentence visitors read beside the map (and on the Home and About pages). Keep it in agreement with the days and times above."
        />
      </Section>

      <Section title="Send a message" note="The form in the middle of the page, and the steps beside it.">
        <TextField label="Title" path="contact.form.title" />
        <TextAreaField label="Intro" path="contact.form.lead" rows={2} />
        <StringListField
          label="After you send it (steps)"
          path="contact.form.steps"
          noun="step"
          multiline
          hint="{responseTime} is replaced with the reply time above."
        />
        <ObjectListField<{ value: string; label: string }>
          label="What is it about? (topics)"
          path="contact.form.subjects"
          noun="topic"
          note="The buttons a visitor picks a topic with. The label is what they read; the stored name is what your enquiry list shows, so change it only if you mean to."
          newItem={() => ({ value: '', label: '' })}
          titleOf={(s) => s.label || s.value}
          render={(base) => (
            <Row>
              <TextField label="Label on the button" path={`${base}.label`} />
              <TextField label="Stored name" path={`${base}.value`} hint="Shown in the admin's enquiry list." />
            </Row>
          )}
        />
      </Section>

      <Section title="Visit us" note="The heading over the map and opening hours.">
        <TextField label="Title" path="contact.visit.title" />
        <TextAreaField label="Intro" path="contact.visit.lead" rows={2} />
      </Section>

      <Section title="Before you come in" note="The list of things to bring, beside the photo of two students.">
        <TextField label="Title" path="contact.prepare.title" />
        <TextAreaField label="Intro" path="contact.prepare.lead" rows={2} />
        <ObjectListField<{ title: string; body: string }>
          label="Things to bring"
          path="contact.prepare.items"
          noun="item"
          note="Each item gets the next of four icons: a cap, a document, a wallet, a speech bubble."
          newItem={() => ({ title: '', body: '' })}
          titleOf={(it) => it.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="Line" path={`${base}.body`} rows={2} />
            </>
          )}
        />
      </Section>

      <Section title="Map" note="The embedded map and the directions link.">
        <TextField
          label="Map embed URL"
          path="contact.mapEmbedUrl"
          hint="The src of the Google Maps embed iframe. If it is not a real Google Maps embed, the map is drawn from the address instead."
        />
        <TextField
          label="Directions URL"
          path="contact.mapDirectionsUrl"
          hint="Where the Get directions button points."
        />
      </Section>

      <Section title="Closing call to action" note="The banner near the foot of the page.">
        <TextField label="Title" path="contact.ctaTitle" />
        <TextAreaField label="Subtitle" path="contact.ctaSubtitle" rows={2} />
        <TextField label="Button" path="contact.ctaButton" />
      </Section>

      <SaveBar />
    </>
  );
}

/** Day toggles and the opening and closing times, bound to
 *  content.contact.schedule. */
function ScheduleField() {
  const { read, update } = useContentStore();
  const days = (read('contact.schedule.openDays') as string[]) ?? [];
  const opens = (read('contact.schedule.opens') as string) ?? '';
  const closes = (read('contact.schedule.closes') as string) ?? '';

  const toggle = (key: string) => {
    const on = new Set(days);
    if (on.has(key)) on.delete(key);
    else on.add(key);
    // stored in office-week order, whatever order they were clicked in
    update('contact.schedule.openDays', WEEK.map((d) => d.key).filter((k) => on.has(k)));
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Label>Open on</Label>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Days the office opens">
          {WEEK.map((d) => {
            const on = days.includes(d.key);
            return (
              <Button
                key={d.key}
                type="button"
                size="sm"
                variant={on ? 'default' : 'outline'}
                aria-pressed={on}
                onClick={() => toggle(d.key)}
              >
                {d.label}
              </Button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Filled in means open. {days.length === 0 && 'No day is selected: the badge would always say Closed.'}
        </p>
      </div>
      <Row>
        <div>
          <Label htmlFor="contact.schedule.opens">Opens at</Label>
          <Input
            id="contact.schedule.opens"
            type="time"
            className="mt-2"
            value={opens}
            onChange={(e) => update('contact.schedule.opens', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="contact.schedule.closes">Closes at</Label>
          <Input
            id="contact.schedule.closes"
            type="time"
            className="mt-2"
            value={closes}
            onChange={(e) => update('contact.schedule.closes', e.target.value)}
          />
        </div>
      </Row>
    </div>
  );
}
