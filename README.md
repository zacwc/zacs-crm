# Zac's CRM

A mobile CRM for a window-cleaning business, built to support scaling toward
$50k/month in Canberra. Built with **Expo (React Native)** so it publishes to
the **Google Play Store** (and later the iOS App Store / web) from one codebase.

## What it does

- **Dashboard** — revenue this month vs a $50k target, recurring MRR, booked
  pipeline (quoted + scheduled), unpaid invoices, and today's run sheet.
- **Schedule** — upcoming jobs grouped by day, and **clustered by suburb within
  each day** to cut drive time between jobs.
- **Jobs** — full pipeline (quoted → scheduled → completed → invoiced → paid),
  filterable by status.
- **Recurring auto-rebook** — completing a recurring job (weekly / fortnightly /
  monthly / quarterly / biannual) automatically books the next visit. This is
  the engine behind stable recurring revenue.
- **Customers** — residential vs commercial, contact details, notes, job
  history, tap-to-call, and quick job booking.

## Architecture

- `src/types.ts` — domain models (Customer, Job, enums).
- `src/logic.ts` — dates, recurrence, and dashboard metrics (incl. MRR
  normalisation across recurrence intervals).
- `src/storage.ts` — persistence. **Local (on-device) today.** Swapping to a
  cloud backend (e.g. Supabase) for multi-crew shared data means reimplementing
  just `load()` / `save()` here — the rest of the app is unaffected.
- `src/store.tsx` — React context exposing data + actions, auto-persisting on
  every change.
- `src/screens/*` — one file per screen.

Sample Canberra data seeds on first launch and is replaced as soon as you add
your own records.

## Run it

```bash
npm install
npx expo start        # scan the QR code with Expo Go on your phone
```

## Build for the Play Store

Uses Expo Application Services (EAS). One-time setup, then:

```bash
npm install -g eas-cli
eas login                       # your Expo account
eas build:configure
eas build -p android --profile production   # produces a signed .aab
eas submit -p android                       # uploads to Play Console
```

Requires a Google Play Developer account (one-off US$25). The Android package
id is `au.com.zacswindowcleaning.crm` — change it in `app.json` if needed
before the first upload (it's permanent once published).

## Next steps / ideas

- Cloud sync + per-crew logins (Supabase) so multiple crews share live data.
- Post-job review-request automation (SMS/email) — the residential growth lever.
- Invoicing / payment status export.
- Map view of the day's route.
