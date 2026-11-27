<?php

namespace Tests\Feature;

use App\Models\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\MakesPortalUsers;
use Tests\TestCase;

/*
 * The website's text, saved from the admin.
 *
 * What matters: a visitor can read it and cannot write it; a save keeps
 * empty strings as empty strings (the request middleware would otherwise
 * turn them into null and break the page); a javascript: link is refused
 * wherever it is hidden; and every save is a version that can be restored.
 */
class ContentTest extends TestCase
{
    use MakesPortalUsers, RefreshDatabase;

    private function site(array $overrides = []): array
    {
        return array_replace_recursive([
            'global' => ['siteName' => 'Study Hub BD', 'phone1' => '+880 1623-935872'],
            'home' => ['hero' => ['title' => 'Study abroad']],
            'about' => ['team' => ['ceo' => ['name' => 'Amirul Islam']]],
            'contact' => ['email' => 'info@example.com', 'hours' => ''],
            'footer' => ['about' => '  Two spaces kept  '],
            'legal' => ['tradeLicence' => 'TRAD/123', 'documents' => [['title' => 'Privacy']]],
        ], $overrides);
    }

    private function save(array $content, $user = null)
    {
        return $this->as($user ?? $this->admin())
            ->putJson('/api/content', ['content' => $content]);
    }

    public function test_nothing_saved_yet_answers_204_so_the_site_uses_its_built_in_copy(): void
    {
        $this->getJson('/api/content')->assertNoContent();
    }

    public function test_a_save_is_what_every_visitor_reads_next(): void
    {
        $this->save($this->site())->assertCreated();

        $res = $this->getJson('/api/content')->assertOk();
        $this->assertSame('Amirul Islam', $res->json('about.team.ceo.name'));
        $this->assertSame('TRAD/123', $res->json('legal.tradeLicence'));
        $this->assertMatchesRegularExpression('/no-(store|cache)/', (string) $res->headers->get('Cache-Control'));
    }

    public function test_empty_strings_and_spacing_survive_the_round_trip(): void
    {
        $this->save($this->site())->assertCreated();

        $res = $this->getJson('/api/content');
        $this->assertSame('', $res->json('contact.hours'));
        $this->assertSame('  Two spaces kept  ', $res->json('footer.about'));
    }

    public function test_staff_may_save_but_a_student_and_a_stranger_may_not(): void
    {
        $this->putJson('/api/content', ['content' => $this->site()])->assertUnauthorized();
        $this->save($this->site(), $this->student())->assertForbidden();
        $this->save($this->site(), $this->staff())->assertCreated();
    }

    public function test_a_save_missing_a_section_the_site_needs_is_refused(): void
    {
        $content = $this->site();
        unset($content['legal']);

        $this->save($content)->assertStatus(422);
        $this->assertSame(0, SiteContent::count());
    }

    public function test_a_javascript_link_is_refused_wherever_it_hides(): void
    {
        foreach ([
            ['global' => ['registrationLink' => 'javascript:alert(1)']],
            ['global' => ['registrationLink' => " Java\tScript:alert(1)"]],
            ['legal' => ['documents' => [['body' => '<a href="javascript:alert(1)">x</a>']]]],
            ['home' => ['hero' => ['image' => 'data:text/html;base64,PHNjcmlwdD4=']]],
        ] as $poison) {
            $this->save($this->site($poison))->assertStatus(422);
        }

        $this->assertSame(0, SiteContent::count());
    }

    public function test_every_save_is_a_version_and_an_old_one_can_be_restored(): void
    {
        $admin = $this->admin();
        $first = $this->save($this->site(), $admin)->json('id');
        $this->save($this->site(['about' => ['team' => ['ceo' => ['name' => 'Someone Else']]]]), $admin);

        $this->assertCount(2, $this->as($admin)->getJson('/api/content/versions')->json());

        $this->as($admin)->postJson("/api/content/versions/{$first}/restore")->assertCreated();
        $this->assertSame('Amirul Islam', $this->getJson('/api/content')->json('about.team.ceo.name'));
        $this->assertCount(3, $this->as($admin)->getJson('/api/content/versions')->json());
    }
}
