# Product Notes

## User problem

Learners juggle several courses at once and lose track of where they left off. Without a single view of what's in progress, they have to dig through the catalog or their history to find an unfinished course. That friction lowers re-engagement and completion. Admins see the same effect as courses that stall partway through.

## MVP scope

- `GET /api/learners/:learnerId/progress` returns only **in-progress** courses. Each one has its ID, title, completion %, last activity timestamp, `in_progress` status, an `isStale` flag (no activity in more than 30 days), and `estimatedMinutesRemaining`.
- Sorted by most recent activity first, so the course you were just working on is at the top.
- Strict validation: 400 for any learner ID that isn't a plain positive integer or a malformed request (broken URL encoding, invalid JSON), 404 for unknown learners. All return a readable `{ error }` message.
- A React "My progress" page with:
  - a progress bar and %
  - time left
  - "Last active 2 days ago" in local time, with the exact date on hover
  - an Inactive badge
  - loading, error, and empty states ("Try again" only when a retry can help, e.g. the API is unreachable, not for an unknown learner)
- A demo learner switcher so every state can be seen without touching code.
- One analytics event, `course_progress_viewed` (see Assumptions).
- 19 backend tests: the 8 provided contract tests (unchanged, `progress.api.test.ts`), 5 learner ID cases (`learnerIdValidation.test.ts`), 2 malformed-request cases (`malformedRequests.test.ts`), and 4 tests for the extra rule (`progressRules.test.ts`).

## Extra business rule

**Estimated time left, weighted by lesson duration.** Each course reports `estimatedMinutesRemaining`: the sum of `durationMinutes` for every lesson not yet completed.

**Why it matters:** completion % only says how many lessons are done, not how much effort is left. In the seed data, *New Hire Onboarding* and *Annual Compliance Refresh* are both 50% complete. One has ~50 minutes left (a long security lesson) and the other ~10 minutes (a short quiz).

A flat per-lesson estimate can't tell those cases apart either. Take two courses with 2 lessons left each: one has two 5-minute quizzes, the other two 45-minute modules. A flat 15 min/lesson says 30 and 30; real durations say 10 and 90.

- **Learner:** can pick a quick win when they have a spare 10 minutes, instead of guessing.
- **Admin:** "almost done by time" is a better target for nudges and deadlines than "almost done by lesson count".

It is deliberately separate from completion % (which stays lesson-count based, as the tests require) and from the stale flag (which is about recency, not effort).

**How it's tested** (`backend/tests/progressRules.test.ts`):

- Unit tests: only incomplete lessons are summed, and all-complete or no lessons gives 0.
- API test: the two 50% courses report 50 vs 10 minutes.
- API test: a learner with nothing in progress gets `200` with an empty list.

## What I intentionally cut

| Cut | Why |
|-----|-----|
| Continue / course detail / course player | Explicitly out of scope; validate that learners use the list before building the next step |
| Real authentication | Out of scope. The dropdown stands in for a session, and the route already marks where an ownership check goes (see Assumptions) |
| Persistence (SQLite / file) | In-memory seed is enough to prove the read path; no writes in this MVP |
| Filter or sort by time left in the UI | Nice-to-have; ship the data first, see if learners use it before adding controls |
| Feature flag for the time-left column | Single pilot page, so a flag adds ceremony without value yet |
| Angular frontend | Spec asks for one frontend; React was fastest for me |

## Success metric

- **Metric name:** 7-day resume rate.
- **How you'd measure it:** randomly split learners with at least one in-progress course into two groups, one with the page and one without. The metric is the share in each group who record lesson activity on an in-progress course within 7 days, taken from the same learning-activity data for both groups. `course_progress_viewed` is a diagnostic (did the page group actually see it?), not part of the metric, because the holdout group can't fire it. A click-through diagnostic would need a course-click event, which this MVP cuts.
- **What "good" looks like in the first 30 days:** a clear lift in resume rate over the holdout (target ≥ 10% relative). A secondary signal is that stale courses (`isStale`) get resumed at a higher rate in the page group than in the holdout.

## Assumptions

- **Persistence:** in-memory seed data (`backend/src/data/seed.ts`). Timestamps are relative to server start, so the demo never goes stale. I added lesson durations and a learner 3 (has courses, none in progress) to demo the empty state.
- **Auth:** none. The UI dropdown picks the learner, which is fine for a demo. The starter's comment in `backend/src/routes/progressRoutes.ts`, just before the service call, marks where the check goes (it sketches the 403 mismatch case). In production the route would compare `req.authenticatedLearnerId` with `:learnerId` there:
  - no identity: 401
  - mismatch: 403 (or 404 to avoid revealing which learners exist)
  - managers or admins would need a role-based exception
- **Completion %:** completed lessons ÷ total lessons, rounded, unweighted (as the provided tests expect). That's why % and time left can disagree, on purpose.
- **Source of truth for "in progress":** the enrollment `status` field, not lesson counts.
- **Stale:** strictly more than 30 days since last activity; exactly 30 days is not stale.
- **Sort:** most recent activity first; ties broken by title for a stable order.
- **Lesson duration:** every lesson has a `durationMinutes` (required in the data model), assumed to come from course metadata.
- **Time zones:** the API returns UTC ISO-8601. The UI shows relative time ("2 days ago") in the viewer's local time zone, with the exact local timestamp on hover.
- **Learner ID validation:** only canonical positive integers (`/^[1-9]\d*$/`). The starter's `Number()` check accepted `0x1` and `1e2`.
- **Analytics:** a stub client in `frontend-react/src/analytics.ts` that writes structured JSON to the console (`[analytics] {...}`), so it's easy to swap for a real SDK. It fires once per successful load; stale or aborted requests never emit.

  | Event | When | Payload |
  |-------|------|---------|
  | `course_progress_viewed` | List loads successfully | `learnerId`, `courseCount`, `staleCount` |
- **API extras:** `isStale` and `estimatedMinutesRemaining` are added to each course; no query parameters yet.

## What I'd build next

- A **Continue** button on each course that deep-links into the next incomplete lesson, the natural next step once the list proves useful.
- **Move the learner switcher behind real login:** pull the learner from the session and enforce the auth check in the route.
- Send the events to a **real analytics pipeline** and set up the resume-rate holdout experiment.
- **Use Docebo's design system components** (on the production Angular stack) so the page matches the platform, and add a **"quick wins"** sort or `?maxMinutes=` filter powered by time left.
- **Persistence** (SQLite or the real enrollment service), plus real lesson durations from course metadata.
