<?php

use App\Http\Controllers\RemindersCronController;
use App\Http\Middleware\EnsureAccountIsApproved;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\EnsureUserIsInvestor;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        // Outside the web group: no session or cookies for a machine call.
        then: function (): void {
            Route::get('cron/reminders', RemindersCronController::class)
                ->middleware('throttle:10,1')
                ->name('cron.reminders');
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        // Hosts like Vercel end HTTPS at their proxy: trust its scheme and
        // client IP so links and assets stay https. The host is never taken
        // from a header (links in emails always use the real host).
        $middleware->trustProxies(
            at: '*',
            headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PORT | Request::HEADER_X_FORWARDED_PROTO,
        );

        $middleware->web(append: [
            HandleAppearance::class,
            SetLocale::class, // before HandleInertiaRequests, which shares the strings
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Task 03: approval gate and admin area guard.
        $middleware->alias([
            'approved' => EnsureAccountIsApproved::class,
            'admin' => EnsureUserIsAdmin::class,
            'investor' => EnsureUserIsInvestor::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
