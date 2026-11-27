<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\MakesPortalUsers;
use Tests\TestCase;

/*
 * Website images uploaded from the admin.
 *
 * The files are REAL images written to disk by GD, because UploadedFile::fake()
 * reports whatever type its filename implies and the controller decodes the
 * bytes, not the name.
 */
class MediaTest extends TestCase
{
    use MakesPortalUsers, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    private function jpeg(int $w, int $h): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'img');
        $img = imagecreatetruecolor($w, $h);
        imagefill($img, 0, 0, imagecolorallocate($img, 200, 120, 40));
        imagejpeg($img, $path, 90);

        return new UploadedFile($path, 'photo.jpg', 'image/jpeg', null, true);
    }

    public function test_staff_upload_is_re_encoded_resized_and_served_with_a_long_cache(): void
    {
        $res = $this->as($this->admin())
            ->post('/api/content/images', ['image' => $this->jpeg(3000, 1500)], ['Accept' => 'application/json'])
            ->assertCreated();

        $url = $res->json('url');
        $this->assertMatchesRegularExpression('#^/api/media/[0-9a-f-]{36}\.jpg$#', $url);

        $file = basename($url);
        [$w, $h] = getimagesizefromstring(Storage::disk('public')->get("site/{$file}"));
        $this->assertSame([2000, 1000], [$w, $h]);

        $served = $this->get($url)->assertOk();
        $this->assertStringContainsString('max-age=31536000', (string) $served->headers->get('Cache-Control'));
    }

    public function test_something_that_is_not_an_image_is_refused(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'txt');
        file_put_contents($path, '<?php echo "hi";');
        $fake = new UploadedFile($path, 'photo.jpg', 'image/jpeg', null, true);

        $this->as($this->admin())
            ->post('/api/content/images', ['image' => $fake], ['Accept' => 'application/json'])
            ->assertStatus(422);
    }

    public function test_a_student_and_a_stranger_cannot_upload(): void
    {
        $this->post('/api/content/images', ['image' => $this->jpeg(10, 10)], ['Accept' => 'application/json'])
            ->assertUnauthorized();
        $this->as($this->student())
            ->post('/api/content/images', ['image' => $this->jpeg(10, 10)], ['Accept' => 'application/json'])
            ->assertForbidden();
    }

    public function test_only_a_media_id_can_be_requested(): void
    {
        $this->get('/api/media/..%2F..%2F.env')->assertNotFound();
        $this->get('/api/media/not-an-id.jpg')->assertNotFound();
        $this->get('/api/media/00000000-0000-0000-0000-000000000000.jpg')->assertNotFound();
    }
}
