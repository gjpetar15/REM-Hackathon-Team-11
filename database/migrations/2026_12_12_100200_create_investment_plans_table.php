<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * An investor's allocation plan and its percentages per category (task 02).
 * One current plan per investor in the MVP. EUR amounts per category are
 * derived (capital × percent / 100) and never stored.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investment_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investor_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->decimal('total_capital_eur', 14, 2)->default(0);
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('admin_note')->nullable();
            $table->timestamps();
        });

        Schema::create('plan_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('plan_id')->constrained('investment_plans')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->decimal('percent', 5, 2);
            $table->timestamps();

            $table->unique(['plan_id', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_allocations');
        Schema::dropIfExists('investment_plans');
    }
};
