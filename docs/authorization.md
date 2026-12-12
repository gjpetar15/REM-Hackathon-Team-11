# Access control

Sign-up is public, so being signed in does not make a user trusted. Every request with portfolio or project data passes three checks, all enforced in Laravel:

1. **`auth` + `verified`:** a session and a verified email (Fortify).
2. **`approved`** (`EnsureAccountIsApproved`): the account was approved by a REM admin.
3. **A policy** for the specific record (e.g. only the owner may see a plan).

## Roles and account status

|              | Pending                     | Approved                               | Rejected                              | Deactivated               |
| ------------ | --------------------------- | -------------------------------------- | ------------------------------------- | ------------------------- |
| **Investor** | "Request pending" page only | Investor portal, own data only         | "Request declined" page (with reason) | Signed out with a message |
| **Admin**    | "Request pending" page only | Admin area + read access to everything | "Request declined" page               | Signed out with a message |

- New sign-ups are always `investor` + `pending`. `role`, `account_status`, `status_*` and `public_alias` are not mass-assignable, so no form can change them.
- Status and role change only through `User::changeAccountStatus()` / `User::changeRole()`, after checking `UserPolicy` (admins only, never on themselves).

## Routes

| Group                                                         | Middleware                              | Where                 |
| ------------------------------------------------------------- | --------------------------------------- | --------------------- |
| Public pages, login, sign-up                                  | none / Fortify                          | `routes/web.php`      |
| Pending / declined pages                                      | `auth`, `verified`                      | `routes/web.php`      |
| Investor portal (dashboard, investments, projects, analytics) | `auth`, `verified`, `approved`          | `routes/web.php`      |
| Settings (profile, password, 2FA)                             | `auth`, `approved` (+ `verified`)       | `routes/settings.php` |
| Admin area (`/admin`)                                         | `auth`, `verified`, `approved`, `admin` | `routes/admin.php`    |

**Adding a page:** put investor pages inside the `approved` group and admin pages inside `routes/admin.php`, then authorize the record with its policy (`Gate::authorize('view', $project)` or `$this->authorize(...)`).

## Policies

| Model            | Investor (approved)                                           | Admin                                                         |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| `InvestmentPlan` | view / update / submit / delete **own** plan; create one plan | view all; `review` submitted plans; never edits allocations   |
| `Category`       | view active                                                   | full management                                               |
| `Project`        | view published                                                | full management, sees unpublished                             |
| `ProjectUpdate`  | view published updates of published projects                  | full management                                               |
| `User`           | view self                                                     | view all; `changeStatus` / `changeRole` on others, never self |
| `AuditLog`       | none                                                          | view                                                          |

Always load investor data from the signed-in user (`$request->user()->investmentPlan`), never from an ID taken from the request.

## Privacy

- **Inertia props are visible in the page source.** Send only what a page needs. The shared `auth.user` prop is an allow-list in `HandleInertiaRequests`; add fields there deliberately.
- **Other investors** may only ever be shown through `PublicInvestorResource`: `id` and `display_name` (the real name if the investor chose "visible", otherwise "Anonymous investor #alias"). No capital, plans, email, phone or documents.

## Audit trail

The `Auditable` trait writes `audit_logs` (actor, record, action, old and new values):

- **Categories, projects, project updates:** every create, update and delete.
- **Investment plans:** status and review changes only (not an investor editing a draft).
- **Users:** role, account status and status note changes, and deletions (not sign-ups).

Bulk jobs such as the demo seeder can wrap their work in `Audit::withoutAuditing(fn () => ...)`.

## Supabase layer

Laravel connects as the database owner and enforces everything above. Supabase's public Data API is closed: the first migration revokes the `anon` / `authenticated` roles' access, and row-level security is switched on for every table after each migration run (`app/Support/SupabaseSecurity.php`). Don't add RLS policies; they are not the access mechanism here.

## Tests

`tests/Feature/Authorization`, `tests/Feature/Audit`, `tests/Feature/Plans` and `tests/Feature/Database` cover each rule above and run in CI on every push.
