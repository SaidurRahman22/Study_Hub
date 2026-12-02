import {
  ImageField,
  newId,
  ObjectListField,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  TextAreaField,
  TextField,
} from 'src/content/fields';

/* Success stories page editor. Drives content.successPage and
 * content.successStories on the public page ("/success-stories"). The
 * stories and the short testimonials also show on the Home page. */

export default function SuccessPage() {
  return (
    <>
      <PageHead
        title="Success stories page"
        subtitle="The page header, the visa day photos, the student stories, the short testimonials, where the students went, and the closing banner."
        previewUrl="/success-stories"
      />

      <PublishNotice />

      <Section title="Page header" note="The heading and intro at the top of the page.">
        <Row>
          <TextField label="Title" path="successPage.heroTitle" />
          <TextField
            label="Highlighted words"
            path="successPage.heroHighlight"
            hint="Shown in gold after the title."
          />
        </Row>
        <TextAreaField label="Subtitle" path="successPage.heroSubtitle" rows={2} />
      </Section>

      <Section
        title="Visa day photos"
        note="The office's own photos of students with their visa or offer, straight under the page header. The first photo is shown large; the rest fill in around it, and the last one or two may be widened to finish the row, so put a landscape photo last. Visitors can filter by country, so spell the country as in the country list. Only add a photo the office owns and the student has agreed to."
      >
        <TextField label="Title" path="successPage.visaWall.title" />
        <TextAreaField label="Lead" path="successPage.visaWall.lead" rows={2} />
        <ObjectListField
          label="Photos"
          path="successPage.visaWall.items"
          noun="photo"
          newItem={() => ({ id: newId('visa'), image: '', name: '', country: '', caption: '' })}
          titleOf={(p) => [p.name, p.country, p.caption].filter(Boolean).join(', ') || 'Photo'}
          render={(base) => (
            <>
              <ImageField
                label="Photo"
                path={`${base}.image`}
                ratio="4 / 5"
                hint="A portrait or square photo works best. Faces sit near the top of the tile."
              />
              <Row>
                <TextField label="Student name (optional)" path={`${base}.name`} hint="Leave empty if the student should not be named." />
                <TextField label="Country" path={`${base}.country`} hint="For example Malta. Used for the country filter." />
              </Row>
              <TextField label="Caption" path={`${base}.caption`} hint='Short, for example "Visa granted" or the university.' />
            </>
          )}
        />
      </Section>

      <Section
        title="Student stories"
        note="One student at a time, with every student listed beside it as tabs. The same stories show in the Students block on the Home page. Only publish a story once the student has given permission."
      >
        <TextField label="Title" path="successPage.explorer.title" />
        <TextAreaField label="Lead" path="successPage.explorer.lead" rows={2} />
        <ObjectListField
          label="Stories"
          path="successStories"
          noun="story"
          newItem={() => ({
            id: newId('story'),
            name: '',
            university: '',
            country: '',
            program: '',
            year: '',
            image: '',
            quote: '',
            destinationImage: '',
          })}
          titleOf={(s) => [s.name, s.country].filter(Boolean).join(', ')}
          render={(base) => (
            <>
              <Row>
                <TextField label="Name" path={`${base}.name`} />
                <TextField
                  label="Country"
                  path={`${base}.country`}
                  hint="Spell it as in the country list (for example Malaysia) so it links to that country's guide."
                />
              </Row>
              <TextField label="University" path={`${base}.university`} />
              <TextAreaField label="Quote" path={`${base}.quote`} rows={3} />
              <ImageField
                label="Student photo (optional)"
                path={`${base}.image`}
                ratio="4 / 3"
                hint="Shown large beside the quote and as the small round face under it. Only add a photo the office owns and the student has agreed to; without one, the destination picture below is shown and the student's initials replace the face."
              />
              <ImageField
                label="Destination picture"
                path={`${base}.destinationImage`}
                ratio="4 / 3"
                hint="A photo of the country or city, shown beside the quote when there is no student photo. It is labelled with the country name."
              />
            </>
          )}
        />
      </Section>

      <Section
        title="Short testimonials"
        note="Quotes given without a name. On this page they are the wall of quotes; on the Home page they are the quote carousel."
      >
        <TextField label="Title on this page" path="successPage.wall.title" />
        <TextAreaField label="Lead on this page" path="successPage.wall.lead" rows={2} />
        <Row>
          <TextField
            label="Title on the Home page"
            path="successPage.testimonialTitle"
            hint="Shown with the next box as one title over the Home quotes."
          />
          <TextField label="Title on the Home page, last words" path="successPage.testimonialHighlight" />
        </Row>
        <ObjectListField
          label="Testimonials"
          path="successPage.testimonials"
          noun="testimonial"
          newItem={() => ({ id: newId('quote'), quote: '', author: '' })}
          titleOf={(t) => t.author || t.quote.slice(0, 50)}
          render={(base) => (
            <>
              <TextAreaField label="Quote" path={`${base}.quote`} rows={3} />
              <TextField label="Given by" path={`${base}.author`} hint='For example "IELTS Student".' />
            </>
          )}
        />
      </Section>

      <Section
        title="Where they went"
        note="The stories grouped by country, near the foot of the page."
      >
        <TextField label="Title" path="successPage.went.title" />
        <TextAreaField
          label="Lead"
          path="successPage.went.lead"
          rows={2}
          hint='{count} is replaced by the number of destinations. The linked words "compare them all." follow this text.'
        />
      </Section>

      <Section title="Closing call to action" note="The gold banner at the foot of the page.">
        <TextField label="Title" path="successPage.ctaTitle" />
        <TextAreaField label="Subtitle" path="successPage.ctaSubtitle" rows={2} />
        <TextField label="Button" path="successPage.ctaButton" />
      </Section>

      <SaveBar />
    </>
  );
}
