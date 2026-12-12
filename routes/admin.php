<?php

use App\Http\Controllers\Admin\AccessRequestsController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\CategoriesController;
use App\Http\Controllers\Admin\PlansController;
use App\Http\Controllers\Admin\ProjectsController;
use App\Http\Controllers\Admin\ProjectUpdatesController;
use App\Http\Controllers\Admin\UsersController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'approved', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', [AccessRequestsController::class, 'index'])->name('index');
        Route::get('access-requests', [AccessRequestsController::class, 'index'])->name('access-requests.index');
        Route::post('access-requests/{user}/approve', [AccessRequestsController::class, 'approve'])->name('access-requests.approve');
        Route::post('access-requests/{user}/reject', [AccessRequestsController::class, 'reject'])->name('access-requests.reject');

        Route::get('users', [UsersController::class, 'index'])->name('users.index');
        Route::patch('users/{user}/status', [UsersController::class, 'changeStatus'])->name('users.status');
        Route::patch('users/{user}/role', [UsersController::class, 'changeRole'])->name('users.role');

        Route::get('plans', [PlansController::class, 'index'])->name('plans.index');
        Route::get('plans/{plan}', [PlansController::class, 'show'])->name('plans.show');
        Route::patch('plans/{plan}/review', [PlansController::class, 'review'])->name('plans.review');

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
        Route::scopeBindings()->group(function () {
            Route::get('projects/{project}/updates/create', [ProjectUpdatesController::class, 'create'])->name('updates.create');
            Route::post('projects/{project}/updates', [ProjectUpdatesController::class, 'store'])->name('updates.store');
            Route::get('projects/{project}/updates/{update}/edit', [ProjectUpdatesController::class, 'edit'])->name('updates.edit');
            Route::put('projects/{project}/updates/{update}', [ProjectUpdatesController::class, 'update'])->name('updates.update');
            Route::delete('projects/{project}/updates/{update}', [ProjectUpdatesController::class, 'destroy'])->name('updates.destroy');
        });
        Route::get('audit-log', [AuditLogController::class, 'index'])->name('audit-log.index');
    });
