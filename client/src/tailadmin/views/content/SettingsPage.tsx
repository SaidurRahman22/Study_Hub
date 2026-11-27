import {
  GapNotice,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  StringListField,
  TextAreaField,
  TextField,
  VersionHistory,
} from 'src/content/fields';

/* Settings editor, drives content.global, content.header, content.footer,
 * content.consultation and the cookie notice line (content.legal.cookieBanner).
 * These are the site-wide details used by the header, the footer, the
 * Book a consultation window and the call/WhatsApp/email buttons on every
 * page. Also the save history, where any earlier save can be restored. */

export default function SettingsPage() {
  return (
    <>
      <PageHead
        title="Settings"
        subtitle="Site name, contact details, social links, the footer, the Book a consultation window, the cookie notice, and the save history."
      />
      <PublishNotice />

      <Section title="Identity" note="Shown beside the logo in the header and the footer.">
        <Row>
          <TextField label="Site name" path="global.siteName" />
          <TextField label="Tagline" path="global.tagline" />
        </Row>
      </Section>

      <Section
        title="Contact details"
        note="Used by the call, WhatsApp and email buttons across the site, and in the footer."
      >
        <Row>
          <TextField label="Phone 1" path="global.phone1" />
          <TextField label="Phone 2" path="global.phone2" />
        </Row>
        <Row>
          <TextField
            label="WhatsApp number"
            path="global.whatsapp"
            hint="The WhatsApp number as you would dial it, e.g. 01623-935872. Spaces and dashes are fine."
          />
          <TextField label="Email" path="global.email" />
        </Row>
        <TextAreaField label="Address" path="global.address" rows={2} hint="The footer's Find us column." />
      </Section>

      <Section
        title="Social links"
        note="Paste the full address. An icon shows in the footer only once its link is a real address; a single # hides it."
      >
        <Row>
          <TextField label="Facebook" path="global.socialMedia.facebook" />
          <TextField label="Instagram" path="global.socialMedia.instagram" />
        </Row>
        <Row>
          <TextField label="LinkedIn" path="global.socialMedia.linkedin" />
          <TextField label="YouTube" path="global.socialMedia.youtube" />
        </Row>
      </Section>

      <Section title="Header & footer">
        <TextField
          label="Header button"
          path="header.registerButtonText"
          hint="The button in the header on every page, and in the phone menu."
        />
        <TextAreaField label="Footer blurb" path="footer.about" rows={2} hint="Under the logo in the footer." />
        <TextField
          label="Footer button"
          path="footer.ctaButton"
          hint="Under the footer blurb; it opens the Book a consultation window."
        />
        <TextField
          label="Footer copyright line"
          path="footer.copyrightText"
          hint="The year in it is replaced with the current year automatically."
        />
        <TextAreaField
          label="Visa disclaimer"
          path="footer.disclaimer"
          rows={2}
          hint="The line at the bottom right of the footer, on every page."
        />
      </Section>

      <Section
        title="Book a consultation window"
        note="The form that opens from the Book a consultation buttons on every page."
      >
        <TextAreaField
          label="Intro"
          path="consultation.intro"
          rows={2}
          hint="Under the window's heading. The reply time (set on the Contact page) is added after it."
        />
        <StringListField
          label="What do you need help with? (options)"
          path="consultation.helpOptions"
          noun="option"
          hint="The choices in the help menu. A button such as Ask about IELTS picks its option automatically, but only while that option keeps its exact wording."
        />
        <TextAreaField
          label="Privacy note"
          path="consultation.privacyNote"
          rows={2}
          hint="The small print under the send buttons. Prefer to talk? Call ... is added after it."
        />
      </Section>

      <Section
        title="Cookie notice"
        note="The bar a first-time visitor sees at the bottom of the screen."
      >
        <TextAreaField
          label="Notice text"
          path="legal.cookieBanner.text"
          rows={2}
          hint="A What we store link to the cookie policy is added after it. Keep it in agreement with the cookie policy (Legal & compliance)."
        />
      </Section>

      <GapNotice>
        The <strong>header menu</strong> and the <strong>footer link columns</strong> are
        fixed in the page code, not here. Changing them means editing the site.
      </GapNotice>

      <Section
        title="Save history"
        note="Every save from the admin, newest first. Restoring an earlier save publishes it again as a new save, so nothing is lost."
      >
        <VersionHistory />
      </Section>

      <SaveBar />
    </>
  );
}
