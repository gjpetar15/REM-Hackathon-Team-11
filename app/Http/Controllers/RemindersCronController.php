<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;

/**
 * Hosts without a scheduler (Vercel) run the daily reminder emails through
 * this URL: Vercel Cron calls it with "Authorization: Bearer <CRON_SECRET>".
 * Without the secret configured, or with a wrong one, the URL does not exist.
 */
class RemindersCronController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $secret = (string) config('services.cron.secret');

        abort_if(
            $secret === '' || ! hash_equals('Bearer '.$secret, (string) $request->header('Authorization')),
            404,
        );

        $exitCode = Artisan::call('reminders:unallocated');

        return new JsonResponse([
            'command' => 'reminders:unallocated',
            'exitCode' => $exitCode,
            'output' => trim(Artisan::output()),
        ], $exitCode === 0 ? 200 : 500);
    }
}
