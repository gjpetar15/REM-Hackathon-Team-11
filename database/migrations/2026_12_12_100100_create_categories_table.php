<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Investment categories the investor allocates capital to (task 02).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_mk');
            $table->string('name_en');
            $table->text('description_mk')->nullable();
            $table->text('description_en')->nullable();
            $table->string('icon', 50)->nullable();
            $table->decimal('historical_return_pct', 6, 2)->nullable();
            $table->string('return_period_label', 50)->nullable();
            $table->string('return_figure_type', 20)->default('simulated');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
