import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Config for the TypeScript unit tests (resources/js/**\/*.test.ts).
 *
 * Vitest uses this file instead of vite.config.ts. The tests are plain
 * TypeScript and don't need the Laravel, Inertia or Wayfinder plugins;
 * laravel-vite-plugin also refuses to start in CI ("You should not run the
 * Vite HMR server in CI environments"), which broke `npm run test` on
 * GitHub Actions.
 */
export default defineConfig({
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/js', import.meta.url)),
        },
    },
    test: {
        include: ['resources/js/**/*.test.ts'],
        environment: 'node',
    },
});
