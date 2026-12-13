<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Task 18: remind investors about unallocated money (the rules that keep it
// from becoming spam are in App\Support\UnallocatedReminders). Needs the
// scheduler: `php artisan schedule:work` locally, a cron entry in production.
Schedule::command('reminders:unallocated')->dailyAt('09:00')->timezone('Europe/Skopje')->withoutOverlapping();
