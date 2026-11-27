<?php

namespace Tests\Feature\Security;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\Concerns\MakesPortalUsers;
use Tests\TestCase;

/*
 * The staff guard runs before route-model binding.
 *
 * StaffGuardTest calls every guarded route with ids that EXIST, so it cannot
 * see this: with binding first, a student got 404 for an id that does not
 * exist and 403 for one that does, which is enough to count another table's
 * rows one id at a time. Here every placeholder is an id that does not
 * exist, and the answer must still be 403, never 404.
 */
class StaffGuardOrderTest extends TestCase
{
    use MakesPortalUsers, RefreshDatabase;

    public function test_a_student_learns_nothing_about_which_ids_exist(): void
    {
        $token = $this->tokenFor($this->student());
        $checked = 0;

        foreach (Route::getRoutes()->getRoutes() as $route) {
            if (! str_starts_with($route->uri(), 'api/') || ! in_array('staff', $route->middleware(), true)) {
                continue;
            }
            if (! str_contains($route->uri(), '{')) {
                continue;
            }
            $uri = '/'.preg_replace('/\{[^}]+\}/', '987654', $route->uri());
            foreach (array_diff($route->methods(), ['HEAD']) as $method) {
                $status = $this->withToken($token)->json($method, $uri)->status();
                $this->assertSame(403, $status, "{$method} {$uri} answered {$status} to a student for an id that does not exist");
                $checked++;
            }
        }

        $this->assertGreaterThan(10, $checked);
    }
}
