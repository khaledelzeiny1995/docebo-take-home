# Backend

Express + TypeScript API for the Learner Progress MVP. See the repo-root [`README.md`](../README.md) for running the full demo and [`PRODUCT.md`](../PRODUCT.md) for product decisions.

## Quick start

```bash
npm install
npm test          # 19 tests
npm run dev       # http://localhost:3001
```

## API

### `GET /health`

Returns `{ "status": "ok" }`.

### `GET /api/learners/:learnerId/progress`

Returns a learner's in-progress courses, most recent activity first.

```json
{
  "learnerId": 1,
  "courses": [
    {
      "courseId": "course-leadership",
      "title": "Leadership Essentials",
      "completionPercentage": 33,
      "lastActivityAt": "2026-12-03T01:31:31.060Z",
      "status": "in_progress",
      "isStale": false,
      "estimatedMinutesRemaining": 45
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

## Code

- `src/services/progressService.ts`: filtering, completion %, stale flag (> 30 days), time left, sort
- `src/routes/progressRoutes.ts`: route and learner ID validation
- `src/data/seed.ts`: in-memory demo data
- `tests/progress.api.test.ts`: provided API contract (unchanged)
- `tests/learnerIdValidation.test.ts`: extra 400 cases for learner IDs
- `tests/malformedRequests.test.ts`: 400 for broken URL encoding and invalid JSON
- `tests/progressRules.test.ts`: time-left rule

## Seed data

- **Learner 1**: 3 in-progress (one stale), 1 completed, 1 not started; the API returns 3
- **Learner 2**: 1 in-progress, 1 completed; the API returns 1
- **Learner 3**: 1 completed, 1 not started; the API returns an empty list
- **Learner 999**: does not exist (404)

Timestamps are relative to server start. CORS is enabled for all origins for local development.
