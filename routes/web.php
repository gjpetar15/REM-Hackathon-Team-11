<?php

use App\Http\Controllers\AccountStatusController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\InvestmentsController;
use App\Http\Controllers\InvestorProfileController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\NotificationsController;
use App\Http\Controllers\Projects\IndexController as ProjectsIndexController;
use App\Http\Controllers\Projects\ShowController as ProjectsShowController;
use Illuminate\Support\Facades\Route;

// No public landing page: guests → login, admins → admin area, others → dashboard.
Route::get('/', HomeController::class)->name('home');

// МК | EN switch, also for guests on the login and invitation screens.
Route::post('locale', [LocaleController::class, 'update'])->middleware('throttle:30,1')->name('locale.update');

// Task 18: there is no public sign-up. Investors join through the
// one-time invitation link an admin sends them.
Route::middleware('guest')->group(function () {
    Route::get('invitation/{token}', [InvitationController::class, 'show'])->name('invitation.show');
    Route::post('invitation', [InvitationController::class, 'store'])->middleware('throttle:10,1')->name('invitation.accept');
});

// Accounts rejected under the old sign-up flow (task 05) still land here.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('account/declined', [AccountStatusController::class, 'declined'])->name('account.declined');
});

// Everything with portfolio or project data: approved accounts only.
// Add new investor pages inside this group.
//
// Task 06 stubs: the five destinations of the investor navigation. Each one
// renders a placeholder page; the feature tasks replace Route::inertia with
// their own controller and keep the route name, so the navigation keeps working.
Route::middleware(['auth', 'verified', 'approved'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    // Task 18: My Investments. Balance, allocations, payments and the
    // allocation screen; always the signed-in investor's own data.
    Route::get('investments', [InvestmentsController::class, 'index'])->name('investments.index');
    Route::get('investments/allocate', [InvestmentsController::class, 'allocate'])->name('investments.allocate');
    Route::post('investments/allocations', [InvestmentsController::class, 'store'])->name('investments.allocations.store');
    Route::patch('investments/allocations/{allocation}', [InvestmentsController::class, 'update'])->name('investments.allocations.update');
    Route::post('investments/allocations/{allocation}/withdraw', [InvestmentsController::class, 'withdraw'])->name('investments.allocations.withdraw');
    Route::get('projects', ProjectsIndexController::class)->name('projects.index');

    // Task 11: project detail. Unknown or unpublished slugs answer 404.
    Route::get('projects/{slug}', ProjectsShowController::class)->name('projects.show');
    Route::get('analytics', AnalyticsController::class)->name('analytics.index');

    // Profile & privacy: always the signed-in investor's own profile.
    Route::get('profile', [InvestorProfileController::class, 'show'])->name('profile.show');
    Route::patch('profile/name', [InvestorProfileController::class, 'updateName'])->name('profile.name.update');
    Route::patch('profile/visibility', [InvestorProfileController::class, 'updateVisibility'])->name('profile.visibility.update');

    // Task 18: the bell (in-app notifications) and notification settings.
    Route::get('notifications', [NotificationsController::class, 'index'])->name('notifications.index');
    Route::get('notifications/feed', [NotificationsController::class, 'feed'])->name('notifications.feed');
    Route::post('notifications/read', [NotificationsController::class, 'markRead'])->name('notifications.read');
    Route::patch('notifications/settings', [NotificationsController::class, 'updateSettings'])->name('notifications.settings.update');
    Route::post('notifications/push', [NotificationsController::class, 'subscribe'])->middleware('throttle:20,1')->name('notifications.push.subscribe');
    Route::delete('notifications/push', [NotificationsController::class, 'unsubscribe'])->name('notifications.push.unsubscribe');
    // Living catalogue of the shared components, for developers. Not in production.
    if (! app()->isProduction()) {
        Route::inertia('styleguide', 'styleguide')->name('styleguide');
    }
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
