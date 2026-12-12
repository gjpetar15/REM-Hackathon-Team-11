<?php

namespace App\Http\Controllers;

use App\Enums\Locale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * The МК | EN switch. Works for guests (session) and signed-in users
 * (also saved to users.locale, so emails use the same language).
 */
class LocaleController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'string', Rule::enum(Locale::class)],
        ]);

        $locale = Locale::from($validated['locale']);

        $request->session()->put('locale', $locale->value);
        $request->user()?->update(['locale' => $locale]);

        return back();
    }
}
