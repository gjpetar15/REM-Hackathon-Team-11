<?php

namespace App\Http\Controllers;

use App\Enums\Locale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * The MK / EN language switch. Guests keep their choice in the session,
 * signed-in users in users.locale, so it follows them to every device and
 * into the emails Laravel sends them.
 */
class LocaleController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', Rule::enum(Locale::class)],
        ]);

        $locale = Locale::from($validated['locale']);

        $request->session()->put('locale', $locale->value);
        $request->user()?->update(['locale' => $locale]);

        return back();
    }
}
