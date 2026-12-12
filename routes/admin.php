<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\AccessRequestsController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\PlansController;
use App\Http\Controllers\Admin\UsersController;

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

        Route::inertia('categories', 'admin/categories/index')->name('categories.index');
        Route::inertia('projects', 'admin/projects/index')->name('projects.index');
        Route::inertia('updates', 'admin/updates/index')->name('updates.index');
        Route::get('audit-log', [AuditLogController::class, 'index'])->name('audit-log.index');
    });
