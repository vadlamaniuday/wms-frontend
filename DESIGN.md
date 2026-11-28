# Design — Warehouse Management System

This document explains how the brief was interpreted, the architecture, the
data model, the permission and validation rules, and the trade-offs behind
them. The API README contains setup details; this file focuses on decisions.

## 1. Interpretation of the brief

The application models a single 5×5 warehouse floor:

- columns **A–E**, rows **1–5**, giving 25 labelled cells
- **A1 is a transient transfer point**
- the remaining **24 cells each hold at most one pallet**;
- load means palletization at A1 followed by an immediate shuttle transfer to a
  free storage cell;
- unload means the shuttle returns a storage pallet to A1 and the pallet leaves
  warehouse stock;
- operations complete immediately, so there is no movement animation or hardware
  integration;
- all roles can see the map, pallet details and shuttle status;
- technicians and admins can load/unload;
- auditors and admins can use the dashboard;
- only admins can manage users and access.

The brief deliberately leaves API shape, schema, authentication, validation and
test design open. The choices below are the specification implemented by both
repositories.

## 2. Architecture

```mermaid
flowchart LR
  Browser["React SPA<br/>MUI + TanStack Query"] -->|"HTTPS + Token header"| API["Django REST API"]
  API --> DB[("SQLite locally<br/>PostgreSQL hosted")]
  E2E["Playwright suite"] -->|"UI flows"| Browser
  E2E -->|"API setup and assertions"| API
  Evaluator["Evaluation harness"] -->|"npm start / runserver"| Browser
  Evaluator -->|"migrate + seed_demo"| API
```

- **UI repository** — Vite + React 19 + TypeScript, MUI 9, React Router 7,
  TanStack Query 5 and Recharts 3. Pages are lazy-loaded so the dashboard chart
  is not part of the initial bundle.
- **API repository** — Django 6.1 + DRF, token authentication, SQLite locally,
  PostgreSQL hosted. Business rules live in the API; the UI reflects them but is
  not trusted to enforce them.
- **Persistence** — users, locations, pallets, movements, shuttle and daily
  snapshots are database rows.

## 3. Data model

```mermaid
erDiagram
  USER ||--o{ PALLET : loads
  USER ||--o{ MOVEMENT : performs
  LOCATION ||--o{ PALLET : stores
  PALLET ||--o{ MOVEMENT : has
  USER {
    int id
    string username
    string role
    bool is_active
  }
  LOCATION {
    string code
    int row
    string column
    bool is_transfer
  }
  PALLET {
    int id
    string pallet_number
    string barcode
    string item_name
    int quantity
    string status
    string last_location_code
  }
  SHUTTLE {
    string identifier
    string status
    int battery_percent
  }
  OCCUPANCY_SNAPSHOT {
    date date
    int occupied
    int free
    bool is_seeded
  }
  MOVEMENT {
    string kind
    string from_location
    string to_location
    datetime created_at
  }
```

- **User** extends Django's `AbstractUser` with `role`:
  `ADMIN`, `AUDITOR`, `TECHNICIAN`. Admins receive `is_staff` for the Django
  admin but application permissions use `role`.
- **Location** has a unique code, row/column and `is_transfer` (true only for
  `A1`). The 25 rows are seeded.
- **Pallet** has globally unique `pallet_number` and `barcode`, item name,
  positive quantity, optional active location, status `IN_STORAGE` or `REMOVED`,
  loader, timestamps and `last_location_code`. A partial unique index allows
  only one `IN_STORAGE` pallet per location.
- **Shuttle** is a single seeded row (`SHTL-01`) with status and battery.
- **OccupancySnapshot** stores historical end-of-day counts.
- **Movement** is an append-only audit log of load/unload operations. It keeps a
  snapshot of pallet fields so history survives edits to the pallet record.

### Notable schema decisions

- Pallet numbers and barcodes are unique across **all** pallets, including
  removed ones. This prevents ambiguous audit history; a reused physical pallet
  needs a new identifier.
- Removed pallets are retained rather than deleted. "Leaves warehouse stock" is
  modelled as `status = REMOVED`, `location = NULL`, not a database delete.
- `A1` is never assigned to a pallet and is never counted in occupancy.

## 4. Permissions

| Capability                             | Admin | Auditor | Technician |
| -------------------------------------- | ----- | ------- | ---------- |
| Sign in, view map                      | yes   | yes     | yes        |
| View pallet details                    | yes   | yes     | yes        |
| View shuttle                           | yes   | yes     | yes        |
| Load / unload                          | yes   | **no**  | yes        |
| Auditor dashboard and history          | yes   | yes     | **no**     |
| List/create users, change roles        | yes   | no      | no         |
| Reset passwords, deactivate/reactivate | yes   | no      | no         |

