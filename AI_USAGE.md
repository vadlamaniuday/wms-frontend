# AI usage

This file records the actual AI-assisted workflow used to build the submission.
It does not include private prompts, conversation exports or token logs.

## Tools used

| Tool                                                    | Use                                                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| OpenCode desktop coding agent                           | Primary implementation environment: planning, code generation, refactoring, test writing, documentation and command execution. |
| DeepSeek V4.1 Flash (`opencode-go/deepseek-v4.1-flash`) | Model driving the coding agent.                                                                                                |
| Playwright + bundled Chromium                           | Automated end-to-end suite and JSON reporting.                                                                                 |
| Django test runner                                      | Backend unit/API test suite.                                                                                                   |

## Division of work

| Activity                                                                                                                                                                            | Owner                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Reading the brief, planning, brainstorming, interpreting the warehouse rules, choosing the stack and hosting direction, deciding scope and trade-offs, and approving each phase     | Me (Vadlamani Uday Kumar) |
| Implementation: writing and refactoring the backend and frontend code, writing and running the automated tests, executing commands, fixing failures, and drafting the documentation | Opencode [DeepSeek]       |
| Final review, acceptance of each phase, and the ability to explain and modify the submitted system without AI assistance                                                            | Me (Vadlamani Uday Kumar) |

Planning, brainstorming and trade-offs were driven by me. OpenCode converted my
decisions and specifications into working code and tests. Implementation and
testing were done in OpenCode, with me reviewing the results at the end of each
phase.

## Implementation and testing supported by AI

- Writing Django models, migrations, services, serializers, views, URLs,
  management commands, settings and backend tests.
- Writing the React/TypeScript application: routing, auth context, API client,
  responsive MUI shell, warehouse map, dialogs, dashboard, shuttle and user
  administration.
- Writing, configuring and debugging the Playwright suite, fixtures and 14 tests.
- Running commands, inspecting failures and applying corrections.
- Drafting `README.md`, `DESIGN.md`, `AI_USAGE.md` and the API README from my decisions.

## Verification performed

- **Backend tests:** `python manage.py test` — **70 tests passing**.
- **Frontend lint/build:** `npm run lint` and `npm run build` — clean.
- **Seed idempotency:** `seed_demo` run twice; accounts updated, pallets/history
  not duplicated.
- **SQLite isolation:** migrations and seed run against a fresh `SQLITE_PATH`.
- **Fresh-database E2E:** UI on port 5174 and API on port 8001, fresh SQLite file,
  `npm test` — **14 tests passing in 58.8 seconds**, 0 skipped, 0 flaky.
- **Two earlier consecutive full runs** of the 13-test suite also passed.
- **JSON reporting:** default report produced and a custom
  `PLAYWRIGHT_JSON_OUTPUT_FILE` verified.
- **Manual browser checks:** technician/auditor/admin logins, role navigation,
  route denial, warehouse load/unload, duplicate error, pallet drawer, dashboard
  chart, shuttle data, user create/role-change/reset/deactivate/reactivate, and a
  second tab observing a change within one second.
- **Cleanup:** local demo database reset and reseeded after manual test data.

## Hosted deployment verification

- **API:** Render web service `https://wms-api-5ed0.onrender.com`, deployed from
  the public GitHub repository. `/health/` reports `ok`, all seeded demo accounts
  log in, the API returns 25 locations and a seven-point history.
- **Database:** Render PostgreSQL free instance, connected through `DATABASE_URL`
  with no application code changes. It expires on 2026-12-28, which covers the
  required 14-day hosted demonstration window.
- **UI:** Vercel production deployment
  `https://wms-frontend-flax.vercel.app`, built with
  `VITE_API_BASE_URL=https://wms-api-5ed0.onrender.com`.
- **Hosted smoke test:** admin, auditor and technician each signed in; the map
  rendered 25 cells; the auditor dashboard rendered two chart series; shuttle
  values loaded; the admin user table listed all three demo accounts. No browser
  console errors or CORS failures occurred.
- Neon was the original database plan, but Google OAuth rejected the embedded
  automation browser. Because persistence is already abstracted behind
  `DATABASE_URL`, the free Render PostgreSQL instance was used instead without
  changing application code.

## Remaining uncertainty

- The hosted UI was deployed with the Vercel CLI from the submitted commit;
  GitHub auto-deploy is not connected, so future pushes require a redeploy.
- The free Render web service sleeps after inactivity and the free Render
  PostgreSQL instance expires on 2026-12-28; both limits are documented in the
  READMEs.
- Provider cold starts can make the first hosted request slow.
- Automated browser coverage is Chromium only. The mobile check uses a
  375×812 viewport, not physical iOS/Android devices or Safari.
- Historical occupancy is synthetic sample data; it is not a reconstruction of
  past pallet-level placements.
- DRF's one-token-per-account model means logging out ends all sessions for that
  account; this is documented as a deliberate limitation.
