<?php

namespace Tests\Feature\Deploy;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class RemindersCronTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_cron_url_does_not_exist_without_a_configured_secret(): void
    {
        config(['services.cron.secret' => null]);

        $this->get(route('cron.reminders'), ['Authorization' => 'Bearer '])->assertNotFound();
    }

    public function test_a_wrong_or_missing_secret_is_refused(): void
    {
        config(['services.cron.secret' => 'right-secret']);

        $this->get(route('cron.reminders'))->assertNotFound();
        $this->get(route('cron.reminders'), ['Authorization' => 'Bearer wrong'])->assertNotFound();
    }

    public function test_vercel_cron_runs_the_reminders_without_a_session(): void
    {
        config(['services.cron.secret' => 'right-secret']);

        $this->get(route('cron.reminders'), ['Authorization' => 'Bearer right-secret'])
            ->assertOk()
            ->assertJson(['command' => 'reminders:unallocated', 'exitCode' => 0])
            ->assertCookieMissing(config('session.cookie'));
    }

    public function test_https_from_the_proxy_is_trusted_for_links(): void
    {
        Route::get('_proxy-check', fn () => ['secure' => request()->isSecure(), 'url' => url('/dashboard')]);

        $this->get('/_proxy-check', ['X-Forwarded-Proto' => 'https', 'X-Forwarded-Host' => 'evil.example'])
            ->assertOk()
            ->assertJsonPath('secure', true)
            ->assertJsonPath('url', fn (string $url): bool => str_starts_with($url, 'https://') && ! str_contains($url, 'evil.example'));
    }
}
