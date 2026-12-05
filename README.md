# Learner Progress MVP

A "My progress" page that shows a learner their in-progress courses — completion, time left, and last activity — so they can pick up where they left off.

- **Backend:** TypeScript + Express (`backend/`), in-memory seed data
- **Frontend:** React + Vite (`frontend-react/`)
- Product decisions: [`PRODUCT.md`](./PRODUCT.md) · AI usage: [`AI_USAGE.md`](./AI_USAGE.md) · Original brief: [`SPEC.md`](./SPEC.md)

## Run it

Requires **Node.js 20+** (tested on 22) and free ports **3001** (API) and **5173** (UI).

```bash
# Terminal 1 — API on http://localhost:3001
cd backend && npm install && npm run dev

# Terminal 2 — UI on http://localhost:5173
cd frontend-react && npm install && npm run dev
```

Open **http://localhost:5173**.

Tests: `cd backend && npm test` (also run by GitHub Actions on push, along with the frontend build — see `.github/workflows/ci.yml`)

## What to try

Use the **Viewing as** dropdown (it stands in for a signed-in user):

| Learner | What you'll see |
|---------|-----------------|
| 1 | Three in-progress courses, most recent first. One is flagged **Inactive** (no activity in 30+ days). Two courses are both 50% complete but show different time left (~50 min vs ~10 min). |
| 2 | A single in-progress course |
| 3 | Empty state — the learner has courses, but none in progress |
| 999 | Error state — unknown learner (API returns 404) |

- Stop the API to see the "can't reach the service" error with **Try again**.
- Each successful load logs a `course_progress_viewed` analytics event as JSON in the browser console (`[analytics] {...}`).

## API

`GET /api/learners/:learnerId/progress`

```json
{
  "learnerId": 1,
  "courses": [
    {
      "courseId": "course-onboarding",
      "title": "New Hire Onboarding",
      "completionPercentage": 50,
      "lastActivityAt": "2026-12-01T01:31:31.052Z",
      "status": "in_progress",
      "isStale": false,
      "estimatedMinutesRemaining": 50
    }
  ]
}
```

| Status | When |
|--------|------|
| 200 | Known learner (possibly an empty `courses` array) |
| 400 | Learner ID isn't a plain positive integer (`abc`, `0`, `-1`, `1.5`, `0x1`, `1e2`), or the request is malformed (broken URL encoding, invalid JSON body) |
| 404 | Unknown learner |

Errors use the shape `{ "error": "readable message" }`.

## Layout

```
backend/
  src/services/progressService.ts   business rules (filter, completion, stale, time left)
  src/routes/progressRoutes.ts      route + learner ID validation
  src/data/seed.ts                  in-memory demo data (learners 1, 2, 3)
  tests/                            API contract, learner ID validation, malformed requests, extra-rule tests
frontend-react/
  src/App.tsx                       page, states, learner switcher
  src/api.ts                        fetch + error mapping
  src/analytics.ts                  console analytics stub
  src/format.ts                     relative time, time-left labels
```
