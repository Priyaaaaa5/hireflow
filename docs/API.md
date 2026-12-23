# HireFlow API

Base URL: `/api`. JSON request/response bodies. Sessions use same-origin HTTP-only cookies. A successful login or registration sets the cookie. Include cookies with browser requests. Responses use `Cache-Control: no-store`.

When `DATABASE_URL` is absent, the API exposes health, public demo jobs, and an empty session only. Mutations return 503; the UI implements the demo locally without pretending records reached a server.

| Method | Path                | Access           | Behavior                                                            |
| ------ | ------------------- | ---------------- | ------------------------------------------------------------------- |
| GET    | `/health`           | Public           | Configuration status, demo/live mode, integration flags             |
| POST   | `/auth/register`    | Public           | Create an isolated recruiter or candidate account and session       |
| POST   | `/auth/login`       | Public           | Authenticate and set session cookie                                 |
| POST   | `/auth/logout`      | Public           | Clear session                                                       |
| GET    | `/auth/session`     | Public           | Safe user profile or `null`                                         |
| PATCH  | `/auth/profile`     | Signed in        | Update display name                                                 |
| GET    | `/jobs`             | Public           | Open jobs; signed-in recruiters get their own jobs including drafts |
| POST   | `/jobs`             | Recruiter        | Create a job owned by the current recruiter                         |
| GET    | `/jobs/:id`         | Owning recruiter | Read a job                                                          |
| PATCH  | `/jobs/:id`         | Owning recruiter | Update any validated job fields                                     |
| DELETE | `/jobs/:id`         | Owning recruiter | Delete a job and its associated applications/interviews             |
| GET    | `/workspace`        | Signed in        | Recruiter dashboard records; candidates get public open jobs        |
| GET    | `/applications`     | Signed in        | Candidate’s applications or applications to recruiter’s jobs        |
| POST   | `/applications`     | Candidate        | Apply to an open job, once per candidate/job                        |
| PATCH  | `/applications/:id` | Owning recruiter | Update application stage                                            |
| POST   | `/interviews`       | Owning recruiter | Schedule an internal interview record                               |
| DELETE | `/interviews/:id`   | Owning recruiter | Cancel an interview                                                 |
| POST   | `/ai/parse-resume`  | Owning recruiter | Extract resume facts with OpenAI and compute skills overlap         |

Recruiter candidate lists and interview calendars are included in `/workspace`. The frontend derives charts and recommendations from these records; no external analytics provider is required.

## Request examples

### Registration

```json
{
  "name": "Alex Morgan",
  "email": "alex@company.com",
  "password": "a-unique-long-password",
  "role": "RECRUITER"
}
```

`role` is `RECRUITER` or `CANDIDATE`. Passwords require 10–128 characters and are salted and hashed with scrypt. Email uniqueness is enforced in PostgreSQL. Response: `{ "user": { "id", "name", "email", "role" } }` with status 201.

### Sign-in / profile

```json
{ "email": "alex@company.com", "password": "a-unique-long-password" }
```

Profile PATCH: `{ "name": "Alex Morgan" }`.

### Create a job

```json
{
  "title": "Frontend Engineer",
  "department": "Engineering",
  "location": "Remote",
  "type": "Full-time",
  "salary": "$140k – $180k",
  "status": "Open",
  "description": "Build thoughtful and accessible interfaces with a collaborative product team.",
  "skills": ["React", "TypeScript", "Next.js"]
}
```

`type`: `Full-time`, `Part-time`, `Contract`. `status`: `Open`, `Draft`, `Closed`. Responses wrap a single record in `{ "job": ... }` or lists in `{ "jobs": [...] }`.

### Submit an application

```json
{
  "jobId": "JOB_ID",
  "name": "Jordan Lee",
  "resumeText": "At least 50 characters of professional resume text...",
  "skills": ["React", "TypeScript"]
}
```

Candidate identity comes from the session. Scores are case-insensitive exact skill overlap as a percentage of the job’s required skills. Response: `{ "application": { "id", "stage" } }` with status 201. Applying twice returns 409.

### Move an application

```json
{ "stage": "Interview" }
```

Allowed stages: `Applied`, `Screening`, `Interview`, `Offer`, `Hired`.

### Schedule an interview

```json
{
  "applicationId": "APPLICATION_ID",
  "title": "Portfolio review",
  "date": "2027-01-20",
  "time": "14:00",
  "startsAt": "2027-01-20T14:00:00.000Z",
  "duration": "45",
  "interviewer": "Alex Morgan",
  "meetingUrl": "https://meet.google.com/your-meeting"
}
```

`startsAt` is the canonical UTC ISO timestamp; the UI converts local input to UTC and converts it back for display. `date`/`time` represent user input and are validated for format. `duration` is a string: `30`, `45`, or `60`. Meeting URL is optional and must use HTTPS when supplied. Past timestamps are rejected. No email or calendar event is sent. Interview responses include `startsAt` for timezone-safe integration.

### Parse a resume

```json
{
  "jobId": "JOB_ID",
  "text": "Professional resume text between 50 and 20,000 characters..."
}
```

Response: `{ "name": "Jordan Lee", "skills": ["React"], "summary": "Professional summary", "score": 33 }`. Requires `OPENAI_API_KEY`. Structured extraction uses `OPENAI_MODEL` with a JSON schema; the server validates the output and computes the score. Instructions embedded in resume text are treated as untrusted. No automatic hiring action follows.

## Errors

```json
{ "error": "Please sign in to continue." }
```

| Status | Meaning                                                       |
| ------ | ------------------------------------------------------------- |
| 400    | Invalid JSON, invalid input, or past interview                |
| 401    | Missing or invalid session / invalid credentials              |
| 403    | Wrong role or disallowed origin                               |
| 404    | Unknown route or a record not owned by the current recruiter  |
| 409    | Duplicate email or application                                |
| 413    | Request exceeds 100 KB                                        |
| 429    | Process-local login, registration, or AI rate limit           |
| 500    | Database or integration failure; no internal details returned |
| 502    | AI returned no usable content                                 |
| 503    | Database or OpenAI integration is not configured              |

Health flags indicate environment configuration, not an active database ping. A database outage returns errors from data routes. Configure a host-level readiness probe if you need active database health checks.
