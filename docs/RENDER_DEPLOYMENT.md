# PortPowerAI Render deployment

Scope: INT-03 deployment readiness, based on main `7d62fa1`. Deploy only after
review and explicit approval. The repository is exclusively
`https://github.com/PortPowerAI/PortPowerAI`. No UI or scheduler changes.

## Architecture and settings

Browser → Render static frontend → same-origin `/api/*` rewrite → Express web
service → existing Render PostgreSQL. AIS remains an outbound backend WebSocket.
The frontend uses its existing relative API URLs and needs no API environment
variable or secret. No credentialed CORS or cross-site cookie is needed.

| Setting | Backend | Frontend |
| --- | --- | --- |
| Service type | Node web service | Static site |
| Branch after approved merge | `main` | `main` |
| Root directory | Blank (repository root) | Blank (repository root) |
| Build | `npm ci --include=dev --prefix services/vessel-api && npm run build --prefix services/vessel-api` | `npm ci --include=dev --prefix apps/web && npm run build --prefix apps/web` |
| Start | `npm start --prefix services/vessel-api` | None |
| Publish directory | None | `apps/web/dist` |
| Health check | `/health` | None |
| Node version | `22.23.1` | `22.23.1` |
| Automatic deploys | Off until approved | Off until approved |
| Instances | One (AIS latest observations are in memory) | Managed CDN |
| Instance plan | Template proposes Starter; confirm before approval | Static hosting |

Keep the root blank: both builds compile `packages/core` outside their own
subdirectories. Build dependencies must be installed even with NODE_ENV=production.
Choose an always-on backend instance for uninterrupted AIS reception. Confirm its
region against the existing database (the template proposes Oregon). Do not create
a new database, import a dump, change ownership, or run a seed/migration command.

`render.yaml.example` is a review template, not an active deployment Blueprint.
The API HTTPS hostname and existing service names must be confirmed before use.
Prefer updating existing services in the dashboard to avoid duplicate resources.
Do not sync a Blueprint just to validate it: creation can start an initial deploy
even when automatic deploys are off. No database declaration or deploy hook is included.

## Environment variables

Backend only:

- `NODE_ENV=production`: enables one-hop proxy trust, secure cookies, and read-only
  startup schema validation; disables automatic scenario initialization.
- `NODE_VERSION=22.23.1`: tested runtime.
- `DATABASE_URL`: existing Render database URL, supplied through Render secrets.
  The current driver verifies TLS certificates. The verified external endpoint
  works with this policy; preserve that configuration. Render internal endpoints
  use self-signed certificates and need a separately reviewed TLS configuration
  before switching. Never set NODE_TLS_REJECT_UNAUTHORIZED=0 or disable certificate
  validation globally. Do not append SSL options that silently weaken verification.
- `SESSION_SECRET`: at least 32 random characters. Preserve the existing secret
  on redeploy to retain session validity. Rotating it intentionally logs users out.
- `AISSTREAM_API_KEY`: required for live reception, optional for manager planning.
  Missing credentials leave live AIS unavailable; they do not stop the API.
- `PORT`: supplied by Render; no manual value needed.

Frontend: only `NODE_VERSION`. Never add database/session/AIS secrets or `VITE_*`
secret values. `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` are legacy
local alternatives; use DATABASE_URL in production. Manager seed credentials
are not deployment variables. Do not run either manager or arrival seed script.

## API routing and sessions

Add these **Rewrite** rules to the static site in this order, replacing the
placeholder with the actual backend origin (no trailing slash):

| Source | Destination |
| --- | --- |
| `/api/*` | `https://<actual-backend-host>/api/*` |
| `/*` | `/index.html` |

These must be rewrites, not redirects. Preserve the `/api` prefix, query string,
request method/body, Cookie and Set-Cookie headers. Do not route `/api/*` to the
SPA or cache personalized API responses. Set `Cache-Control: private, no-store`
on static-site `/api/*`; Express sets the same response policy.

Production trusts one proxy hop before session middleware. The HTTPS proxy must
set X-Forwarded-Proto=https. Cookies remain host-only, HttpOnly, Secure,
SameSite=Lax, Path=/ and eight-hour lifetime. PostgreSQL remains the session store;
production will not create its table. Logout destroys the stored session and
expires the cookie with matching attributes. Local Vite proxy behavior is unchanged.

## Existing database preflight and preservation

Build the backend first, then run from `services/vessel-api`, with the existing
DATABASE_URL available securely:

```sh
npm run db:check
```

This opens a read-only transaction, checks required tables/columns using LIMIT 0,
and rejects scenarios awaiting relational migration. It does not return account
records, print credentials, connect AIS, create sessions, migrate, or seed data.
Production startup performs the same check before listening. Development retains
the existing initializer. The standalone migration command still exists, but is
not part of this deployment procedure.

