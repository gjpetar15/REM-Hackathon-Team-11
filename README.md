# REM-Hackathon-Team-11

**REM INVEST – Private Investor Portal.** A secure portal where REM investors allocate the money they paid to REM across projects, follow REM projects and see their portfolio. Access is by invitation only: a REM admin creates each investor, records their payments, and confirms every allocation (confirmed allocations are locked).

Built during the Brainster Next hackathon for REM Real Estate. Tasks live in the team's Notion Task Tracker; screens are in the team's Figma file.

## Stack

| Layer    | Choice                                                                                 |
| -------- | -------------------------------------------------------------------------------------- |
| Backend  | Laravel 13 (PHP 8.3+), Fortify auth (sign-up, email verification, password reset, 2FA) |
| Frontend | React 19 + TypeScript through Inertia, Wayfinder for typed routes                      |
| Styling  | Tailwind CSS 4 + shadcn/ui components, REM design tokens in `resources/css/app.css`    |
| Database | Supabase Postgres (EU, eu-central-1 / Frankfurt), accessed only by Laravel             |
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

**Pages feel slow on the shared database?** Almost all of a page's time is waiting for Supabase, so:

1. **Keep `DB_EMULATE_PREPARES` on** (the default): each query is one network round trip instead of a prepare plus an execute (~55 ms instead of ~190 ms per query from Skopje).
2. **Set `DB_PERSISTENT=true` and an empty `DB_SEARCH_PATH=`** in `.env`: the connection stays open between requests (session pooler on port 5432 only).
3. **Turn on OPcache** in your `php.ini` (`php --ini` shows which file): uncomment `zend_extension=opcache` and set `opcache.enable=1` and `opcache.enable_cli=1` (`php artisan serve` runs PHP's built-in server). Without it PHP recompiles the framework on every request (~0.12 s each).
4. For a demo, use the built app (`npm run build`, then stop Vite): with Vite the first visit to each page loads its code module by module.

Pages also keep their query count low on purpose: the signed-in user comes with the bell counts (`App\Auth\PortalUserProvider`), categories are loaded once per page, and paginators reuse counts already made.

## Sample dataset

To load the sample content into a local development database:

```bash
php artisan migrate:fresh --seed
```

This creates six investment categories, 13 projects, project activity, and
accounts with payments and allocations in every state (confirmed, waiting for
REM, declined, unallocated money) plus two invitations not accepted yet. Every
financial figure carries its label (actual, historical, target or estimated).
The seed data is repeatable with `php artisan db:seed` (payments and
allocations are rebuilt).

The interface presents itself as the real service: there is no demo badge or
"simulated data" wording anywhere.

All sample accounts use the password `Demo-Only-2026!`:

| Account                                    | Email                                  | State                                          |
| ------------------------------------------ | -------------------------------------- | ---------------------------------------------- |
| Admin                                      | `admin@rem-invest.test`                | Admin                                          |
| Investor, nothing allocated yet            | `investor.empty@rem-invest.test`       | 150.000 € paid, all unallocated (reminder)     |
| Investor, allocations waiting for REM      | `investor.draft@rem-invest.test`       | 100.000 € paid, 70.000 € pending               |
| Investor, confirmed / pending / declined   | `investor.submitted@rem-invest.test`   | 200.000 € paid, 120.000 € confirmed (Figma 18) |
| Invited, not accepted yet (cannot sign in) | `investor.pending.one@rem-invest.test` | Invitation pending                             |

These are local development credentials only; never use them in production.

**Admins and investors are separate.** Admins work only in the admin area
(the investor pages send them there) and manage their password under
Settings → Security. A new account's type (investor or admin) is chosen when it
is created under Users → New user; an admin needs only a name, an email and
the invitation's language, an investor also the first payment. Existing
accounts never change role.

The bundled project photos are from Unsplash under the [Unsplash License](https://unsplash.com/license).
With `FILESYSTEM_DISK=s3` and valid Supabase S3 credentials configured, seeding
uploads them to the configured `project-images` bucket. Without S3 configuration,
they are written to Laravel's local public disk; run `php artisan storage:link`
to serve those local copies.

The bundled images are architectural/interior photographs sourced from
[rental/resale](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c),
[renovation](https://images.unsplash.com/photo-1600585154340-be6161a56a0c),
[furnishing](https://images.unsplash.com/photo-1600607687920-4e2a09cf159d),
[construction](https://images.unsplash.com/photo-1486406146926-c627a92ad1ab),
[equities](https://images.unsplash.com/photo-1511818966892-d7d671e672a2), and
[businesses](https://images.unsplash.com/photo-1517248135467-4c7edcad34c4).

## Invitations, reminders and notifications (task 18)

- **No public sign-up.** An admin creates the investor in **Admin → Investors → New investor** with the first payment; the investor gets an email with a one-time link (valid 7 days) to set a password. The investor page shows the link to copy when the email does not arrive, and can send a new one.
- **Emails** go through `MAIL_MAILER` (`log` locally: open `storage/logs/laravel.log` to find the invitation link).
- **Reminders** about unallocated money run daily at 09:00 (Europe/Skopje): `php artisan reminders:unallocated`. Locally run `php artisan schedule:work`; in production add the cron entry `* * * * * php artisan schedule:run`. Rules: first after 3 days, then at most weekly, at most 3 times; investors can turn reminder emails off.
- **Push notifications** need VAPID keys: run `php artisan webpush:vapid` once (it writes `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` to `.env`). Without keys, push is simply off. Browsers only allow push on `https` (or `localhost`).

## Presentation and release

The [demo runbook](docs/demo-runbook.md) contains the five-minute presentation
script, smoke-test checklist, recording checklist, and deployment prerequisites.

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

- The whole team shares **one** database. **Never run `php artisan migrate:fresh` or `db:wipe` against it.** Only the owner of a task that explicitly requires a reset may run it, and they must announce it first. Use `php artisan db:seed` only when intentionally adding or refreshing the demo dataset.
- Change the schema **only through Laravel migrations** in `database/migrations`, never by hand in the Supabase dashboard.
- Each new migration is a new file. Don't edit a migration that is already on `main`.
- **Security is automatic:** the first migration removes the public Supabase Data API's access to our tables, and every migration run switches on row-level security for new tables (`app/Support/SupabaseSecurity.php`). Laravel connects as the database owner, so neither step affects the app. Authorization lives in Laravel (policies, middleware, form requests).
- Sessions and cache are stored locally (`file`) to avoid extra round trips to the database in Frankfurt.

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
