<?php

namespace Tests\Feature;

use App\Enums\Locale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_macedonian_is_the_default_language(): void
    {
        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'mk')
                ->where('translations.Sign in', 'Најави се'));
    }

    public function test_a_guest_can_switch_to_english(): void
    {
        $this->from(route('login'))
            ->post(route('locale.update'), ['locale' => 'en'])
            ->assertRedirect(route('login'));

        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'en')
                ->where('translations', []));
    }

    public function test_a_signed_in_users_choice_is_saved_on_their_account(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post(route('locale.update'), ['locale' => 'en']);

        $this->assertSame(Locale::En, $user->fresh()?->locale);
    }

    public function test_the_saved_language_is_used_on_the_next_visit(): void
    {
        $user = User::factory()->create(['locale' => 'en']);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));
    }

    public function test_only_supported_languages_are_accepted(): void
    {
        $this->post(route('locale.update'), ['locale' => 'de'])
            ->assertSessionHasErrors('locale');
    }
}