Enforcement is on the API through role permission classes. The UI hides
inaccessible navigation and renders an "Access denied" screen for forbidden
routes, but direct API calls from an auditor or technician still return `403`.

## 5. Workflows and validation

### Load

1. Technician or admin opens the Load dialog from the header or from a free
   cell.
2. Required fields: pallet number, barcode, item name, quantity, destination.
3. Destinations are limited to existing, non-transfer, currently free cells.
4. The API revalidates everything inside a transaction:
   - location exists and is not `A1`;
   - location has no active pallet;
   - pallet number and barcode are unique;
   - quantity is an integer from 1 to 100,000.
5. On success the pallet is stored, a `LOAD` movement is written from `A1` to the
   destination, and the API returns the pallet plus a message.
6. An occupied destination returns `409 Conflict` with a refresh instruction.
   Field validation returns `400` with field-level messages.
7. The dialog disables submission while the request is in flight to avoid
   accidental duplicate submissions.

The phrase "palletized at A1 and transferred" is represented in the success
message and audit log; because operations are immediate, no intermediate A1
occupancy state is persisted.

### Unload

1. A technician selects an occupied storage cell and chooses Unload.
2. The confirmation names the pallet and warns that it leaves stock.
3. The API locks the location, finds its active pallet, marks it `REMOVED`,
   clears its location, records `last_location_code` and `removed_at`, and writes
   an `UNLOAD` movement from the cell to `A1`.
4. Empty locations and `A1` return `400`; auditors receive `403`.
5. The drawer closes and the map returns the cell to free.

No separate "tray clear" step exists, matching the brief.

### Map and freshness

- The UI polls `/api/locations/` every 3 seconds while the tab is active.
- Mutations invalidate the query and refetch immediately.
- Window focus also refetches.
- The UI shows "Live · updated" and a refresh indicator.
- Polled data keeps an open drawer in sync: if another session unloads the
  selected pallet, the drawer changes to the free state.
- The map uses green/red **plus** icons and `FREE`/`OCCUPIED` text, so colour is
  not the only indicator. `A1` is blue with a swap icon and "TRANSFER".

### Shuttle

- One database-backed shuttle is displayed with identifier, status and battery.
- All roles can view it; no editing, simulation or hardware calls.

### Auditor dashboard

- Current occupied/free counts, utilisation, pallet and unit totals.
- Seven-day line chart for occupied and free capacity.
- Per-row occupancy, oldest pallet, and recent load/unload operations.
- Read-only; technicians cannot reach it.

### User administration

- Admins create auditor or technician accounts with a username and password.
- Passwords are checked by Django's validators (minimum length 8, common-password
  and similarity checks).
- Role changes are allowed only between auditor and technician.
- Reactivation restores login without restoring old passwords or tokens.
- Password resets delete all existing tokens for that user.
- Guards: no self-deactivation, no self role change, no demotion of an admin
  through the API, and at least one active administrator must remain.
- Admin accounts are seeded; the user API intentionally creates only auditors and
  technicians.

## 6. Historical occupancy semantics

A **daily value** is the number of the 24 storage locations holding an active
pallet at **23:59 UTC** on that date. Free capacity is `24 - occupied`.

- The API returns a contiguous window of days ending today.
- Past days come from `OccupancySnapshot` rows.
- **Today is always computed live** from current pallets, so the chart's last
  point always agrees with the map.
- Missing historical rows are returned with `null` values and `source: "missing"`
  rather than being invented.
- On a fresh seed, six prior days are created deterministically. The most recent
  historical point is set to the seeded stock count, and today's live point
  continues from it. The earlier values (`12, 10, 11, 9, 7`) are illustrative
  sample history, not a reconstruction of past pallet placements.
- `python manage.py record_snapshot` can append or update a day's snapshot. A
  production scheduler could call it near end of day. This assessment seeds the
  history so evaluation is reproducible without waiting a week.

The chart therefore answers: "How full was the warehouse at the end of each of
the last seven days, and how does today's live state compare?"

## 7. Consistency and concurrency

- Load and unload run inside `transaction.atomic`.
- The destination/source location row is selected with `select_for_update()`.
- A partial unique constraint
  `UniqueConstraint(location, condition=status="IN_STORAGE")` is the final
  protection against two active pallets in one cell.
- Duplicate pallet numbers and barcodes are protected by unique columns.
- A race that slips past the friendly checks becomes an `IntegrityError`, which
  the service converts to `409` with a "refresh and retry" message.
- SQLite serializes writes and treats `select_for_update` as a no-op, but the
  constraint still prevents duplicates. PostgreSQL provides real row locking.
- The UI is not the source of truth: a stale map cannot place a second pallet in
  an occupied cell.

## 8. Authentication and security decisions

- DRF **TokenAuthentication** is used instead of session cookies or JWT because
  the UI and API are deployed on different origins. Token headers avoid
  cross-site cookie and CSRF complexity, and the browser does not need refresh
  token rotation.
