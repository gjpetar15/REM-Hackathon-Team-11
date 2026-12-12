<?php

namespace App\Http\Middleware;

use App\Enums\Locale;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Applies the UI language for this request (task 06):
 *
 *  1. the signed-in user's saved choice (users.locale)
 *  2. a guest's choice from the language switch (session)
 *  3. otherwise the app default (APP_LOCALE, Macedonian)
 *
 * Laravel's own messages (validation, emails) and the shell strings shared
 * with the frontend all follow the locale set here.
 */
class SetLocale
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->user()->locale
            ?? Locale::tryFrom((string) $request->session()->get('locale'));

        app()->setLocale($locale instanceof Locale ? $locale->value : config('app.locale'));

        return $next($request);
    }
}
