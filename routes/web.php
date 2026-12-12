<?php

use App\Http\Controllers\AccountStatusController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\InvestmentPlanController;
use App\Http\Controllers\InvestorProfileController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\Projects\IndexController as ProjectsIndexController;
use App\Http\Controllers\Projects\ShowController as ProjectsShowController;
use Illuminate\Support\Facades\Route;

// No public landing page: guests → login, admins → admin area, others → dashboard.
Route::get('/', HomeController::class)->name('home');

// МК | EN switch, also for guests on the login and sign-up screens.
Route::post('locale', [LocaleController::class, 'update'])->middleware('throttle:30,1')->name('locale.update');

// Signed in, but the account may still be waiting for approval (task 03).
// The public sign-up page itself is Fortify's /register route.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('account/pending', [AccountStatusController::class, 'pending'])->name('account.pending');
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
    // Task 08: My Investments. Always the signed-in investor's own plan.
    Route::get('investments', [InvestmentPlanController::class, 'show'])->name('investments.index');
    Route::put('investments', [InvestmentPlanController::class, 'update'])->name('investments.update');
    Route::post('investments/submit', [InvestmentPlanController::class, 'submit'])->name('investments.submit');
    Route::get('projects', ProjectsIndexController::class)->name('projects.index');

    // Task 11: project detail. Unknown or unpublished slugs answer 404.
    Route::get('projects/{slug}', ProjectsShowController::class)->name('projects.show');
    Route::get('analytics', AnalyticsController::class)->name('analytics.index');

    // Profile & privacy: always the signed-in investor's own profile.
    Route::get('profile', [InvestorProfileController::class, 'show'])->name('profile.show');
    Route::patch('profile/name', [InvestorProfileController::class, 'updateName'])->name('profile.name.update');
    Route::patch('profile/visibility', [InvestorProfileController::class, 'updateVisibility'])->name('profile.visibility.update');
    // Living catalogue of the shared components, for developers. Not in production.
    if (! app()->isProduction()) {
        Route::inertia('styleguide', 'styleguide')->name('styleguide');
    }
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
