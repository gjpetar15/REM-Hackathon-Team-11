<?php

namespace Tests\Feature\Shell;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Every destination of the investor and admin navigation exists and renders
 * its page (task 06), behind the right gate.
 */
class NavigationRoutesTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{string, string}>
     */
    public static function investorRoutes(): array
    {
        return [
            'home' => ['dashboard', 'dashboard'],
            'investments' => ['investments.index', 'investments/index'],
            'projects' => ['projects.index', 'projects/index'],
            'analytics' => ['analytics.index', 'analytics/index'],
            'profile' => ['profile.show', 'profile/show'],
        ];
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function adminRoutes(): array
    {
        return [
            'overview' => ['admin.index', 'admin/access-requests/index'],
            'access requests' => ['admin.access-requests.index', 'admin/access-requests/index'],
            'users & plans' => ['admin.users.index', 'admin/users/index'],
            'plan reviews' => ['admin.plans.index', 'admin/plans/index'],
            'categories' => ['admin.categories.index', 'admin/categories/index'],
            'projects' => ['admin.projects.index', 'admin/projects/index'],
            'updates' => ['admin.updates.index', 'admin/updates/index'],
            'audit log' => ['admin.audit-log.index', 'admin/audit-log/index'],
        ];
    }

    #[DataProvider('investorRoutes')]
    public function test_approved_investors_can_open_every_investor_page(string $route, string $component): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route($route))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component($component));
    }

    #[DataProvider('investorRoutes')]
    public function test_investor_pages_are_behind_login_and_the_approval_gate(string $route, string $component): void
    {
        $this->get(route($route))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route($route))
            ->assertRedirect(route('account.pending'));
    }

    #[DataProvider('adminRoutes')]
    public function test_admins_can_open_every_admin_page(string $route, string $component): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route($route))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component($component));
    }

    #[DataProvider('adminRoutes')]
    public function test_investors_cannot_open_admin_pages(string $route, string $component): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route($route))
            ->assertForbidden();
    }

    public function test_the_public_sign_up_and_request_pending_pages_exist(): void
    {
        $this->get(route('register'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('auth/register'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('account.pending'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('auth/account-pending'));
    }

    public function test_the_styleguide_is_available_outside_production(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('styleguide'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('styleguide'));
    }
}
