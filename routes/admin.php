<?php

use Illuminate\Support\Facades\Route;

// REM admin area: approved accounts with role "admin" only (task 03).
// Access requests and plans (task 14) and content management (task 15)
// add their routes inside this group.
Route::middleware(['auth', 'verified', 'approved', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::inertia('/', 'admin/index')->name('index');
    });
