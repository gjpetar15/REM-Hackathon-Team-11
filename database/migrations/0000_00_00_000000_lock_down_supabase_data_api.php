<?php

use App\Support\SupabaseSecurity;
use Illuminate\Database\Migrations\Migration;

/**
 * Runs before every other migration: the Supabase Data API roles (anon,
 * authenticated) get no access to the tables Laravel creates in `public`.
 * See App\Support\SupabaseSecurity for the reasoning. No-op outside Supabase.
 */
return new class extends Migration
{
    public function up(): void
    {
        SupabaseSecurity::revokeDataApiAccess();
    }

    public function down(): void
    {
        // Intentionally empty: re-opening the tables to the public Data API
        // must be a deliberate decision, never a side effect of a rollback.
    }
};
