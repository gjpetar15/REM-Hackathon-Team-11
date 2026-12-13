<?php

namespace App\Http\Middleware;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Support\Translations;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;
use Symfony\Component\HttpFoundation\Response;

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
     * Inertia's page JSON is sent with Cyrillic as real UTF-8 instead of
     * "\u0441" escapes: the Macedonian strings and texts are a third of the
     * size (the translations alone shrink from ~140 KB to ~50 KB).
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = parent::handle($request, $next);

        if ($response instanceof JsonResponse && $request->header('X-Inertia')) {
            $response->setEncodingOptions($response->getEncodingOptions() | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }

        return $response;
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
            // ~90 KB, so sent once per language: the browser keeps them across
            // visits instead of downloading them again on every page.
            'locale' => app()->getLocale(),
            'translations' => Inertia::once(fn (): array => Translations::for(app()->getLocale()))
                ->as('translations.'.app()->getLocale()),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Badge counts for the admin sidebar, only on admin pages.
            // Read from the user query when possible (App\Auth\PortalUserProvider).
            'adminNav' => fn () => $request->routeIs('admin.*') && $request->user()?->isAdmin()
                ? ['pendingAllocations' => (int) ($request->user()->getAttribute('pending_allocations_count')
                    ?? Allocation::query()->where('status', AllocationStatus::Pending)->count())]
                : null,
            // Task 18: the dot on the investor's bell (admins get no investor notifications).
            'notificationsUnread' => fn (): int => $request->user()?->isApprovedInvestor()
                ? (int) ($request->user()->getAttribute('unread_notifications_count')
                    ?? $request->user()->unreadNotifications()->count())
                : 0,
        ];
    }
}
