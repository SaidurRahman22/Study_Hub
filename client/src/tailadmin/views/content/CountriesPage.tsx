import { useState } from 'react';
import {
  ImageField,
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

/* Countries editor, drives content.countries: every fact on the ten country
 * guides ("/destinations/<country>") and on the Destinations page's finder,
 * comparison and postcards (costs, intakes, language, universities, visa
 * and work rules...). One country at a time. The web address of each guide
 * (its slug) is fixed. Below the country, the words every guide shares
 * (content.countryPage). */

type Country = { slug: string; name: string; flag?: string };

export default function CountriesPage() {
  const { read } = useContentStore();
  const list = ((read('countries') as Country[]) ?? []).filter(Boolean);
  const [index, setIndex] = useState(0);
  const i = Math.min(index, Math.max(0, list.length - 1));
  const current = list[i];
  const base = `countries.${i}`;

  return (
    <>
      <PageHead
        title="Countries"
        subtitle="The facts on each country guide and on the Destinations page: costs, intakes, universities, visa and work rules."
        previewUrl={current ? `/destinations/${current.slug}` : '/destinations'}
      />
      <PublishNotice />

      <Section
        title="Choose a country"
        note="Each country has its own guide page, and its facts also feed the finder, the comparison table and the postcards on the Destinations page."
      >
        <div role="tablist" aria-label="Countries" className="flex flex-wrap gap-2">
          {list.map((c, n) => (
            <Button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={n === i}
              variant={n === i ? 'default' : 'outline'}
              size="sm"
              onClick={() => setIndex(n)}
            >
              {c.name || c.slug}
            </Button>
          ))}
        </div>
      </Section>

      {current && (
        <div key={current.slug}>
          <Section title={`${current.name || current.slug}: the basics`}>
            <div>
              <Label>Web address</Label>
              <p className="mt-2 rounded-md border border-ld bg-muted px-3 py-2 font-mono text-sm">
                /destinations/{current.slug}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Fixed: search engines and links already point here.
              </p>
            </div>
            <TextField
              label="Name"
              path={`${base}.name`}
              hint="Used in headings (Study in ...), the menus, the comparison table and the Book a consultation form."
            />
            <Row>
              <TextField label="Capital" path={`${base}.capital`} hint="In the overview and on the hero photo." />
              <TextField
                label="Taught in"
                path={`${base}.language`}
                hint='Start with "English" if English is a main teaching language: the finder sorts countries by that first word.'
              />
            </Row>
            <TextField
              label="Tagline"
              path={`${base}.tagline`}
              hint="One short line, about 60 characters. Above the heading on the guide, and on the country cards."
            />
            <TextField
              label="Intakes"
              path={`${base}.intakes`}
              hint='Name the months in full, e.g. "January and September": the intake calendar and the finder read the month names from this.'
            />
          </Section>

          <Section title="Photos" note="The country's photograph on its guide, and the tall crop of it on the cards.">
            <ImageField
              label="Main photo (wide)"
              path={`${base}.photo`}
              ratio="16 / 9"
              hint="The guide's hero and the comparison table. A wide landscape photo, at least 1600 by 900."
            />
            <ImageField
              label="Card photo (tall)"
              path={`${base}.cardPhoto`}
              ratio="4 / 5"
              hint="The country cards on the Destinations page and under Other study destinations on each guide. A tall crop, about 440 by 550."
            />
          </Section>

          <Section title="Overview and student life">
            <TextAreaField
              label="Summary"
              path={`${base}.summary`}
              rows={5}
              hint="Under Studying in ... at a glance. Its first sentence is also the intro in the guide's hero."
            />
            <TextAreaField
              label="How the education system works"
              path={`${base}.educationSystem`}
              rows={5}
            />
            <TextAreaField label="Life as a student" path={`${base}.culture`} rows={5} />
            <StringListField
              label="Why students choose it"
              path={`${base}.benefits`}
              noun="reason"
              multiline
              hint="The ticked list under Student life."
            />
          </Section>

          <Section
            title="Costs"
            note="Indicative bands for one year of undergraduate study, in the country's own currency. Shown on the guide, the cards and the comparison table."
          >
            <TextField
              label="Currency"
              path={`${base}.cost.currency`}
              hint="The three-letter code, e.g. AUD, GBP, JPY. A code the browser does not know still shows, as the code before the amount (XYZ 1,000)."
            />
            <Row>
              <NumberField label="Tuition a year, from" path={`${base}.cost.tuitionLow`} />
              <NumberField label="Tuition a year, up to" path={`${base}.cost.tuitionHigh`} />
            </Row>
            <Row>
              <NumberField label="Living costs a year, from" path={`${base}.cost.livingLow`} />
              <NumberField label="Living costs a year, up to" path={`${base}.cost.livingHigh`} />
            </Row>
            <TextAreaField
              label="Read this before you budget"
              path={`${base}.cost.note`}
              rows={5}
              hint="The note under the cost bars: what the range covers and what moves it."
            />
          </Section>

          <Section title="Universities" note="The institutions named on the guide, for information only.">
            <ObjectListField<{ name: string; city: string; note?: string }>
              label="Universities"
              path={`${base}.universities`}
              noun="university"
              newItem={() => ({ name: '', city: '', note: '' })}
              titleOf={(u) => (u.city ? `${u.name}, ${u.city}` : u.name)}
              render={(ub) => (
                <>
                  <Row>
                    <TextField label="Name" path={`${ub}.name`} />
                    <TextField label="City" path={`${ub}.city`} />
                  </Row>
                  <TextField label="One line about it (optional)" path={`${ub}.note`} />
                </>
              )}
            />
          </Section>

          <Section title="Visa, work and staying on">
            <StringListField
              label="Visa and work rules"
              path={`${base}.opportunities`}
              noun="rule"
              multiline
              hint="The numbered list under Student visa, work rights and staying on. Rules change often: date or source a figure where you can."
            />
            <TextAreaField
              label="Where graduates find work"
              path={`${base}.economy`}
              rows={4}
              hint="The dark card under the visa rules."
            />
          </Section>
        </div>
      )}

      <Section
        title="Every country guide"
        note={'Words every guide shares. {country} is replaced with the country name, so "Thinking about {country}?" reads "Thinking about Canada?".'}
      >
        <TextAreaField
          label="Note under the universities"
          path="countryPage.universitiesNote"
          rows={2}
        />
        <TextAreaField
          label="Note above the visa rules"
          path="countryPage.visaNote"
          rows={3}
        />
        <ObjectListField<{ title: string; body: string }>
          label="Your next step (the steps)"
          path="countryPage.nextSteps"
          noun="step"
          newItem={() => ({ title: '', body: '' })}
          titleOf={(s) => s.title}
          render={(sb) => (
            <>
              <TextField label="Title" path={`${sb}.title`} />
              <TextAreaField label="Line" path={`${sb}.body`} rows={2} />
            </>
          )}
        />
        <TextField label="Closing banner title" path="countryPage.ctaTitle" />
        <TextAreaField label="Closing banner line" path="countryPage.ctaSubtitle" rows={2} />
      </Section>

      <SaveBar />
    </>
  );
}

/** A whole number, stored as a number (the cost bars do arithmetic on it). */
function NumberField({ label, path }: { label: string; path: string }) {
  const { read, update } = useContentStore();
  const value = read(path);
  return (
    <div>
      <Label htmlFor={path}>{label}</Label>
      <Input
        id={path}
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        className="mt-2"
        value={value === undefined || value === null ? '' : String(value)}
        onChange={(e) => update(path, e.target.value === '' ? '' : Number(e.target.value))}
      />
    </div>
  );
}
