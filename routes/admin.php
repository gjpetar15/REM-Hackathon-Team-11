<?php

use Illuminate\Support\Facades\Route;

// REM admin area: approved accounts with role "admin" only (task 03).
// Access requests and plans (task 14) and content management (task 15)
// add their routes inside this group.
//
// Task 06 stubs: one placeholder page per item of the admin sidebar. Replace
// Route::inertia with a controller and keep the route name.
Route::middleware(['auth', 'verified', 'approved', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::inertia('/', 'admin/index')->name('index');
        Route::inertia('access-requests', 'admin/access-requests/index')->name('access-requests.index');
        Route::inertia('users', 'admin/users/index')->name('users.index');
        Route::inertia('categories', 'admin/categories/index')->name('categories.index');
        Route::inertia('projects', 'admin/projects/index')->name('projects.index');
        Route::inertia('updates', 'admin/updates/index')->name('updates.index');
        Route::inertia('audit-log', 'admin/audit-log/index')->name('audit-log.index');
    });
