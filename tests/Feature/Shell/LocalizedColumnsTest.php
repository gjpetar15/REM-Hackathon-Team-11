<?php

namespace Tests\Feature\Shell;

use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Bilingual database content: <column>_mk / <column>_en, MK fallback (task 06).
 */
class LocalizedColumnsTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_reads_the_column_for_the_current_language(): void
    {
        $category = Category::factory()->create(['name_mk' => 'Реновирање', 'name_en' => 'Renovation']);

        app()->setLocale('en');
        $this->assertSame('Renovation', $category->localized('name'));

        app()->setLocale('mk');
        $this->assertSame('Реновирање', $category->localized('name'));
    }

    public function test_an_empty_english_column_falls_back_to_macedonian(): void
    {
        $category = Category::factory()->create(['description_mk' => 'Опис', 'description_en' => null]);

        app()->setLocale('en');

        $this->assertSame('Опис', $category->localized('description'));
    }

    public function test_a_language_can_be_requested_explicitly(): void
    {
        $category = Category::factory()->create(['name_mk' => 'Реновирање', 'name_en' => 'Renovation']);

        app()->setLocale('mk');

        $this->assertSame('Renovation', $category->localized('name', 'en'));
    }
}
