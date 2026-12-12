<?php

namespace App\Http\Middleware;

use App\Enums\AccountStatus;
use App\Models\User;
use App\Support\Translations;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                // Inertia props are readable in the page source: share an explicit
                // allow-list, never the whole model (task 03).
                'user' => $request->user()?->only([
                    'id',
                    'name',
                    'email',
                    'email_verified_at',
                    'role',
                    'account_status',
                    'visibility',
                    'locale',
                    'created_at',
                    'updated_at',
                ]),
            ],
            // UI language (SetLocale) and its strings for useTranslation() in React.
            'locale' => app()->getLocale(),
            'translations' => fn (): array => Translations::for(app()->getLocale()),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Task 06: the "DEMO · Simulated data" badge.
            'demoMode' => (bool) config('app.demo_mode'),
            // Badge counts for the admin sidebar, only on admin pages.
            'adminNav' => fn () => $request->routeIs('admin.*') && $request->user()?->isAdmin()
                ? ['pendingAccessRequests' => User::query()->where('account_status', AccountStatus::Pending)->count()]
                : null,
        ];
    }
}
