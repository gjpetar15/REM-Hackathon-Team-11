<?php

namespace App\Providers;

use App\Auth\PortalUserProvider;
use App\Models\Allocation;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use App\Support\SupabaseSecurity;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\Hashing\Hasher;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Database\Events\MigrationsEnded;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();

        // The signed-in user comes with the bell counts (one query fewer per page).
        Auth::provider('portal', fn (Application $app, array $config): PortalUserProvider => new PortalUserProvider($app->make(Hasher::class), $config['model']));

        // Every table Laravel creates on Supabase gets row-level security
        // switched on, so it is never readable through the public Data API.
        Event::listen(MigrationsEnded::class, function (): void {
            SupabaseSecurity::enableRowLevelSecurity();
        });

        // Short, stable names in audit_logs.auditable_type instead of class names.
        Relation::morphMap([
            'user' => User::class,
            'category' => Category::class,
            'project' => Project::class,
            'project_update' => ProjectUpdate::class,
            'payment' => Payment::class,
            'allocation' => Allocation::class,
        ]);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
