import { Link } from 'react-router';
import {
  ObjectListField,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  TextAreaField,
  TextField,
} from 'src/content/fields';

/* Destinations page editor. Drives content.destinationsPage on the public
 * Destinations page ("/destinations"): the header, the finder and
 * comparison headings, the "choosing a country" cards and the closing
 * banner. The countries themselves (every fee, intake and rule on the
 * cards, the finder, the comparison and each country guide) are edited on
 * the Countries page. */

export default function DestinationsPage() {
  return (
    <>
      <PageHead
        title="Destinations page"
        subtitle="The page header, the finder and comparison headings, the reasons cards and the closing banner."
        previewUrl="/destinations"
      />
      <PublishNotice />

      <Section
        title="Where the country facts are"
        note="Fees, intakes, languages, universities, visa rules and photos for each country are edited under Website content > Countries. They feed the postcards, the finder and the comparison on this page, and each country guide."
      >
        <p className="text-sm">
          <Link to="/pages/countries" className="text-primary hover:underline">
            Open the Countries editor
          </Link>
        </p>
      </Section>

      <Section title="Page header" note="The heading and intro at the top of the page.">
        <Row>
          <TextField label="Title" path="destinationsPage.heroTitle" />
          <TextField label="Highlighted word" path="destinationsPage.heroHighlight" />
        </Row>
        <TextAreaField label="Subtitle" path="destinationsPage.heroSubtitle" rows={2} />
      </Section>

      <Section title="Find a country" note="The month and language finder below the header.">
        <TextField label="Title" path="destinationsPage.finder.title" />
        <TextAreaField label="Intro" path="destinationsPage.finder.lead" rows={2} />
        <TextAreaField
          label="Note under the cards"
          path="destinationsPage.finder.disclaimer"
          rows={2}
          hint="The small print about indicative fees."
        />
      </Section>

      <Section title="Compare two countries" note="The side by side table.">
        <TextField label="Title" path="destinationsPage.compare.title" />
        <TextAreaField
          label="Intro"
          path="destinationsPage.compare.lead"
          rows={2}
          hint="{count} is replaced with the number of countries in words, e.g. ten."
        />
      </Section>

      <Section title="Choosing a country" note="The heading and the cards under it.">
        <Row>
          <TextField label="Title" path="destinationsPage.whyTitle" />
          <TextField label="Highlighted word" path="destinationsPage.whyHighlight" />
        </Row>
        <ObjectListField<{ id: string; title: string; description: string }>
          label="Cards"
          path="destinationsPage.whyCards"
          noun="card"
          note="Each card gets the next of three icons: a globe, people, a briefcase."
          newItem={() => ({ id: String(Date.now()), title: '', description: '' })}
          titleOf={(c) => c.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="Description" path={`${base}.description`} rows={2} />
            </>
          )}
        />
      </Section>

      <Section title="Closing call to action" note="The gold banner near the foot of the page.">
        <TextField label="Title" path="destinationsPage.ctaTitle" />
        <TextAreaField label="Subtitle" path="destinationsPage.ctaSubtitle" rows={2} />
        <TextField label="Button" path="destinationsPage.ctaButton" />
      </Section>

      <SaveBar />
    </>
  );
}
