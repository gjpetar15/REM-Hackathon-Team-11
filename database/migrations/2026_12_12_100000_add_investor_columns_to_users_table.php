<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Investor and admin fields on the starter kit's users table (task 02).
 * role and account_status are never taken from a request: new users always
 * get the defaults below (investor + pending) until an admin approves them.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 30)->nullable();
            $table->string('role', 20)->default('investor')->index();
            $table->string('account_status', 20)->default('pending')->index();
            $table->timestamp('status_changed_at')->nullable();
            $table->foreignId('status_changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('status_note')->nullable();
            $table->string('visibility', 20)->default('anonymous');
            $table->string('public_alias', 20)->nullable()->unique();
            $table->string('locale', 2)->default('mk');
            $table->timestamp('privacy_accepted_at')->nullable();
        });

        // Users created before this migration still need an anonymous alias.
        DB::table('users')->whereNull('public_alias')->orderBy('id')->pluck('id')
            ->each(function (int $id): void {
                do {
                    $alias = (string) random_int(10000, 99999);
                } while (DB::table('users')->where('public_alias', $alias)->exists());

                DB::table('users')->where('id', $id)->update(['public_alias' => $alias]);
            });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['status_changed_by']);
            $table->dropIndex(['role']);
            $table->dropIndex(['account_status']);
            $table->dropUnique(['public_alias']);
            $table->dropColumn([
                'phone',
                'role',
                'account_status',
                'status_changed_at',
                'status_changed_by',
                'status_note',
                'visibility',
                'public_alias',
                'locale',
                'privacy_accepted_at',
            ]);
        });
    }
};
