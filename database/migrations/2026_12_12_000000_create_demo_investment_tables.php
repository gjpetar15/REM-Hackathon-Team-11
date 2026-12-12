<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('investor');
            $table->string('approval_status')->default('pending');
            $table->text('status_note')->nullable();
            $table->timestamp('approved_at')->nullable();
        });

        Schema::create('investment_categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_mk');
            $table->string('name_en');
            $table->decimal('historical_return', 5, 2);
            $table->string('figure_type')->default('simulated');
            $table->unsignedSmallInteger('sort_order');
            $table->timestamps();
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investment_category_id')->constrained()->cascadeOnDelete();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('location');
            $table->string('status');
            $table->string('outcome')->nullable();
            $table->decimal('invested_amount', 15, 2);
            $table->decimal('target_value', 15, 2);
            $table->decimal('target_return', 5, 2);
            $table->decimal('realized_return', 5, 2)->nullable();
            $table->unsignedTinyInteger('progress')->nullable();
            $table->string('stage')->nullable();
            $table->string('image_path')->nullable();
            $table->string('image_disk')->nullable();
            $table->string('figure_type')->default('simulated');
            $table->timestamps();
        });

        Schema::create('project_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $table->text('message');
            $table->timestamp('occurred_at');
            $table->string('figure_type')->default('simulated');
            $table->timestamps();
        });

        Schema::create('investment_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('status');
            $table->decimal('amount', 15, 2);
            $table->decimal('weighted_return', 5, 2)->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->string('figure_type')->default('simulated');
            $table->timestamps();
        });

        Schema::create('investment_plan_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investment_plan_id')->constrained()->cascadeOnDelete();
            $table->foreignId('investment_category_id')->constrained()->cascadeOnDelete();
            $table->decimal('allocation_percentage', 5, 2);
            $table->decimal('amount', 15, 2);
            $table->decimal('historical_return', 5, 2);
            $table->string('figure_type')->default('simulated');
            $table->timestamps();
            $table->unique(['investment_plan_id', 'investment_category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investment_plan_allocations');
        Schema::dropIfExists('investment_plans');
        Schema::dropIfExists('project_updates');
        Schema::dropIfExists('projects');
        Schema::dropIfExists('investment_categories');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'approval_status', 'status_note', 'approved_at']);
        });
    }
};
