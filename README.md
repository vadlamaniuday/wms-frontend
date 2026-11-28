# Warehouse Management System — UI

React + TypeScript frontend for a 5×5 warehouse floor with role-based access,
live map polling, pallet loading/unloading, auditor reporting and user
administration.

| Item | URL |
| --- | --- |
| Hosted UI | https://wms-frontend-flax.vercel.app |
| Hosted API | https://wms-api-5ed0.onrender.com |
| Browser login | https://wms-frontend-flax.vercel.app/login |
| API repository | https://github.com/vadlamaniuday/wms-backend |
| UI repository | https://github.com/vadlamaniuday/wms-frontend |

## Features

| Role | Capabilities |
| --- | --- |
| **Admin** | Everything below, plus create users, assign auditor/technician roles, reset passwords, deactivate/reactivate access. Cannot deactivate self or remove the last admin. |
| **Auditor** | Read-only map and pallet details, shuttle status, auditor dashboard with current occupancy and seven-day history. |
| **Technician** | Warehouse map, pallet details, load and unload operations, shuttle status. |

- Responsive 5×5 map with labels, legend, colour **and** text/icon status.
- `A1` is visually distinct as the transfer point.
- Map polls every 3 seconds while the tab is active and refreshes after every
  operation.
- Load dialog validates pallet number, barcode, item, quantity and free
  destination; server errors appear inline.
- Unload confirms that the pallet leaves warehouse stock.
- Pallet details drawer includes barcode, item, quantity, loader and timestamps.
- Dashboard chart shows occupied and free capacity over seven days.
- Playwright suite covers authentication, operations, validation, permissions,
  polling, dashboard, shuttle, user administration and mobile layout.

## Stack and supported runtimes

| Item | Value |
| --- | --- |
| Node.js | 20+ (tested on 26.13.1; Node 20/22 LTS recommended) |
| npm | 10+ |
| React | 19 |
| TypeScript | 6 |
| Vite | 8 |
| MUI | 9 |
| Router | React Router 7 |
| Data / polling | TanStack Query 5 |
| Charts | Recharts 3 |
| E2E | Playwright (Chromium) |

Python 3.12/3.13 is required for the API repository.

## Local setup

Start the API first; see the API repository README for migrations and
`seed_demo`.

```powershell
# API (separate terminal)
python manage.py runserver 127.0.0.1:8000 --noreload

# UI
npm install
$env:VITE_API_BASE_URL = "http://127.0.0.1:8000"
$env:HOST = "127.0.0.1"
$env:PORT = "5173"
npm start
```

Open `http://127.0.0.1:5173/login`.

`npm start` runs the Vite development server. `HOST` and `PORT` are read in
`vite.config.ts`; `strictPort` is enabled so a busy port fails clearly rather
than silently moving.

### Demo accounts

Usernames are listed here; passwords are supplied separately and are not stored
in either repository.

| Role | Username |
| --- | --- |
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Locally, the API's `seed_demo` reads `EVAL_ADMIN_USERNAME`,
`EVAL_ADMIN_PASSWORD`, and the matching auditor and technician variables.
Copy `.env.test.example` to `.env.test` for local Playwright runs and fill in
your own disposable passwords; `.env.test` is gitignored.

## Environment variables

### Build / runtime

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API endpoint used by the browser. Preferred name. |
| `REACT_APP_API_BASE_URL` | Alternative supplied by the evaluation harness. |
| `API_BASE_URL` | Fallback API endpoint. |
| `HOST` | Dev server host, default `127.0.0.1`. |
| `PORT` | Dev server port, default `5173`. |

Resolution order in `vite.config.ts`:
`VITE_API_BASE_URL` → `REACT_APP_API_BASE_URL` → `API_BASE_URL` → local default.
Values are injected at dev-server start or production build time.

### Tests

| Variable | Purpose |
| --- | --- |
| `UI_BASE_URL` / `BASE_URL` | UI under test; evaluator supplies this. |
| `API_BASE_URL` | API under test; evaluator supplies this. |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Full JSON report path. |
| `EVAL_ADMIN_USERNAME` / `EVAL_ADMIN_PASSWORD` | Demo admin credentials. |
| `EVAL_AUDITOR_USERNAME` / `EVAL_AUDITOR_PASSWORD` | Demo auditor credentials. |
| `EVAL_TECHNICIAN_USERNAME` / `EVAL_TECHNICIAN_PASSWORD` | Demo technician credentials. |
| `PLAYWRIGHT_CHANNEL` | Optional local escape hatch, e.g. `chrome`. Evaluation uses bundled Chromium. |

