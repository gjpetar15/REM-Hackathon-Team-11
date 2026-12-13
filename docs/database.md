# Database schema

PostgreSQL on Supabase (EU, eu-central-1 / Frankfurt), created only through Laravel migrations in `database/migrations`. The same migrations run on SQLite for the tests. Money is stored as `decimal(14,2)` and percentages as decimals, never floats.

## Entity relationships

```mermaid
erDiagram
    users ||--o{ payments : "paid (investor_id)"
    users ||--o{ allocations : "allocates (investor_id)"
    projects ||--o{ allocations : "receives"
    users ||--o{ users : "status_changed_by / invited_by"
    categories ||--o{ projects : "groups"
    projects ||--o{ project_updates : "has"
    users ||--o{ project_updates : "created_by"
    users ||--o{ payments : "created_by (admin)"
    users ||--o{ allocations : "decided_by"
    users ||--o{ notifications : "notifiable"
    users ||--o{ push_subscriptions : "subscribable"
    users ||--o{ audit_logs : "actor"

    users {
        bigint id PK
        string name
        string email UK
        string phone
        string role "investor | admin"
        string account_status "pending | approved | rejected | deactivated"
        timestamp status_changed_at
        bigint status_changed_by FK
        text status_note
        string visibility "anonymous | visible"
        string public_alias UK
        string locale "mk | en"
        timestamp privacy_accepted_at
        timestamp invited_at
        bigint invited_by FK
        bool email_reminders
        timestamp unallocated_since
        int reminders_sent
        timestamp last_reminded_at
    }
    categories {
        bigint id PK
        string slug UK
        string name_mk
        string name_en
        decimal historical_return_pct
        string return_figure_type
        bool is_active
    }
    payments {
        bigint id PK
        bigint investor_id FK
        decimal amount_eur
        date paid_on
        string reference
        text note "admin only"
        bigint created_by FK
    }
    allocations {
        bigint id PK
        bigint investor_id FK
        bigint project_id FK
        decimal amount_eur
        string status "pending | confirmed | declined | withdrawn"
        timestamp submitted_at
        timestamp decided_at
        bigint decided_by FK
        text decline_reason
    }
    projects {
        bigint id PK
        string slug UK
        bigint category_id FK
        string status "active | completed"
        decimal invested_amount_eur
        decimal target_value_eur
        int progress_pct
        string stage "REM project flow, nullable"
        string figure_type
        bool is_published
    }
    project_updates {
        bigint id PK
        bigint project_id FK
        string title_mk
        string kind "progress | milestone | sold | news"
        timestamp published_at
        bigint created_by FK
    }
    audit_logs {
        bigint id PK
        bigint actor_id FK
        string auditable_type
        bigint auditable_id
        string action "created | updated | deleted"
        json old_values
        json new_values
        timestamp created_at
    }
```

The diagram shows the key columns only; the migrations are the full reference.

## Tables

| Table                | Purpose                                     | Notes                                                                                                                                    |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `users`              | Investors and REM admins                    | Starter kit table plus investor columns. Admins create investors as `pending` (invited); accepting the invitation makes them `approved`. |
| `invitation_tokens`  | One-time invitation links                   | Hashed tokens, valid 7 days (`auth.passwords.invites`). Kept apart from password resets.                                                 |
| `payments`           | Money an investor paid to REM               | Recorded by admins only. The investor's balance is the sum.                                                                              |
| `allocations`        | Money put on one project                    | Created `pending` by the investor; REM confirms (locked) or declines it. Withdrawn = taken back.                                         |
| `notifications`      | In-app notifications (the bell)             | Laravel database notifications; `data` holds a `kind` and values, translated when shown.                                                 |
| `push_subscriptions` | Browser push subscriptions                  | One row per device (laravel-notification-channels/webpush).                                                                              |
| `categories`         | Investment categories investors allocate to | Bilingual (`_mk` / `_en`). `return_figure_type` labels the historical return.                                                            |
| `projects`           | REM projects investors follow               | Only `is_published` projects are visible to investors. Images are paths in the `project-images` bucket.                                  |
| `project_updates`    | News per project, feeds "Recent activity"   | Visible once `published_at` is in the past.                                                                                              |
| `audit_logs`         | Who changed what, with old and new values   | Written by the `Auditable` trait only.                                                                                                   |

## Enums

Stored as strings, cast to PHP enums in `app/Enums`: `Role`, `AccountStatus`, `AllocationStatus`, `Visibility`, `Locale`, `ProjectStatus`, `ProjectStage`, `UpdateKind`, `FigureType`, `AuditAction`.

`FigureType` (`actual | historical | target | simulated`) labels every financial number the UI shows (brief §03 and §06, data integrity).

## Rules

- **New users:** `role`, `account_status`, `status_*` and `public_alias` are not mass-assignable, so a request can never set them. The anonymous alias is generated when a user is created.
- **Balance** (`App\Domain\Portfolio\InvestorBalance`) is computed, never stored: paid = sum of payments; unallocated = paid − confirmed − pending. Amounts are handled as integer cents (`Money`).
- **Allocations** only change through `App\Actions\Allocations\*`. Each runs in a transaction that locks the investor's row first, so two requests can never spend the same money: the new total can't exceed the unallocated money, projects must be active and published, and only pending allocations can be changed, withdrawn, confirmed or declined.
- **Payments** (`App\Actions\Payments\*`) can only be lowered or deleted while they still cover everything the investor allocated.
- **Reminders:** `unallocated_since`, `reminders_sent` and `last_reminded_at` track the current reminder episode (`App\Support\UnallocatedReminders`): first reminder after 3 days, then at most weekly, at most 3 times; a new payment or a declined / withdrawn allocation starts a new episode.
- The old `investment_plans` / `plan_allocations` tables (percentage plans, tasks 02–08) are dropped by `2026_12_13_100500_drop_investment_plans_tables`.
- **Supabase:** the first migration removes the Data API roles' access, and row-level security is switched on for every table after each migration run (`app/Support/SupabaseSecurity.php`). Laravel enforces all access rules itself.
- **Never** change tables in the Supabase dashboard; add a new migration instead.
