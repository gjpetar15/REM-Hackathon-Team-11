<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Investor portal guard (route middleware alias "investor"). Admins manage
 * REM INVEST but do not invest, so the investor pages are not theirs: they
 * are sent to the admin area instead. Use it after "approved".
 */
class EnsureUserIsInvestor
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->isAdmin() === true) {
            return $request->expectsJson()
                ? response()->json(['message' => __('This page is for investors.')], 403)
                : redirect()->route('admin.index');
        }

        return $next($request);
    }
}
