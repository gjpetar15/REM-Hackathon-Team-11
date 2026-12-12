# Database schema

PostgreSQL on Supabase (EU, eu-west-1), created only through Laravel migrations in `database/migrations`. The same migrations run on SQLite for the tests. Money is stored as `decimal(14,2)` and percentages as decimals, never floats.

## Entity relationships

```mermaid
erDiagram
    users ||--o| investment_plans : "has (one per investor)"
    users ||--o{ users : "status_changed_by"
    investment_plans ||--o{ plan_allocations : "splits into"
    categories ||--o{ plan_allocations : "receives"
    categories ||--o{ projects : "groups"
    projects ||--o{ project_updates : "has"
    users ||--o{ project_updates : "created_by"
    users ||--o{ investment_plans : "reviewed_by"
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
    investment_plans {
        bigint id PK
        bigint investor_id FK,UK
        decimal total_capital_eur
        string status "draft | submitted | reviewed"
        timestamp submitted_at
        timestamp reviewed_at
        bigint reviewed_by FK
        text admin_note
    }
    plan_allocations {
        bigint id PK
        bigint plan_id FK
        bigint category_id FK
        decimal percent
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

| Table              | Purpose                                     | Notes                                                                                                   |
| ------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `users`            | Investors and REM admins                    | Starter kit table plus investor columns. New users are always `investor` + `pending`.                   |
| `categories`       | Investment categories investors allocate to | Bilingual (`_mk` / `_en`). `return_figure_type` labels the historical return.                           |
| `investment_plans` | An investor's allocation plan               | One per investor (`investor_id` is unique). No funds are transferred.                                   |
| `plan_allocations` | Percent of the plan per category            | Unique per (plan, category). EUR amounts are derived, never stored.                                     |
| `projects`         | REM projects investors follow               | Only `is_published` projects are visible to investors. Images are paths in the `project-images` bucket. |
| `project_updates`  | News per project, feeds "Recent activity"   | Visible once `published_at` is in the past.                                                             |
| `audit_logs`       | Who changed what, with old and new values   | Written by the `Auditable` trait only.                                                                  |

## Enums

Stored as strings, cast to PHP enums in `app/Enums`: `Role`, `AccountStatus`, `Visibility`, `Locale`, `PlanStatus`, `ProjectStatus`, `ProjectStage`, `UpdateKind`, `FigureType`, `AuditAction`.

`FigureType` (`actual | historical | target | simulated`) labels every financial number the UI shows (brief §03 and §06, data integrity).

## Rules

- **New users:** `role`, `account_status`, `status_*` and `public_alias` are not mass-assignable, so a request can never set them. The anonymous alias is generated when a user is created.
- **Plan submission** goes only through `App\Actions\SubmitInvestmentPlan`: in a transaction it checks ownership, capital > 0, at least one active category, and a total of exactly 100% (compared in basis points, so 33.33 + 33.33 + 33.34 works).
- **Supabase:** the first migration removes the Data API roles' access, and row-level security is switched on for every table after each migration run (`app/Support/SupabaseSecurity.php`). Laravel enforces all access rules itself.
- **Never** change tables in the Supabase dashboard; add a new migration instead.
