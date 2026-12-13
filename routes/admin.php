<?php

use App\Http\Controllers\Admin\AllocationsController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\CategoriesController;
use App\Http\Controllers\Admin\PaymentsController;
use App\Http\Controllers\Admin\ProjectsController;
use App\Http\Controllers\Admin\ProjectUpdatesController;
use App\Http\Controllers\Admin\UsersController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'approved', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        // Task 18: the admin landing page is the confirmations queue.
        Route::get('/', [AllocationsController::class, 'index'])->name('index');
        Route::get('allocations', [AllocationsController::class, 'index'])->name('allocations.index');
        Route::get('allocations/feed', [AllocationsController::class, 'feed'])->name('allocations.feed');
        // Bookmarks from task 14: access requests and plan reviews are gone.
        Route::redirect('access-requests', '/admin/users');
        Route::redirect('plans', '/admin/allocations');
        Route::patch('allocations/{allocation}/confirm', [AllocationsController::class, 'confirm'])->name('allocations.confirm');
        Route::patch('allocations/{allocation}/decline', [AllocationsController::class, 'decline'])->name('allocations.decline');

        // Investors: invitation-only accounts, payments and allocations.
        Route::get('users', [UsersController::class, 'index'])->name('users.index');
        Route::get('users/create', [UsersController::class, 'create'])->name('users.create');
        Route::post('users', [UsersController::class, 'store'])->name('users.store');
        Route::get('users/{user}', [UsersController::class, 'show'])->name('users.show');
        Route::post('users/{user}/invitation', [UsersController::class, 'resendInvitation'])->name('users.invitation');
        Route::patch('users/{user}/status', [UsersController::class, 'changeStatus'])->name('users.status');
        Route::patch('users/{user}/role', [UsersController::class, 'changeRole'])->name('users.role');
        Route::post('users/{user}/allocations/confirm', [AllocationsController::class, 'confirmAll'])->name('allocations.confirm-all');

        Route::post('users/{user}/payments', [PaymentsController::class, 'store'])->name('payments.store');
        Route::put('payments/{payment}', [PaymentsController::class, 'update'])->name('payments.update');
        Route::delete('payments/{payment}', [PaymentsController::class, 'destroy'])->name('payments.destroy');

        Route::get('categories', [CategoriesController::class, 'index'])->name('categories.index');
        Route::get('categories/create', [CategoriesController::class, 'create'])->name('categories.create');
        Route::post('categories', [CategoriesController::class, 'store'])->name('categories.store');
        Route::get('categories/{category}/edit', [CategoriesController::class, 'edit'])->name('categories.edit');
        Route::put('categories/{category}', [CategoriesController::class, 'update'])->name('categories.update');

        Route::get('projects', [ProjectsController::class, 'index'])->name('projects.index');
        Route::get('projects/create', [ProjectsController::class, 'create'])->name('projects.create');
        Route::post('projects', [ProjectsController::class, 'store'])->name('projects.store');
        Route::get('projects/{project}/edit', [ProjectsController::class, 'edit'])->name('projects.edit');
        Route::put('projects/{project}', [ProjectsController::class, 'update'])->name('projects.update');
        Route::patch('projects/{project}/publish', [ProjectsController::class, 'togglePublished'])->name('projects.publish');
        Route::patch('projects/{project}/complete', [ProjectsController::class, 'complete'])->name('projects.complete');

        Route::get('updates', [ProjectUpdatesController::class, 'index'])->name('updates.index');
        Route::get('updates/create', [ProjectUpdatesController::class, 'create'])->name('updates.create');
        Route::scopeBindings()->group(function () {
            Route::post('projects/{project}/updates', [ProjectUpdatesController::class, 'store'])->name('updates.store');
            Route::get('projects/{project}/updates/{update}/edit', [ProjectUpdatesController::class, 'edit'])->name('updates.edit');
            Route::put('projects/{project}/updates/{update}', [ProjectUpdatesController::class, 'update'])->name('updates.update');
            Route::delete('projects/{project}/updates/{update}', [ProjectUpdatesController::class, 'destroy'])->name('updates.destroy');
        });
        Route::get('audit-log', [AuditLogController::class, 'index'])->name('audit-log.index');
    });
