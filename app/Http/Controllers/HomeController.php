<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * "/" has no page of its own in a private portal: guests go to login,
 * admins to the admin area, everyone else to the investor dashboard
 * (where the approval gate takes over for pending accounts).
 */
class HomeController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user === null) {
            return to_route('login');
        }

        return $user->isAdmin() ? to_route('admin.index') : to_route('dashboard');
    }
}
