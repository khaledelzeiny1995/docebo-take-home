import { useEffect, useState } from 'react';
import { track } from './analytics';
import { ApiError, fetchProgress } from './api';
import { formatDateTime, formatRelativeTime, formatTimeLeft } from './format';
import type { CourseProgress } from './types';

/** Stand-in for a signed-in user: each option demos one state of the page. */
const DEMO_LEARNERS = [
  { id: 1, label: 'Learner 1 — several courses' },
  { id: 2, label: 'Learner 2 — one course' },
  { id: 3, label: 'Learner 3 — nothing in progress (empty)' },
  { id: 999, label: 'Learner 999 — unknown learner (error)' },
];

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string; retryable: boolean }
  | { status: 'success'; courses: CourseProgress[] };

export function App() {
  const [learnerId, setLearnerId] = useState(DEMO_LEARNERS[0].id);
  const [reloadCount, setReloadCount] = useState(0);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    // Aborting on cleanup drops stale responses (fast learner switching, StrictMode double-run),
    // so the view and the analytics event only reflect the latest request.
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetchProgress(learnerId, controller.signal)
      .then(({ courses }) => {
        if (controller.signal.aborted) {
          return;
        }
        setState({ status: 'success', courses });
        track('course_progress_viewed', {
          learnerId,
          courseCount: courses.length,
          staleCount: courses.filter((course) => course.isStale).length,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Something went wrong.',
          retryable: error instanceof ApiError ? error.retryable : true,
        });
      });

    return () => controller.abort();
  }, [learnerId, reloadCount]);

  return (
    <main className="page">
      <p className="eyebrow">Docebo · pilot</p>
      <h1>My progress</h1>
      <p className="lede">Pick up where you left off — most recently active courses first.</p>

      <div className="toolbar">
        <label className="learner-picker">
          <span>Viewing as</span>
          <select value={learnerId} onChange={(event) => setLearnerId(Number(event.target.value))}>
            {DEMO_LEARNERS.map((learner) => (
              <option key={learner.id} value={learner.id}>
                {learner.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section aria-live="polite" aria-busy={state.status === 'loading'}>
        {state.status === 'loading' && <p className="panel">Loading your courses…</p>}

        {state.status === 'error' && (
          <div className="panel panel-error" role="alert">
            <p>
              <strong>We couldn't load your progress.</strong> {state.message}
            </p>
            {state.retryable && (
              <button
                type="button"
                className="button"
                onClick={() => setReloadCount((count) => count + 1)}
              >
                Try again
              </button>
            )}
          </div>
        )}

        {state.status === 'success' && state.courses.length === 0 && (
          <div className="panel">
            <p>
              <strong>You're all caught up.</strong> You have no courses in progress right now.
            </p>
          </div>
        )}

        {state.status === 'success' && state.courses.length > 0 && (
          <ul className="course-list">
            {state.courses.map((course) => (
              <CourseCard key={course.courseId} course={course} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function CourseCard({ course }: { course: CourseProgress }) {
  return (
    <li className="course">
      <div className="course-header">
        <h2 className="course-title">{course.title}</h2>
        {course.isStale && (
          <span className="badge" title="No activity in more than 30 days">
            Inactive
          </span>
        )}
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label={`${course.title} completion`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={course.completionPercentage}
      >
        <div className="progress-fill" style={{ width: `${course.completionPercentage}%` }} />
      </div>
      <p className="meta">
        <span>{course.completionPercentage}% complete</span>
        <span aria-hidden="true">·</span>
        <span>{formatTimeLeft(course.estimatedMinutesRemaining)}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={course.lastActivityAt} title={formatDateTime(course.lastActivityAt)}>
          Last active {formatRelativeTime(course.lastActivityAt)}
        </time>
      </p>
    </li>
  );
}
