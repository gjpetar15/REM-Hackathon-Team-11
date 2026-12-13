# REM INVEST demo and release runbook

## Five-minute demo

Use the demo accounts documented in the README. Keep an investor session in
one browser and an admin session in a second browser or private window.

| Time      | Action                                                                                                                                                    | Show                                                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:40 | In the admin browser, open Investors → New investor. Create an investor with a first payment of €150,000.                                                 | Invitation-only access; the invitation link to copy (with `MAIL_MAILER=log` it is in the log).                                                       |
| 0:40–1:20 | Open the link in the investor browser, set a password and accept the privacy policy.                                                                      | The investor lands on the Dashboard with the reminder: €150,000 to allocate.                                                                         |
| 1:20–2:30 | Click "Allocate now": open Construction, slide Urban Living Development to about €75,000, open Renovation, "All remaining" on Diamond Residence 18, send. | One screen: categories open into their projects with sliders, the live "left to allocate", the lock explanation; allocations show "Waiting for REM". |
| 2:30–3:00 | Change the amount of one pending allocation, then switch the portal language to English.                                                                  | Pending allocations stay editable; MK / EN.                                                                                                          |
| 3:00–3:50 | In the admin browser, open Confirmations: confirm one allocation and decline the other with a reason.                                                     | The queue, the lock on confirmed allocations, the reason the investor will see.                                                                      |
| 3:50–4:30 | Back in the investor browser: open the bell (a dropdown), then My Investments.                                                                            | Confirmed (locked) and declined allocations, the reason, the money back to unallocated.                                                              |
| 4:30–5:00 | Open Analytics, then the notification settings on Profile.                                                                                                | Weighted return of the allocated money; reminder emails and push settings.                                                                           |

For a shorter run, use the seeded accounts in the README: `investor.submitted@`
already has confirmed, pending and declined allocations.

Right after signing in (login, two-factor or an accepted invitation) REM's
doors open and the camera walks into the portal, about 2.4 seconds. It plays
once per sign-in; a click, tap, scroll or any key skips it, and it is left out
when the device asks for reduced motion. Pages then rise in section by
section, key figures count up and bars fill.

## Smoke-test checklist

- [ ] There is no sign-up page; the login shows REM's logo and says access is by invitation only.
- [ ] Signing in plays the entrance doors once (investor and admin); a click skips them; reloading the page does not replay them.
- [ ] Admin creates an investor with a payment; the invitation email (or copied link) works once and expires after 7 days.
- [ ] The new investor sees the reminder banner and the full amount as unallocated.
- [ ] The allocation screen refuses more than the unallocated money; a valid allocation shows "Waiting for REM".
- [ ] A pending allocation can be changed and withdrawn; a confirmed one shows a lock and can't be changed.
- [ ] Admin confirms and declines allocations; the investor gets in-app notifications (and emails).
- [ ] Recording a new payment raises the unallocated amount and notifies the investor.
- [ ] `php artisan reminders:unallocated` sends nothing before 3 days and at most one reminder a week.
- [ ] Dashboard and Analytics show the same weighted return.
- [ ] Investor can open a published project and its project updates; "Allocate to this project" opens the allocation screen at that project.
- [ ] Investor privacy toggle saves.
- [ ] An unpublished project is absent from the investor Projects page and its detail URL.
- [ ] Payments, allocations, invitations, category, project and update changes appear in Audit log, in plain words (names, amounts, old → new).
- [ ] On a phone (390px): no page scrolls sideways, admin tables show as cards, the top bar stays visible while scrolling.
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

**Vercel.** The repository deploys to Vercel's Container runtime: Vercel builds
`Dockerfile.vercel` (PHP 8.4 on FrankenPHP, `Caddyfile`, front end built inside the
image; the name makes Vercel choose the Container preset over the Vite it also
detects) and `vercel.json` sets the Frankfurt region (`fra1`, next to Supabase) and
a daily cron for the reminder emails (`/cron/reminders`, protected by
`CRON_SECRET`). In the import screen pick the **Container** preset, leave the
build, output and install commands empty, and add the environment variables
below plus `CRON_SECRET`. Sessions and cache use the database
(`SESSION_DRIVER=database`, `CACHE_STORE=database`) because files inside a
container are lost when it restarts. Vercel limits a request body to about
4.5 MB, so upload project images in several saves. The `docker image`
workflow builds and smoke-tests the same image on GitHub.

Any other host works too: provision a PHP 8.3+ host and provide its private
environment configuration. Set `APP_ENV=production`, `APP_DEBUG=false`,
the public HTTPS `APP_URL`, a generated `APP_KEY`, Supabase database connection
values, the SMTP provider, and the `s3` disk credentials for the
`project-images` bucket. Use secure cookies and HTTPS. Run
`php artisan migrate --force` during release; start a queue worker only if the
queue connection is changed from `sync`. Task 18 also needs the scheduler
(`* * * * * php artisan schedule:run`, for reminder emails) and, for push
notifications, VAPID keys (`php artisan webpush:vapid`). With the Supabase
session pooler, `DB_PERSISTENT=true` and an empty `DB_SEARCH_PATH` save about
half a second per page.

The demo data reset is intentionally not run against the shared Supabase
database from this workspace. Follow the repository's shared-database
announcement and task-owner rules before any destructive reset or production
seeding. Never use demo passwords for production accounts.