No real passwords or secrets are committed. `.env.example` and
`.env.test.example` contain placeholders only.

## Tests

Both servers must be running before `npm test` locally.

```powershell
npm test
```

The command:

- runs Chromium only, one serial worker;
- uses `UI_BASE_URL` or `BASE_URL` for the UI;
- reads credentials from `EVAL_*`;
- writes a full JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` (default
  `test-results/results.json`) as well as the list reporter;
- does **not** start a competing server when the evaluator supplies a UI URL;
- requires no interactive input.

Latest recorded run (2026-11-28, fresh SQLite database, UI on port 5174 and API
on port 8001):

```
14 passed (58.8s)
```

Recorded results (absolute paths removed from the full JSON report):
[`docs/playwright-results.json`](docs/playwright-results.json).

Coverage: unauthenticated redirect, invalid login, role navigation,
load/unload, duplicate validation, `A1` transfer point, cross-session update
within five seconds, auditor read-only restrictions, API `403` enforcement,
technician route guards, dashboard chart and statistics, shuttle, admin user
creation/deactivation, and a 375×812 mobile layout with no horizontal overflow.

## Evaluation harness notes

- `npm install` then `npm start`; `HOST` and `PORT` are honoured.
- `npm test` is the default noninteractive Playwright command.
- The evaluator installs Chromium through Playwright.
- The evaluator starts the UI and API before tests; `playwright.config.ts` omits
  `webServer` whenever `UI_BASE_URL` or `BASE_URL` is present.
- `evaluation.json` declares `VITE_API_BASE_URL={api_url}` and readiness path
  `/`.
- The UI links to the API through `VITE_API_BASE_URL`, with the evaluator
  fallbacks above.

## Architecture summary

The browser SPA talks to the separately hosted Django REST API using a token in
the `Authorization` header. The API owns all business rules, validation,
transactions, permissions and persistence. The UI polls the warehouse map every
3 seconds, keeps the selected cell in sync with polled data, and uses TanStack
Query invalidation after mutations.

See [`DESIGN.md`](DESIGN.md) for data relationships, permission rationale,
validation policy, concurrency handling, history semantics and trade-offs.
See [`AI_USAGE.md`](AI_USAGE.md) for the AI-assisted workflow and verification.

## Deployment

The UI is designed for Vercel:

- build command `npm run build`;
- output directory `dist`;
- `vercel.json` rewrites client routes to `index.html`;
- set `VITE_API_BASE_URL` to the hosted API URL before the build.

The API runs on Render with a free Render PostgreSQL instance; see the API
README. The hosted UI was deployed from the submitted commit with the Vercel
CLI. Free tiers may cold-start after inactivity, and the free Render database
expires on **2026-12-28**, which covers the required 14-day demonstration
window. These limits affect the hosted demonstration only, not local evaluation.

Hosted verification on 2026-11-28: all three roles signed in; the map exposed
25 cells; the auditor chart rendered two series; shuttle values loaded; the
admin user table listed the three demo accounts; no browser console or CORS
errors were observed.

## Known limitations

- DRF's built-in token model allows one token per account. Sessions for the same
  account share it, so signing out ends all of that account's sessions. Different
  users have independent tokens, which is sufficient for live cross-session map
  checks.
- Map updates use 3-second polling rather than WebSockets/SSE.
- Historical points are synthetic seeded end-of-day snapshots; today's point is
  live. Seeded history is illustrative and does not reconstruct past pallet-level
  state.
- Pallet numbers and barcodes are globally unique, including removed pallets.
- Unloading deactivates the pallet record from stock rather than deleting audit
  history.
- Admin accounts are seeded; the user API creates auditors and technicians only.
- Users are deactivated (soft removal) rather than deleted.
- Shuttle status is read-only; no battery simulation, editing or hardware
  integration.
- One warehouse and one shuttle only.
- The main JS bundle is about 556 KB minified; Dashboard and other pages are
  lazy-loaded into separate chunks.
- Automated browser coverage is Chromium only, with a mobile viewport test.
- The hosted UI is a CLI deployment, not a GitHub auto-deploy integration. A new
  push requires a redeploy to update the hosted site.
- The free Render PostgreSQL instance expires on 2026-12-28 and the free Render
  web service sleeps after inactivity, causing cold-start delays.
