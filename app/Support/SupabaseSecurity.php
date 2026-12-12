<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

/**
 * Keeps the Supabase Data API (PostgREST) away from the application's tables.
 *
 * Laravel talks to Postgres directly as the `postgres` role, which bypasses
 * row-level security. Supabase, however, also exposes the `public` schema over
 * HTTP to anyone holding the project's publishable key, and by default grants
 * the `anon` and `authenticated` roles full access to every new table there.
 * We do not use the Data API, so we close it twice:
 *
 *  1. revoke all privileges of `anon` / `authenticated` (migration 0000_00_00_000000);
 *  2. enable RLS on every table after each migration run (no policies = deny all).
 *
 * Both steps are no-ops outside Supabase (SQLite for tests, plain PostgreSQL).
 */
class SupabaseSecurity
{
    public static function isSupabase(): bool
    {
        if (DB::getDriverName() !== 'pgsql') {
            return false;
        }

        return (bool) DB::scalar(
            "select exists (select 1 from pg_roles where rolname in ('anon', 'authenticated'))",
        );
    }

    /**
     * Remove the Data API roles' access to current and future objects in `public`.
     */
    public static function revokeDataApiAccess(): void
    {
        if (! self::isSupabase()) {
            return;
        }

        DB::unprepared(<<<'SQL'
            revoke all on all tables in schema public from anon, authenticated;
            revoke all on all sequences in schema public from anon, authenticated;
            revoke all on all functions in schema public from anon, authenticated;
            alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
            alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
            alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
        SQL);
    }

    /**
     * Enable row-level security on every table in `public` that does not have it yet.
     */
    public static function enableRowLevelSecurity(): void
    {
        if (! self::isSupabase()) {
            return;
        }

        DB::unprepared(<<<'SQL'
            do $$
            declare
                t record;
            begin
                for t in
                    select c.relname
                    from pg_class c
                    join pg_namespace n on n.oid = c.relnamespace
                    where n.nspname = 'public'
                      and c.relkind in ('r', 'p')
                      and not c.relrowsecurity
                loop
                    execute format('alter table public.%I enable row level security', t.relname);
                end loop;
            end
            $$;
        SQL);
    }
}
