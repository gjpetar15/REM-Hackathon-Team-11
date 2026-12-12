<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

/**
 * The portal is Macedonian first: every UI string needs a translation in
 * lang/mk.json. This fails with the list of missing strings, so add them
 * there (English text as the key) whenever you add t('...') or __('...').
 */
class TranslationsTest extends TestCase
{
    public function test_the_macedonian_file_is_valid_json(): void
    {
        $this->assertIsArray($this->macedonian());
    }

    public function test_every_frontend_string_has_a_macedonian_translation(): void
    {
        $missing = array_diff($this->stringsIn(resource_path('js'), ['tsx', 'ts'], '/\bt\(\s*([\'"])((?:\\\\.|(?!\1).)+)\1/s'), array_keys($this->macedonian()));

        $this->assertSame([], array_values($missing), 'Add these strings to lang/mk.json.');
    }

    public function test_every_server_string_has_a_macedonian_translation(): void
    {
        $strings = $this->stringsIn(app_path(), ['php'], '/\b(?:__|trans)\(\s*([\'"])((?:\\\\.|(?!\1).)+)\1/s');

        // Group keys such as "passwords.sent" live in lang/mk/*.php instead.
        $sentences = array_filter($strings, fn (string $key) => ! preg_match('/^[a-z_]+\.[a-z_.]+$/', $key));

        $missing = array_diff($sentences, array_keys($this->macedonian()));

        $this->assertSame([], array_values($missing), 'Add these strings to lang/mk.json.');
    }

    /**
     * @return array<string, string>
     */
    private function macedonian(): array
    {
        return json_decode(File::get(lang_path('mk.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @param  list<string>  $extensions
     * @return list<string>
     */
    private function stringsIn(string $directory, array $extensions, string $pattern): array
    {
        $strings = [];

        foreach (File::allFiles($directory) as $file) {
            $path = str_replace('\\', '/', $file->getPathname());

            // Generated route helpers contain no UI text.
            if (! in_array($file->getExtension(), $extensions, true) || preg_match('#/js/(routes|actions|wayfinder)/#', $path)) {
                continue;
            }

            preg_match_all($pattern, $file->getContents(), $matches);

            foreach ($matches[2] as $match) {
                $strings[] = stripslashes($match);
            }
        }

        return array_values(array_unique($strings));
    }
}
