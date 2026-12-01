import {
  GapNotice,
  newId,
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
import { useContentStore } from 'src/content/store';

/* Services page editor. Drives content.servicesPage and content.services on
 * the public Services page ("/services"). The services list is shared: About
 * and Home group and count the same list. */

export default function ServicesPage() {
  const { content } = useContentStore();
  const services = content.services ?? [];

  return (
    <>
      <PageHead
        title="Services page"
        subtitle="The page header, the four areas, how it works, the full list of services, Speakeasy, and the closing banner."
        previewUrl="/services"
      />

      <PublishNotice />

      <Section title="Page header" note="The heading and intro at the top of the page.">
        <Row>
          <TextField label="Title" path="servicesPage.heroTitle" />
          <TextField
            label="Highlighted words"
            path="servicesPage.heroHighlight"
            hint="Shown in gold after the title."
          />
        </Row>
        <TextAreaField label="Subtitle" path="servicesPage.heroSubtitle" rows={2} />
      </Section>

      <Section
        title="Explore by area"
        note="The block where a visitor picks an area and sees what is in it."
      >
        <TextField
          label="Title"
          path="servicesPage.explorer.title"
          hint='Says "Four areas": change the wording if you add or remove an area.'
        />
        <TextAreaField label="Lead" path="servicesPage.explorer.lead" rows={2} />
        <ObjectListField
          label="Areas"
          path="servicesPage.categories"
          noun="area"
          note="Each area is a tab. Its photo and one-line purpose are picked from words in its title (language, admission or visa, document, work or career); an area matching none of them gets a general photo."
          newItem={() => ({ id: newId('area'), title: '', items: [] as string[] })}
          titleOf={(c) => c.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaListField label="What is included" path={`${base}.items`} hint="One item per line." />
            </>
          )}
        />
      </Section>

      <Section
        title="How it works"
        note="The three stages lit as you scroll. The stage names and their text are in the page code."
      >
        <TextField label="Title" path="servicesPage.howItWorks.title" />
        <TextAreaField label="Lead" path="servicesPage.howItWorks.lead" rows={2} />
      </Section>

      <Section
        title="Every service"
        note="The full list. It shows on this page as a filterable grid, on About as the three-stage list, and on Home in the photo tiles and the service count."
      >
        <TextField
          label="Title"
          path="servicesPage.grid.title"
          hint="{count} is replaced by the number of services."
        />
        <TextAreaField label="Lead" path="servicesPage.grid.lead" rows={2} />
        <ObjectListField
          label={`Services (${services.length})`}
          path="services"
          noun="service"
          note="The stage group (Prepare, Apply, Go) and the icon are picked from words in the title, so renaming a service can move it to another group and change its icon. For example a title with IELTS, English or language goes under Prepare; admission, scholarship or SOP under Apply; everything else under Go."
          newItem={() => ({ id: newId('service'), title: '', description: '' })}
          titleOf={(s) => s.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="Description" path={`${base}.description`} rows={2} />
            </>
          )}
        />
      </Section>

      <Section
        title="Speakeasy"
        note="The navy Speakeasy block. Its figures and the trainer come from the Speakeasy section on the About page editor."
      >
        <TextField label="Title" path="servicesPage.speakeasy.title" />
        <TextAreaField label="Lead" path="servicesPage.speakeasy.lead" rows={3} />
      </Section>

      <Section title="Closing call to action" note="The gold banner at the foot of the page.">
        <TextField label="Title" path="servicesPage.ctaTitle" />
        <TextAreaField label="Subtitle" path="servicesPage.ctaSubtitle" rows={2} />
        <TextField label="Button" path="servicesPage.ctaButton" />
      </Section>

      <GapNotice>
        Still in the page code: the three photographs in the header, the photo and one-line
        purpose of each area, and the names and text of the three stages in &ldquo;How it
        works&rdquo;.
      </GapNotice>

      <SaveBar />
    </>
  );
}
