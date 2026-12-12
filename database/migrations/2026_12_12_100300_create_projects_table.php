<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * REM projects and their updates, shown to approved investors (task 02).
 * Images live in the Supabase Storage bucket "project-images"; only the
 * object paths are stored here.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->string('location')->nullable();
            $table->text('summary_mk')->nullable();
            $table->text('summary_en')->nullable();
            $table->text('description_mk')->nullable();
            $table->text('description_en')->nullable();
            $table->string('cover_image_path')->nullable();
            $table->json('gallery_paths')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->decimal('invested_amount_eur', 14, 2)->default(0);
            $table->decimal('target_value_eur', 14, 2)->nullable();
            $table->decimal('target_return_pct', 6, 2)->nullable();
            $table->decimal('realized_return_pct', 6, 2)->nullable();
            $table->unsignedTinyInteger('progress_pct')->default(0);
            $table->string('stage', 30)->nullable();
            $table->string('figure_type', 20)->default('simulated');
            $table->date('started_on')->nullable();
            $table->date('completed_on')->nullable();
            $table->boolean('is_published')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('project_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('title_mk');
            $table->string('title_en')->nullable();
            $table->text('body_mk')->nullable();
            $table->text('body_en')->nullable();
            $table->string('kind', 20)->default('progress');
            $table->timestamp('published_at')->nullable()->index();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_updates');
        Schema::dropIfExists('projects');
    }
};
