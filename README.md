# TrustDesk

An AI support workspace for reviewing customer tickets, drafting policy-backed replies and approving sensitive actions.

## Run the backend

Use Node.js 24 and npm. From the repository root in PowerShell, run

```powershell
cd backend
npm ci
Copy-Item .env.example .env -NoClobber
npm run build
npm start
```

Keep an existing .env if you already have one. For development use `npm run dev` instead of `npm start`.

Open [Swagger UI](http://localhost:3000/docs/) and expand GET /health. Select **Try it out** and **Execute**. A running API returns HTTP 200 and `{"status":"ok"}`. The [OpenAPI document](http://localhost:3000/openapi.json) describes the current endpoints.

## Check local services

Liveness works without a database. For PostgreSQL and Redis, install Docker with Compose v2 and run these commands from backend after building. The local credentials in .env.example match the loopback-only development services.

```powershell
docker compose -f ../compose.yaml up -d --wait
npm run check:services
docker compose -f ../compose.yaml down
```

The check runs a SQL query and sends Redis a PING. Named volumes preserve data across restarts.

## Verify changes

From backend, install the browser once with `npx playwright install chromium --only-shell`. Then run

```powershell
npm run format:check
npm run lint
npm run build
npm test
npm run test:e2e
```

Playwright starts the compiled API on port 3199 and exercises Swagger UI in Chromium. GitHub Actions also checks the Compose services on pushes and pull requests.

## Load the demo data

After building the backend and configuring its .env, run these commands from backend against your local demo database.

```powershell
docker compose -f ../compose.yaml up -d --wait
npm run db:migrate
npm run db:seed
```

The [Airtribe TrustDesk fixtures](https://github.com/airtribe-projects/trustdesk-capstone/tree/main/data) in `data/` supply 6 customers, 6 orders, 8 tickets, 8 documents and 6 tools. The initial import inserts 34 rows in one transaction. Repeating it skips existing IDs and preserves edits. Use a fresh database to test changed fixtures. Ticket evaluation labels stay outside the database. The adversarial vendor note is intentionally untrusted test content.

Policy windows use the ticket date in Asia/Kolkata, matching the supplied timestamps. A window alone cannot establish eligibility. The caller must check product restrictions and determine whether the hardware qualifies for the six-month extension.

## Configuration and conventions

Copy each package's .env.example to .env inside that same package. Keep local files out of Git. Restart the affected process after changing a value.

- backend/.env controls PORT, LOG_LEVEL, FRONTEND_ORIGIN, JSON_LIMIT_KB, DATABASE_URL, REDIS_URL and service timeouts in milliseconds. Use one exact frontend origin.
- frontend/.env controls DEV_PORT and the public VITE_API_BASE_URL and VITE_APP_NAME. Vite exposes VITE_ values to browsers. Keep credentials and provider keys exclusively on the server. Match DEV_PORT to FRONTEND_ORIGIN and the API URL to PORT.
- backend/src/modules/policy/constants.ts holds the policy thresholds and product classifications. Review these alongside the policy documents and boundary tests. Missing accessory prices require review when the price affects the extension.

GET /health reports liveness. GET /ready checks PostgreSQL and Redis and returns 200 with a data object or 503 with an error object. API errors include error.code and error.message. Use the X-Request-Id response header to locate a request in server logs.

Use kebab-case source filenames, camelCase variables and verb-led functions, PascalCase types and classes, and UPPER_SNAKE_CASE environment keys and fixed policy constants. Keep Airtribe field names and framework entry points compatible with their contracts. Prefer direct, focused implementations. Extract shared rules when they repeat.

Run npm run typecheck from backend after npm run build to include tests and configuration files. Evaluation cases live in data/eval_cases.jsonl. The fixture tests validate references independently of production seed data.

## Sign in and browse tickets

Use the backend directory. Set JWT_SECRET to a private random value (at least 32 characters) in backend/.env. Set DEMO_AGENT_EMAIL and a unique DEMO_AGENT_PASSWORD (12 characters minimum, 72 UTF-8 bytes maximum). Generate each secret independently with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Keep these values out of frontend settings and version control.

After installing dependencies and configuring the local database, run

```powershell
docker compose -f ../compose.yaml up -d --wait
npm run build
npm run db:migrate
npm run db:seed
npm run db:seed:agent
npm start
```

Agent provisioning is explicit. Repeating it keeps existing password hashes unchanged. Changing the demo password in .env does not rotate an existing account's password.

1. Open [Swagger UI](http://localhost:3000/docs/) and execute POST /api/auth/login with your email and password.
2. Copy data.accessToken into **Authorize**. Swagger supplies the Bearer prefix. GET /api/auth/me returns the active agent.
3. Try GET /api/tickets with q=earbuds, status=open and channel=email. Page numbers start at 1 and limit defaults to 20 (maximum 100). The total counts all matches. Search covers subject, ticket ID, order ID and customer name.
4. Open GET /api/tickets/tkt_9001 for the message, customer and order. Missing orders are returned as null.

Access tokens expire after JWT_TTL_SECONDS (default 1800). Disabling an agent blocks subsequent requests. Login throttling is per IP and process. A multi-instance deployment needs shared throttling. There is no refresh token or individual token revocation. Public routes include health, readiness and documentation.

## Support workspace

Start the API and provision the demo user as described above. In another terminal run these commands from the project root.

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173 and sign in with the demo credentials you configured in backend/.env. The session lives in memory. Reloading or signing out clears it. Use the overview cards to open a filtered queue. Search matches ticket subjects, ticket IDs, order IDs and customer names. Selecting a row opens the original message and linked records.

Run `npx playwright test -c ui.playwright.config.ts` from backend with both packages installed and Chromium available. These desktop and mobile browser checks intercept API requests using the supplied fixtures. The separate backend integration checks exercise PostgreSQL and real login.

## Backend architecture

The Express application composes feature modules in backend/src/modules. Auth and tickets keep route registration in routes.ts, HTTP handling in controller.ts, business decisions in services and Prisma queries in repository.ts. Middleware resolves the active agent from the database on protected requests. Policy calculations stay independent of HTTP and persistence. The evaluation loader reads expected answers separately from production data.

PostgreSQL enforces customer and order ownership with a composite foreign key. A ticket without an order is allowed. The ticket index follows the newest-first sort with ticket ID as the tie breaker. SQL checks enforce nonnegative totals, chronological order dates and positive invitation lifetimes. Apply the migrations with npm run db:migrate before starting the API.

## Inviting an agent

Set INVITE_MANAGER_EMAIL to an existing active agent email in backend/.env and restart the API. Only that agent can create private invitation links. INVITE_TTL_HOURS defaults to 24. Share the link privately. Creating a replacement invalidates the previous link. Signup requires the invite, a name and a password. The database stores a token digest and consumes the invitation in the same transaction that creates the account.
