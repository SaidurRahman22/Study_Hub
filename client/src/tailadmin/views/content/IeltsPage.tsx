import { Label } from 'src/components/ui/label';
import {
  ItemCard,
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

/* IELTS course page editor. Drives content.ielts and content.japanese on the
 * public page ("/ielts"). The Speakeasy block on that page (the four papers'
 * practice points and the trainer) is edited with About. */

export default function IeltsPage() {
  const { content } = useContentStore();
  const curriculum = content.ielts?.curriculum ?? [];

  return (
    <>
      <PageHead
        title="IELTS course page"
        subtitle="The hero, the course facts, the four papers, the reasons to enrol, the Japanese courses, the questions, and the closing banner."
        previewUrl="/ielts"
      />

      <PublishNotice />

      <div className="mb-6 rounded-lg border border-ld p-4 text-sm text-muted-foreground">
        This page also shows the Speakeasy block: the summary and practice points for each
        paper, and the trainer with his photo. Edit those in the Speakeasy section of the About
        page editor; the change shows on About, Home and Services too. The Japanese courses
        block further down is edited here.
      </div>

      <Section title="Hero" note="The top of the page, with the band calculator.">
        <Row>
          <TextField label="Title" path="ielts.hero.title" />
          <TextField
            label="Highlighted word"
            path="ielts.hero.titleHighlight"
            hint="Shown in gold after the title."
          />
        </Row>
        <TextField label="Title ending" path="ielts.hero.titleSuffix" hint="Shown after the highlighted word." />
        <TextAreaField label="Description" path="ielts.hero.description" rows={3} />
        <TextField label="Button" path="ielts.hero.ctaButton" hint="Opens the booking form." />
      </Section>

      <Section
        title="Course at a glance"
        note="The figures under the hero and the drawing of the month. The numbers must be plain numbers. The same course facts also appear as the Speakeasy figures (About page editor): change both together."
      >
        <Row>
          <TextField label="Months" path="ielts.courseStats.months" hint='Under the hero: "Month, start to finish".' />
          <TextField label="Classes" path="ielts.courseStats.classes" />
        </Row>
        <Row>
          <TextField label="Classes per week" path="ielts.courseStats.perWeek" />
          <TextField
            label="Mock tests"
            path="ielts.courseStats.mockTests"
            hint="Set to 0 to hide the mock test figure."
          />
        </Row>
        <TextAreaListField
          label="Course features"
          path="ielts.courseFeatures"
          hint="One feature per line. The tick list beside the month."
        />
      </Section>

      <Section title="The month" note="The heading and text beside the drawing of the month.">
        <TextField label="Title" path="ielts.programTitle" />
        <TextAreaField label="Description" path="ielts.programDescription" rows={3} />
      </Section>

      <Section
        title="The four papers"
        note="The block with one tab per paper. Each tab shows fixed facts about the paper, the Speakeasy summary and practice points (edited on About), then the class focus below."
      >
        <TextField label="Title" path="ielts.papers.title" />
        <TextAreaField label="Lead" path="ielts.papers.lead" rows={3} />
        {curriculum.map((c, i) => (
          <ItemCard key={c.id ?? i}>
            <div>
              <Label>Paper</Label>
              <p className="mt-1 text-sm font-medium text-foreground">{c.title}</p>
              <p className="text-xs text-muted-foreground mt-1">
                The paper names are fixed: the site matches its timings and icons on them.
              </p>
            </div>
            <TextAreaField
              label="Class focus"
              path={`ielts.curriculum.${i}.description`}
              rows={2}
            />
          </ItemCard>
        ))}
      </Section>

      <Section
        title="What you get"
        note="The list beside the trainer, in the Speakeasy block on this page."
      >
        <ObjectListField
          label="Reasons"
          path="ielts.whyChooseUs"
          noun="reason"
          newItem={() => ({ id: newId('reason'), title: '', description: '' })}
          titleOf={(r) => r.title}
          render={(base) => (
            <>
              <TextField label="Title" path={`${base}.title`} />
              <TextAreaField label="Description" path={`${base}.description`} rows={2} />
            </>
          )}
        />
      </Section>

      <Section
        title="Japanese courses"
        note="The Japanese block near the foot of the page. It is hidden if it has no features and no levels."
      >
        <TextField label="Title" path="japanese.programTitle" />
        <TextAreaField label="Text" path="japanese.programDescription" rows={3} />
        <TextAreaListField
          label="Features"
          path="japanese.courseFeatures"
          hint="One per line. The tick list under the text."
        />
        <ObjectListField
          label="Levels"
          path="japanese.levels"
          noun="level"
          note="The list under the photo."
          newItem={() => ({ id: newId('level'), level: '', duration: '', description: '' })}
          titleOf={(l) => [l.level, l.duration].filter(Boolean).join(', ')}
          render={(base) => (
            <>
              <Row>
                <TextField label="Level" path={`${base}.level`} hint='For example "N5".' />
                <TextField label="Length" path={`${base}.duration`} hint='For example "4 weeks".' />
              </Row>
              <TextAreaField label="Description" path={`${base}.description`} rows={2} />
            </>
          )}
        />
      </Section>

      <Section title="Questions" note="The questions and answers near the foot of the page. Google can also show them in search results.">
        <TextField label="Title" path="ielts.faq.title" />
        <TextAreaField label="Lead (optional)" path="ielts.faq.lead" rows={2} hint="Shown under the title. Leave empty for none." />
        <ObjectListField
          label="Questions"
          path="ielts.faq.items"
          noun="question"
          newItem={() => ({ id: newId('faq'), question: '', answer: '' })}
          titleOf={(f) => f.question}
          render={(base) => (
            <>
              <TextField label="Question" path={`${base}.question`} />
              <TextAreaField label="Answer" path={`${base}.answer`} rows={4} />
            </>
          )}
        />
      </Section>

      <Section title="Closing call to action" note="The gold banner at the foot of the page.">
        <TextField label="Title" path="ielts.ctaTitle" />
        <TextAreaField label="Subtitle" path="ielts.ctaSubtitle" rows={2} />
        <TextField
          label="Button"
          path="ielts.ctaButton"
          hint="Leave empty to use the hero button's words."
        />
      </Section>

      <SaveBar />
    </>
  );
}
