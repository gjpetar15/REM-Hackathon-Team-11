# Access control

There is no public sign-up (task 18): a REM admin creates every investor, and the investor activates the account through a one-time invitation link. Every request with portfolio or project data passes three checks, all enforced in Laravel:

1. **`auth` + `verified`:** a session and a verified email (accepting the invitation verifies it).
2. **`approved`** (`EnsureAccountIsApproved`): the account is active (invitation accepted, not deactivated).
3. **A policy** for the specific record (e.g. only the owner may change a pending allocation).

## Roles and account status

|              | Pending (invited)                             | Approved                                        | Rejected (old sign-up flow)           | Deactivated               |
| ------------ | --------------------------------------------- | ----------------------------------------------- | ------------------------------------- | ------------------------- |
| **Investor** | Signed out with "accept your invitation" hint | Investor portal, own data only                  | "Request declined" page (with reason) | Signed out with a message |
| **Admin**    | Signed out with a message                     | Admin area only (investor pages redirect there) | "Request declined" page               | Signed out with a message |

- Admins create accounts as `pending` with an unusable password (`App\Actions\Investors\InviteInvestor`): an `investor` with the first payment, or another `admin` with only a name, email and language. The role is chosen at creation and never changes afterwards. `AcceptInvitation` sets the password, verifies the email and approves the account. `role`, `account_status`, `status_*`, `invited_*`, the reminder columns and `public_alias` are not mass-assignable.
- Status changes only through `User::changeAccountStatus()`, after checking `UserPolicy` (admins only, never on themselves). An invited account can't be approved by a status change: only by accepting the invitation.

## Routes

| Group                                                                                           | Middleware                                 | Where                 |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------ | --------------------- |
| Login, password reset, invitation link                                                          | `guest` / Fortify                          | `routes/web.php`      |
| Declined page (old sign-up accounts)                                                            | `auth`, `verified`                         | `routes/web.php`      |
| Investor portal (dashboard, investments, allocation screen, projects, analytics, notifications) | `auth`, `verified`, `approved`, `investor` | `routes/web.php`      |
| Settings (profile, password, 2FA)                                                               | `auth`, `approved` (+ `verified`)          | `routes/settings.php` |
| Admin area (`/admin`)                                                                           | `auth`, `verified`, `approved`, `admin`    | `routes/admin.php`    |

**Adding a page:** put investor pages inside the `approved` group and admin pages inside `routes/admin.php`, then authorize the record with its policy (`Gate::authorize('view', $project)` or `$this->authorize(...)`).

## Policies

| Model           | Investor (approved)                                                               | Admin                                                                                                                |
| --------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Allocation`    | view **own**; create; update / withdraw own **pending** ones (confirmed = locked) | view all; `confirm` / `decline` pending ones; never changes amounts                                                  |
| `Payment`       | view **own** (never the admin note)                                               | create / update / delete (only while they cover the allocations)                                                     |
| `Category`      | view active                                                                       | full management                                                                                                      |
| `Project`       | view published                                                                    | full management, sees unpublished                                                                                    |
| `ProjectUpdate` | view published updates of published projects                                      | full management                                                                                                      |
| `User`          | view self                                                                         | view all; `create` (invite) investors and admins; `invite` again while invited; `changeStatus` on others, never self |
| `AuditLog`      | none                                                                              | view                                                                                                                 |

Always load investor data from the signed-in user (`$request->user()->allocations()`), never from an ID taken from the request. Routes that take an allocation ID (change / withdraw) are checked by `AllocationPolicy` inside the action.

## Privacy

- **Inertia props are visible in the page source.** Send only what a page needs. The shared `auth.user` prop is an allow-list in `HandleInertiaRequests`; add fields there deliberately.
- **Other investors** may only ever be shown through `PublicInvestorResource`: `id` and `display_name` (the real name if the investor chose "visible", otherwise "Anonymous investor #alias"). No money, allocations, email, phone or documents.

## Audit trail

The `Auditable` trait writes `audit_logs` (actor, record, action, old and new values):

- **Categories, projects, project updates:** every create, update and delete.
- **Payments:** every create, update and delete (admins).
- **Allocations:** creation (by the investor) and every change of amount or status, with who confirmed or declined it.
- **Users:** creation (invitations), email, role, account status, status note and invitation changes, and deletions.

Bulk jobs such as the demo seeder can wrap their work in `Audit::withoutAuditing(fn () => ...)`.

## Supabase layer

Laravel connects as the database owner and enforces everything above. Supabase's public Data API is closed: the first migration revokes the `anon` / `authenticated` roles' access, and row-level security is switched on for every table after each migration run (`app/Support/SupabaseSecurity.php`). Don't add RLS policies; they are not the access mechanism here.

## Tests

`tests/Feature/Authorization`, `tests/Feature/Audit`, `tests/Feature/Investors`, `tests/Feature/Investments`, `tests/Feature/Admin`, `tests/Feature/Notifications` and `tests/Feature/Database` cover each rule above and run in CI on every push.
