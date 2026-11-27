import CardBox from 'src/components/shared/CardBox';
import { EmptyState, ScreenHead } from 'src/content/ui';

/* Images are uploaded where they are used (every photo field in the page
 * editors has an Upload button), so this screen explains that rather than
 * offering a second, disconnected place to manage them. */

export default function MediaPage() {
  return (
    <>
      <ScreenHead
        title="Media library"
        subtitle="Where the site's photos and logos are changed."
      />

      <CardBox>
        <EmptyState
          icon="solar:gallery-wide-linear"
          title="Upload images right where they are used"
          note="Open the page editor that shows the photo (for example About for the team, Countries for a country's photos, Success stories for a student's photo) and press Upload image beside it. Large photos are resized automatically and location data is removed. Save and publish to put it live."
        />
      </CardBox>
    </>
  );
}
