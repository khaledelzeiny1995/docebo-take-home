# AI Usage

## Tools used

- Cursor with a Claude agent (planning, code generation, running tests, browser checks)

## What AI helped with

| Area | How AI was used | Your involvement |
|------|-----------------|------------------|
| Planning | Read the spec, templates, and starter; drafted a step-by-step plan and a requirements checklist | Asked for a second review against the spec; chose React and the extra rule |
| Backend service | Implemented `getInProgressCourses` (filter, map, stale flag, sort) | Reviewed it against the spec and the provided tests |
| Validation | Found that `Number()` accepted `0x1` and `1e2`; tightened the check and added tests | Reviewed it; had the provided contract test file restored untouched and the new cases moved to their own file |
| Extra rule | Implemented duration-weighted `estimatedMinutesRemaining`, seed durations, learner 3, and tests | Picked the duration-weighted version over the flat-rate one; reviewed the rule and its tests |
| Frontend | Built the API client, states, learner switcher, formatting, and analytics stub | Reviewed it and cut it back to the spec: one analytics event, no Refresh button or clickable cards; "Try again" only for retryable errors; no developer hints in user-facing text |
| Verification | Ran tests and the build, then clicked through every learner state in a browser and checked analytics output | Reviewed the results and the diff for each step before committing |
| Docs | Drafted README, PRODUCT.md, and this file | Reviewed and changed them: rewrote the success metric as a randomized holdout, added the flat-vs-weighted example, wrote parts of this file myself |

## What you rejected or rewrote

- **A flat "15 minutes per remaining lesson" rule.** It was the AI's first suggestion. It was rejected because, with equal lesson counts, it's just completion % in different units, which is hard to defend as a separate rule. Replaced with per-lesson durations, so two 50% courses can have very different time left.
- **"Validation is already done."** The AI's first plan said the starter's validation was complete. When I asked for a second review against the spec, it found that `0x1` and `1e2` were accepted as learner IDs, so we tightened the check and added tests.
- **The naive fetch-in-`useEffect` pattern from the starter.** It had no `res.ok` check, so errors were silent, and under React StrictMode it would double-fetch and double-log analytics. Replaced with an `AbortController` and an explicit loading / error / success state.
- **Editing the provided contract test file.** The AI added the new validation cases to `progress.api.test.ts`. I had that file restored to the original and the cases moved to `learnerIdValidation.test.ts`, so the provided contract stays untouched.
- **Scope creep.** The AI built three analytics events, a Refresh button, and clickable course cards. The spec asks for one event, so I cut it back to `course_progress_viewed`.
- **A made-up default for missing lesson durations.** The AI's version counted any lesson without a duration as 15 minutes. I decided duration should be required course data rather than guessed, so I made `durationMinutes` required and removed the fallback.
- **"Try again" on every error.** Retrying a 404 for an unknown learner can never succeed, so I had the button shown only for network or server errors.
- **A developer hint shown to learners.** The error said "Is the API running on port 3001?". I moved that to `console.warn`; the page now says "Can't reach the progress service right now."
- **A success metric the comparison group couldn't be measured on.** The first version counted page views and clicks, but learners without the page can't produce those. I changed it to randomly split learners into page vs. no page and compare how many in each group resume a course within 7 days. The page-view event is now just a check that the page was actually seen.

## What you'd do differently without AI

Without AI I'd have built the same thing, just more slowly; AI worked like a second brain, catching edge cases and gaps I might have missed, and the biggest win came from planning with it first, before writing any code.

## Ownership statement

I understand the whole submission and can explain and modify it live without AI. In particular:

- **Backend service:** `getInProgressCourses` filters to in-progress enrollments, maps each to the API shape (completion %, stale flag, time left), and sorts by last activity with a title tie-break. `now` is a parameter so tests don't depend on the clock.
- **Validation:** why `Number()` alone wasn't enough (`0x1` and `1e2` passed) and how the `/^[1-9]\d*$/` check fixes it. Also 400 vs 404, and where a 401/403 auth check would go.
- **Extra rule:** `estimateMinutesRemaining` sums the durations of unfinished lessons, and why that differs from completion %.
- **Frontend:** the `useEffect` + `AbortController` flow, why the analytics event only fires on a successful, non-cancelled load, and how `ApiError.retryable` decides when "Try again" appears.
- **Tests:** what each of the 4 test files covers, and how I'd add a case.
