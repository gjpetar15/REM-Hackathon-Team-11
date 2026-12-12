<?php

namespace App\Http\Middleware;

use App\Enums\Locale;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Picks the UI language for the request: the language chosen in this
 * session, else the signed-in user's saved language, else Macedonian.
 */
class SetLocale
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $chosen = $request->session()->get('locale');

        $locale = (is_string($chosen) ? Locale::tryFrom($chosen) : null)
            ?? $request->user()->locale
            ?? Locale::tryFrom((string) config('app.locale'))
            ?? Locale::Mk;

        App::setLocale($locale->value);

        return $next($request);
    }
}
