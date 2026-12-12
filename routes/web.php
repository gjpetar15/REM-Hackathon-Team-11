<?php

use App\Http\Controllers\AccountStatusController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// Signed in, but the account may still be waiting for approval (task 03).
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('account/pending', [AccountStatusController::class, 'pending'])->name('account.pending');
    Route::get('account/declined', [AccountStatusController::class, 'declined'])->name('account.declined');
});

// Everything with portfolio or project data: approved accounts only.
// Add new investor pages inside this group.
Route::middleware(['auth', 'verified', 'approved'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
