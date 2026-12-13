<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Task 18 (REM change request): investors join by invitation only, and the
 * portal reminds them about money they have not allocated yet.
 *
 *  - invited_at / invited_by: when and by which admin the last invitation went out;
 *  - email_reminders: the investor's opt-out for reminder emails;
 *  - unallocated_since / reminders_sent / last_reminded_at: the current
 *    reminder "episode" (see App\Support\UnallocatedReminders).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('invited_at')->nullable();
            $table->foreignId('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('email_reminders')->default(true);
            $table->timestamp('unallocated_since')->nullable()->index();
            $table->unsignedSmallInteger('reminders_sent')->default(0);
            $table->timestamp('last_reminded_at')->nullable();
        });

        // One-time invitation links, kept apart from password resets so the two never overwrite each other.
        Schema::create('invitation_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invitation_tokens');

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('invited_by');
            $table->dropIndex(['unallocated_since']);
            $table->dropColumn(['invited_at', 'email_reminders', 'unallocated_since', 'reminders_sent', 'last_reminded_at']);
        });
    }
};
