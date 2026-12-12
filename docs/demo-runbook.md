# REM INVEST demo and release runbook

## Five-minute demo

Use the demo accounts documented in the README. Keep an investor session in
one browser and an admin session in a second browser or private window.

| Time      | Action                                                                                                                                                | Show                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 0:00–0:45 | Sign in as the approved investor with no plan.                                                                                                        | Empty plan state, Macedonian/English switch, and the dashboard.                                             |
| 0:45–1:45 | Create a plan with €200,000: 20% rental & resale, 35% renovation, 35% construction, 10% furnishing. Try an invalid total, then correct it and submit. | Invalid totals are blocked; the valid plan shows the 27.2% weighted historical return and submitted status. |
| 1:45–2:35 | Return to the dashboard, open Projects, and open a project detail page.                                                                               | Plan summary, published project details, lifecycle stage, and recent project updates.                       |
| 2:35–3:10 | Open Analytics and switch the portal language to English.                                                                                             | The same weighted return and category figures in both languages.                                            |
| 3:10–3:35 | Open Profile and toggle investor visibility.                                                                                                          | The privacy setting changes without exposing capital or plan details to other investors.                    |
| 3:35–4:25 | In the admin browser, open Plans, review the submitted plan, and add an internal note.                                                                | The allocation amounts, weighted return, and review action.                                                 |
| 4:25–5:00 | Return to the investor browser and refresh Investments.                                                                                               | The reviewed status is visible; the internal note remains staff-only.                                       |

For the access-request journey, use a pending demo account or a fresh sign-up
in a separate run. Confirm its email using the configured mail provider, approve
it in Admin → Access requests, then sign in as that user.

## Smoke-test checklist

- [ ] Fresh sign-up → email confirmed → Request pending screen.
- [ ] Admin approves the request; the investor can sign in.
- [ ] An allocation total other than 100% is blocked; exactly 100% can be submitted.
- [ ] Dashboard shows the investor's plan and weighted return.
- [ ] Investor can open a published project and its project updates.
- [ ] Analytics shows the same weighted return as the dashboard.
- [ ] Investor privacy toggle saves.
- [ ] Admin marks the submitted plan reviewed; the investor sees Reviewed.
- [ ] An unpublished project is absent from the investor Projects page and its detail URL.
- [ ] New category, project, image, publication, completion, and update changes appear in Audit log.
- [ ] Check the full journey in Macedonian and English on desktop Chrome and Firefox, iOS Safari, and Android Chrome.
- [ ] Check browser console/network errors and confirm no storage credentials or service-role keys are in JavaScript or Inertia props.
- [ ] With only the Supabase publishable key, confirm the Data API returns no application rows.

## Recording checklist

Capture the five-minute script after the deployment smoke test passes. Record
the investor and admin windows, include both language states, hide unrelated
browser tabs and notifications, and verify that the recording plays through
before the presentation. Keep the recording in the team's approved storage;
do not include production credentials or real investor data.

## Deployment prerequisites

This repository does not choose or configure a hosting provider. Before a live
release, the deployment owner must provision a PHP 8.3+ host and provide its
private environment configuration. Set `APP_ENV=production`, `APP_DEBUG=false`,
the public HTTPS `APP_URL`, a generated `APP_KEY`, Supabase database connection
values, the SMTP provider, and the `s3` disk credentials for the
`project-images` bucket. Use secure cookies and HTTPS. Run
`php artisan migrate --force` during release; start a queue worker only if the
queue connection is changed from `sync`.

The demo data reset is intentionally not run against the shared Supabase
database from this workspace. Follow the repository's shared-database
announcement and task-owner rules before any destructive reset or production
seeding. Never use demo passwords for production accounts.