The versioned migrations cannot provision a fresh database: identity/AIS schema
and operating_scenarios.port_id are not fully defined, and startup's old initializer
only ran 001/002, not 003. If preflight fails, stop and review the existing schema;
do not run migrations speculatively. Take/verify a recoverable database backup
before any separately approved schema work. No schema changes are in this patch.

## Validation before approval

From the repository root, run sequentially (the pre-hooks share core build output):

```sh
npm run build --prefix apps/web
npm test --prefix apps/web
npm run lint --prefix apps/web
npm run build --prefix services/vessel-api
OPERATIONS_POSTGRES_TEST=0 BERTH_POSTGRES_TEST=0 npm test --prefix services/vessel-api
npm test --prefix packages/core
git diff --check
```

Auth regression tests use the actual production app, Argon2 password verification,
session middleware and PostgreSQL session adapter with synthetic storage. They
exercise forwarded HTTPS, cookie flags, repeated /me requests, session rotation,
logout/replay rejection, HTTP cookie refusal, no credentialed CORS and no-store.
They do not claim to test Render's edge or real PostgreSQL session writes.
Database preflight tests cover ready schema, missing schema and pending migrations
without writes. Opt-in database-writing suites stay disabled on the existing DB.

After approval and a manual deploy, verify in a browser on the **frontend URL**:

1. `/api/auth/me` returns JSON 401 before login, never index.html. `/health` on
   the backend returns 200 (liveness only, not continuous DB/AIS readiness).
2. Sign in with each existing manager account. Check the frontend-origin cookie
   is Secure/HttpOnly/Lax and API responses have no-store. Refresh/deep-link to
   the assigned port's equipment, arrivals, berths and calendar pages.
3. Confirm GET, POST, PATCH and DELETE requests traverse the rewrite correctly
   using a separately approved test record. Do not alter existing operational
   records merely to smoke-test. Verify port isolation and failed-login behavior.
4. Confirm /me after refresh, then after a backend restart with the same secret
   and database. Logout, refresh, and confirm old sessions no longer authenticate.
5. Inspect existing planning inputs/optimizer without changing the algorithm.
   Verify no double booking and unavailable equipment handling with synthetic tests.
6. Confirm AIS connection/subscription and fresh observations when credentials
   are supplied. A restart empties the latest-observation memory until new AIS
   messages arrive; stored position history remains in PostgreSQL.

Hosted cookie forwarding, all-method rewrite behavior, real browser deep links,
real session persistence across restart and live AIS require this hosted smoke
test. Passing local tests alone is not a production acceptance claim.

## Remaining production decisions and rollback

Local verification for this patch: frontend and backend production builds passed;
four frontend test files passed; backend tests reported 25 passes and two opt-in
PostgreSQL-writing tests skipped; the core scheduler suite passed. Frontend lint
completed with existing warnings, and Vite reported its existing large-chunk
warning. YAML parsing, rewrite ordering/configuration checks, and `git diff --check`
passed. `npm run db:check` passed against the existing configured Render PostgreSQL
endpoint using a read-only transaction. No hosted deployment or real session write
test was performed, and the clean `npm ci` deployment install has not been run.

- Existing `PUT /api/operations/scenarios/:id` is unauthenticated. Publishing the
  API publicly exposes scenario writes. This is a public-production blocker:
  agree on authorization for that legacy planner in a separate reviewed change
  or restrict access at an approved gateway before launch. This patch does not
  silently remove the existing planner's access.
- GitHub organization access is required to publish the branch and PR. Never
  substitute the old personal repository.
- Confirm actual Render service URL/names, hosted routing, and backup status.
- Database credentials disclosed outside the secret store must be rotated in
  Render and the service secret updated before deployment.
- Use one always-on AIS backend. Brief overlapping instances during rolling
  deploys may both receive observations; multi-instance ingestion coordination
  is not addressed here. Login rate limiting is also not currently implemented.

For an application rollback, select the prior verified deployment in Render
without touching the database or restoring data. Before reverting to an older
backend, review its startup behavior: pre-fix versions run initialization on boot.
Do not rotate SESSION_SECRET during an ordinary rollback. Do not run seed scripts.

References: [Render monorepos](https://render.com/docs/monorepo-support),
[rewrites](https://render.com/docs/redirects-rewrites),
[Blueprint fields](https://render.com/docs/blueprint-spec),
[PostgreSQL connections](https://render.com/docs/postgresql-creating-connecting),
[Express secure sessions](https://expressjs.com/en/resources/middleware/session/).
