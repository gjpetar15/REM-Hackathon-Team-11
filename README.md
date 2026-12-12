# REM-Hackathon-Team-11

**REM INVEST – Private Investor Portal.** A secure portal where REM investors plan how their capital is split across investment categories, follow REM projects and see their portfolio. Investors sign up themselves, and a REM admin must approve each account before it can see anything.

Built during the Brainster Next hackathon for REM Real Estate. Tasks live in the team's Notion Task Tracker; screens are in the team's Figma file.

## Stack

| Layer    | Choice                                                                                 |
| -------- | -------------------------------------------------------------------------------------- |
| Backend  | Laravel 13 (PHP 8.3+), Fortify auth (sign-up, email verification, password reset, 2FA) |
| Frontend | React 19 + TypeScript through Inertia, Wayfinder for typed routes                      |
| Styling  | Tailwind CSS 4 + shadcn/ui components, REM design tokens in `resources/css/app.css`    |
| Database | Supabase Postgres (EU, eu-west-1 / Ireland), accessed only by Laravel                  |
| Files    | Supabase Storage (bucket `project-images`) through its S3-compatible API               |

## Prerequisites

- **PHP 8.3+** with the extensions `pdo_pgsql`, `pgsql`, `intl`, `zip`, `mbstring`, `openssl`, `fileinfo`, `curl` and `pdo_sqlite` (used by the tests). On Windows, enable them in `php.ini` by removing the `;` in front of `extension=...`.
- **Composer 2**
- **Node.js 22 or newer** (20.19+ minimum; the build uses Vite 8)
- **Git**

## Setup

```bash
git clone https://github.com/gjpetar15/REM-Hackathon-Team-11.git
cd REM-Hackathon-Team-11

composer install
cp .env.example .env          # then fill in the values marked FILL (see below)
php artisan key:generate
npm install

php artisan migrate           # safe for everyone: only runs migrations not yet applied
composer dev                  # app on http://localhost:8000
```

**What goes in `.env`:** replace `YOUR_PROJECT_REF` with the Supabase project ref and set `DB_PASSWORD`. Get both from the team lead **in private** (never in a public channel, never in a commit). Storage keys are only needed for task 15.

**No database access yet?** Set `DB_CONNECTION=sqlite` in `.env`, run `touch database/database.sqlite` and `php artisan migrate`, and you can work offline.

## Everyday commands

| Command               | What it does                                             |
| --------------------- | -------------------------------------------------------- |
| `composer dev`        | Laravel server, Vite with hot reload, logs               |
| `php artisan test`    | Feature and unit tests (in-memory SQLite)                |
| `composer lint`       | Format PHP with Pint                                     |
| `npm run check:fix`   | Lint and format the frontend                             |
| `npm run types:check` | TypeScript type check                                    |
| `composer ci:check`   | Everything CI runs: run it before opening a pull request |

## Translations (MK + EN)

Macedonian is the default language; the МК | EN switch saves the choice per session and per user.

- **Frontend:** `const { t } = useTranslation();` then `t('Sign in')`, using the English text as the key (`resources/js/lib/i18n.ts`).
- **Backend:** `__('Sign in')`, as usual in Laravel.
- **Every new string** goes into `lang/mk.json` with its Macedonian translation. English needs nothing. `TranslationsTest` fails and lists any string that is missing.
- Validation and auth messages live in `lang/mk/*.php`.

## Working on the shared Supabase database

- The whole team shares **one** database. **Never run `php artisan migrate:fresh` or `db:wipe` against it.** Only the owner of the seed task (task 04) resets it, and announces it first.
- Change the schema **only through Laravel migrations** in `database/migrations`, never by hand in the Supabase dashboard.
- Each new migration is a new file. Don't edit a migration that is already on `main`.
- **Security is automatic:** the first migration removes the public Supabase Data API's access to our tables, and every migration run switches on row-level security for new tables (`app/Support/SupabaseSecurity.php`). Laravel connects as the database owner, so neither step affects the app. Authorization lives in Laravel (policies, middleware, form requests).
- Sessions and cache are stored locally (`file`) to avoid extra round trips to the database in Ireland.

## Building a page in the app shell

- **Routes:** every navigation destination already has a route and a stub page (`routes/web.php`, `routes/admin.php`). Replace the `Route::inertia(...)` line with your controller and **keep the route name**, so the navigation keeps working.
- **Layout:** pages under `pages/admin/` get the admin layout, every other signed-in page gets the investor layout. Set the page title with `MyPage.layout = { titleKey: 'Projects' } satisfies PageLayoutProps;` (English text, translated by the layout).
- **Text:** no hard-coded UI strings: `t('English text')` with the Macedonian in `lang/mk.json`, as described above.
- **Bilingual DB content:** `$model->localized('name')` reads `name_en` or `name_mk` for the current language, falling back to Macedonian.
- **Numbers and dates:** `const { formatEUR, formatPercent, formatDate } = useFormat()`. Never format money by hand.
- **Shared components:** `FigureLabel`, `Disclaimer`, `StatTile`, `ProgressBar`, `EmptyState`, `LoadingSkeleton` and `ErrorState` live in `resources/js/components/shared/`. Open **/styleguide** (signed in, not in production) to see each one with the code to copy.
- **Colours:** only the design tokens from `resources/css/app.css` (`navy-*`, `ivory-*`, `champagne-*`, `emerald-*` for positive performance only, `ink-*`). Never a hex value in a component.

## Git workflow

1. Create a branch from `main` named after the Notion task: `task-08-investments`.
2. Commit small, focused changes.
3. Run `composer ci:check`, push and open a pull request into `main`.
4. Another team member reviews it before merging.

Never commit `.env`, keys or passwords. If one leaks, tell the team lead so it can be rotated.

## Credits

Built by Brainster Next students for REM Real Estate.
