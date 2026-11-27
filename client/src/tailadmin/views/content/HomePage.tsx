import {
  GapNotice,
  ItemCard,
  ObjectListField,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  TextAreaField,
  TextAreaListField,
  TextField,
} from 'src/content/fields';

/* Home page editor. Drives content.home on the public home page ("/").
 * Several Home blocks read text kept with another page (the Speakeasy block,
 * the values, mission and reasons on About; the testimonials on Success
 * stories); each section note says where to edit those. */

export default function HomePage() {
  return (
    <>
      <PageHead
        title="Home page"
        subtitle="The hero, the two headline numbers, the section headings, the how-it-works steps, and the closing banner."
        previewUrl="/"
      />

      <PublishNotice />

      <Section title="Hero" note="The first thing a visitor sees, over the globe.">
        <TextField
          label="Small heading"
          path="home.hero.badge"
          hint="The short line above the headline."
        />
        <Row>
          <TextField label="Title" path="home.hero.title" />
          <TextField
            label="Highlighted words"
            path="home.hero.titleHighlight"
            hint="Shown in gold after the title."
          />
        </Row>
        <TextAreaField label="Description" path="home.hero.description" rows={3} />
        <Row>
          <TextField label="Main button" path="home.hero.ctaButton" hint="Opens the booking form." />
          <TextField label="Second button" path="home.hero.learnMoreButton" hint="Scrolls down to the countries." />
        </Row>
        <TextAreaField
          label="Small print"
          path="home.hero.disclaimer"
          rows={2}
          hint="The line under the buttons."
        />
      </Section>

      <Section
        title="Headline numbers"
        note="The figures under the hero on Home, also shown in the Success Stories hero. The third figure on the site is the number of countries, counted from the country list, so it is not typed here."
      >
        {[0, 1].map((i) => (
          <Row key={i}>
            <TextField label={`Figure ${i + 1} number`} path={`home.hero.stats.${i}.value`} hint='For example "500+".' />
            <TextField label={`Figure ${i + 1} label`} path={`home.hero.stats.${i}.label`} />
          </Row>
        ))}
      </Section>

      <Section title="What we handle" note="The block with the three photo tiles, under the numbers.">
        <Row>
          <TextField
            label="Small heading"
            path="home.servicesSection.title"
            hint="Shown with the next box as one short line above the title."
          />
          <TextField label="Small heading, second part" path="home.servicesSection.titleHighlight" />
        </Row>
        <TextField label="Title" path="home.servicesSection.heading" />
        <TextAreaField label="Lead" path="home.servicesSection.subtitle" rows={2} />
      </Section>

      <Section title="Destinations" note="The index of countries with the photo preview.">
        <Row>
          <TextField
            label="Title"
            path="home.destinationsSection.title"
            hint="Shown with the next box as one title."
          />
          <TextField label="Title, last words" path="home.destinationsSection.titleHighlight" />
        </Row>
        <TextAreaField label="Lead" path="home.destinationsSection.subtitle" rows={2} />
      </Section>

      <Section
        title="Speakeasy band"
        note="The navy Speakeasy block. Its figures, the four papers and the trainer come from the Speakeasy section on the About page editor."
      >
        <TextField label="Title" path="home.speakeasyBand.title" />
        <TextAreaField label="Lead" path="home.speakeasyBand.lead" rows={3} />
      </Section>

      <Section
        title="How it works"
        note="The steps down the gold line that fills as you scroll."
      >
        <TextField label="Small heading" path="home.journey.eyebrow" />
        <TextField label="Title" path="home.journey.title" />
        <TextAreaField label="Lead" path="home.journey.lead" rows={3} />
        <ObjectListField
          label="Steps"
          path="home.journey.steps"
          noun="step"
          note="Numbered in this order. The icons are given out by position."
          newItem={() => ({ title: '', body: '', items: [] as string[] })}
          titleOf={(s) => s.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="Text" path={`${base}.body`} rows={3} />
              <TextAreaListField label="Bullet points" path={`${base}.items`} hint="One per line." />
            </>
          )}
        />
      </Section>

      <Section
        title="Kept on other pages"
        note="These Home blocks show text you edit elsewhere, so one change updates every page that uses it."
      >
        <ItemCard>
          <p className="text-sm">
            <strong>Why us</strong>, <strong>Our mission</strong> and the <strong>values</strong>:
            the About page editor.
          </p>
          <p className="text-sm">
            <strong>Students</strong> (the quote carousel and where students landed): the Success
            stories editor.
          </p>
          <p className="text-sm">
            <strong>Phone, email, address and opening hours</strong> in the contact block: the
            Contact page editor and Settings.
          </p>
        </ItemCard>
      </Section>

      <Section title="Closing call to action" note="The gold banner near the foot of the page.">
        <TextField label="Title" path="home.ctaSection.title" />
        <TextAreaField label="Subtitle" path="home.ctaSection.subtitle" rows={2} />
        <TextField label="Button" path="home.ctaSection.buttonText" />
      </Section>

      <Section title="Contact block" note="The four contact cells under the gold banner.">
        <TextField label="Title" path="home.visit.title" />
        <TextAreaField label="Lead" path="home.visit.lead" rows={2} />
      </Section>

      <GapNotice>
        Still in the page code: the three photo tiles in &ldquo;What we handle&rdquo; (their
        titles, text and photos), the country photos and intakes in the destination index (from
        the country list), and four sections that stay hidden until there is real content for
        them (visa success rates, recognitions, events, partner universities).
      </GapNotice>

      <SaveBar />
    </>
  );
}