- Tokens are stored in `localStorage` and attached by the API client. The
  trade-off is exposure to XSS; the demo uses no third-party scripts, all
  rendering is React-escaped, and the API is HTTPS in hosting. A production
  system might use an httpOnly cookie with CSRF protection or short-lived JWTs.
- DRF's built-in token table is one token per user. Multiple tabs/roles of the
  same account share the token; different roles/users have independent tokens,
  which is enough for the live cross-session requirement. Logging out ends all
  sessions for that account. Deactivation and password reset delete the token.
- A global `401` handler clears the local session and returns the user to login.
- Login is throttled (60 attempts/minute per address) to slow brute force without
  blocking a full evaluation run.
- Password changes and account creation use Django's password validators.
- CORS is an explicit origin allowlist; credentials are not used.
- Secrets and hosted demo passwords live only in environment variables and are
  absent from both repositories, docs and test output.
- The web UI never decides permissions alone; backend role checks decide every
  protected action.

## 9. Assumptions

1. One pallet per storage cell; one warehouse and one shuttle.
2. `A1` is always available and holds no persistent stock.
3. Pallet numbers and barcodes are global identifiers, even after removal.
4. Unloaded pallets remain for audit but are not stock.
5. Operations complete synchronously; no shuttle animation or hardware state.
6. Shuttle status and battery are stored values, not simulated.
7. Historical days are sample data; only today is guaranteed to match current
   placements.
8. Admin accounts are provisioned by seeding; the admin UI manages only
   auditors and technicians.
9. Removing access means deactivation, not deletion.
10. Three-second polling is sufficient for the five-second cross-session
    requirement under normal local/network conditions.
11. Mobile users need the same functions as desktop users, with the map,
    dialogs and navigation adapting to narrow screens.

## 10. Trade-offs

| Decision                       | Benefit                                          | Cost                                                                           |
| ------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Token auth                     | Simple cross-origin setup; no CSRF/cookie issues | Token in localStorage; one token per account; logout ends all account sessions |
| Polling                        | Simple, robust, no server push infrastructure    | Up to 3 seconds of staleness; repeated requests                                |
| Global unique identifiers      | Unambiguous audit trail                          | Cannot reuse a pallet number after unload                                      |
| Soft removal of pallets/users  | Preserves history and auditability               | More rows; "delete" is not literal                                             |
| Synthetic seeded history       | Reproducible seven-day chart on a fresh DB       | Does not reconstruct real past placements                                      |
| SQLite local / Postgres hosted | Zero-setup local evaluation; durable hosted data | Slight locking differences; documented                                         |

## 11. Deferred work

Not required by the brief and intentionally not implemented:

- WebSockets/SSE live updates;
- pallet editing, moving between cells, or a multi-step task queue;
- physical shuttle integration, battery simulation or animation;
- automatic daily snapshot scheduling (the command exists; no cron is bundled);
- hard deletion of users, audit export or pagination/search on very large data;
- multiple warehouses, multiple shuttles or custom grid dimensions;
- refresh-token rotation or SSO;
- internationalisation.

## 12. Testing approach

- **Backend:** 70 Django tests cover auth, roles, map, load/unload success and
  failures, duplicates, transfers, constraints, dashboard/history and user
  administration.
- **UI:** 14 Playwright tests run against real local servers with a fresh
  database. They use API setup/cleanup, assert visible UI outcomes, cover
  cross-session polling within five seconds, direct API `403` enforcement and a
  375×812 mobile viewport.
- The suite runs serially because there is a single warehouse. Test data uses
  unique identifiers and cleanup hooks so repeated runs remain safe.
- A full JSON report is committed at `docs/playwright-results.json`; the default
  reporter output is also produced for the evaluator.

## 13. Local versus hosted behaviour

- Local evaluation uses SQLite through `SQLITE_PATH`; the seed is idempotent and
  creates no duplicate demo data.
- Hosting uses a free **Render PostgreSQL** instance via `DATABASE_URL`. The API
  runs on a free Render web service under Gunicorn, with `DEBUG=0`, WhiteNoise
  for admin assets and explicit allowed hosts/origins. The hosted API is
  `https://wms-api-5ed0.onrender.com`.
- The free database expires on 2026-12-28, which covers the required 14-day
  hosted demonstration. The free web service sleeps and cold-starts after
  inactivity; that affects only the manual hosted demo, not local evaluation.
- The UI is a static Vite build on Vercel with an SPA rewrite, deployed with the
  Vercel CLI and built against the hosted API URL:
  `https://wms-frontend-flax.vercel.app`. Because GitHub auto-deploy is not
  connected, a new commit requires a redeploy to update the hosted site.
- The same source runs locally with SQLite; no application behaviour depends on
  the hosting provider.
