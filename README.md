# HireFlow

A modern recruitment workspace built with Next.js App Router, React, TypeScript, Tailwind CSS, PostgreSQL, Prisma, and OpenAI. A responsive, Linear / Notion inspired interface with a working browser-local demo and database-backed API routes.

## Start the demo

Use Node.js 24 LTS (see `.nvmrc`).

```sh
npm ci
npm run db:generate
npm run dev
```

Open http://localhost:3000. Leave `DATABASE_URL` unset for demo mode. Demo changes persist in localStorage on this browser and can be reset in Settings. Demo candidate identities and match scores are fictional. Resume matching in demo mode uses an explicitly labeled keyword preview.

## Features

- Overview with workspace totals, hiring activity, funnel, candidate profiles, and upcoming interviews.
- Jobs with department filters, grid/list views, publishing, and drafts.
- Searchable candidate directory, detailed profiles, and CSV export.
- Drag-and-drop pipeline plus keyboard-accessible stage selection.
- Interview scheduling, meeting links, cancellation, and local timezone display.
- Department analytics and application-to-hire conversion.
- Candidate portal with skill-based recommendations, applications, and live status tracking.
- Recruiter/candidate registration, sign-in, ownership authorization, and profile updates in live mode.
- Server-side structured OpenAI resume extraction; deterministic skill-overlap scores.
- Mobile navigation, accessible form labels, modal keyboard handling, and reduced-motion support.

## Connect PostgreSQL

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to a PostgreSQL connection string. Use a provider connection pool for serverless hosts.
3. Set `SESSION_SECRET` to a unique random value of at least 32 characters. For example: `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`.
4. Run `npm run db:deploy` to apply the included migration.
5. Restart the app and create an account at `/register`.

Each recruiter manages their own jobs and applications. Candidates can browse all open jobs and can apply once per job. This is a single-owner recruiting workspace model; organization invitations and shared team membership are not implemented.

Optional starter jobs:

```powershell
$env:SEED_PASSWORD="choose-a-unique-password-at-least-10-characters"
npm run db:seed
```

Seed login: `recruiter@hireflow.local` using the password you supply. No fixed passwords are committed. Re-running the seed does not overwrite existing records.

## Connect OpenAI

Set `OPENAI_API_KEY` on the server and optionally `OPENAI_MODEL` (default `gpt-4.1-mini`). Resume parsing accepts pasted text up to 20,000 characters and returns validated structured facts. Uploaded PDF/DOCX extraction is not included. Only professional skills contribute to scores. Matching is an aid to human review and does not make hiring decisions.

The browser never receives the API key. Live resume text is sent to OpenAI only on an explicit Analyze action. A missing key returns a helpful 503 response.

## Routes

| Route                 | Screen                                |
| --------------------- | ------------------------------------- |
| `/`                   | Recruiter overview                    |
| `/jobs`               | Job management                        |
| `/candidates`         | Talent directory                      |
| `/pipeline`           | Application board; supports `?job=ID` |
| `/interviews`         | Scheduling                            |
| `/analytics`          | Recruitment metrics                   |
| `/portal`             | Candidate jobs and applications       |
| `/settings`           | Profile and connection status         |
| `/login`, `/register` | Authentication                        |

See [API reference](docs/API.md) for endpoint methods, bodies, roles, and errors.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Browser tests use the installed Microsoft Edge by default. Override `PLAYWRIGHT_CHANNEL=chromium` and run `npx playwright install chromium` to use bundled Chromium. The E2E suite expects demo mode without a database. `npm run start` serves the production build. Use `npm run db:migrate -- --name change_name` when changing the schema locally, then commit the generated migration.

## Deployment

1. Push to your GitHub repository and import into Vercel or a Node.js host.
2. Use Node.js 24, install command `npm ci`, build command `npm run build`, and start command `npm run start` for Node hosting.
3. Configure `DATABASE_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_APP_URL` (the canonical HTTPS domain), and optional OpenAI variables in the hosting environment. Never expose secrets with a `NEXT_PUBLIC_` prefix.
4. Run `npm run db:deploy` in a release step with access to the production database before serving traffic. Migrations are intentionally separate from the build.
5. Create a recruiter account and verify candidate registration/application with a separate account.

Live cookie sessions use HttpOnly, SameSite=Lax, a seven-day expiry, and Secure in production. Mutations enforce same-origin requests; recruiter access is checked on each protected API operation. Registration permits either role, with isolated recruiter ownership. This starter does not include email verification, password recovery, SSO, audit logs, billing, email delivery, or external calendar sync. Interview scheduling saves internal records; it does not send invitations. Add a shared rate limiter before scaling beyond one server process. Resume retention and account deletion policies should be implemented for your organization before collecting real applicant information.

## Structure

```text
src/app/[[...slug]]/       Validated UI routes
src/app/api/[[...path]]/   API handlers and authorization
src/components/           Interactive recruitment workspace
src/lib/                  Authentication, Prisma, schemas, demo records
prisma/                   PostgreSQL schema, migration, optional seed
tests/                    Domain and browser interaction tests
docs/API.md               Integration contract
.github/workflows/ci.yml  Automated quality checks
```

Framework references: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [Prisma Client generation](https://www.prisma.io/docs/orm/v6/prisma-client/setup-and-configuration/generating-prisma-client).
