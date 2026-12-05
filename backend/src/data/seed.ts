import type { CourseEnrollment } from '../types';

/**
 * In-memory seed data. Do not mutate at runtime unless you choose to implement
 * writes — the take-home only requires read/list for in-progress courses.
 */

/** Timestamps are relative to import time so the fresh/stale demo mix never goes stale itself. */
function daysAgo(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString();
}

export const enrollments: CourseEnrollment[] = [
  {
    courseId: 'course-onboarding',
    title: 'New Hire Onboarding',
    learnerId: 1,
    lessons: [
      { id: 'l1', title: 'Welcome', completed: true, durationMinutes: 5 },
      { id: 'l2', title: 'Tools setup', completed: true, durationMinutes: 20 },
      { id: 'l3', title: 'Security basics', completed: false, durationMinutes: 40 },
      { id: 'l4', title: 'Team intro', completed: false, durationMinutes: 10 },
    ],
    lastActivityAt: daysAgo(4),
    status: 'in_progress',
  },
  {
    courseId: 'course-leadership',
    title: 'Leadership Essentials',
    learnerId: 1,
    lessons: [
      { id: 'l1', title: 'Feedback frameworks', completed: true, durationMinutes: 30 },
      { id: 'l2', title: 'Coaching conversations', completed: false, durationMinutes: 25 },
      { id: 'l3', title: 'Delegation', completed: false, durationMinutes: 20 },
    ],
    lastActivityAt: daysAgo(2),
    status: 'in_progress',
  },
  {
    courseId: 'course-compliance',
    title: 'Annual Compliance Refresh',
    learnerId: 1,
    lessons: [
      { id: 'l1', title: 'Policy overview', completed: true, durationMinutes: 45 },
      { id: 'l2', title: 'Quiz', completed: false, durationMinutes: 10 },
    ],
    lastActivityAt: daysAgo(54), // always > STALE_DAYS (30)
    status: 'in_progress',
  },
  {
    courseId: 'course-completed-sample',
    title: 'Completed Course (should not appear in API)',
    learnerId: 1,
    lessons: [
      { id: 'l1', title: 'Done', completed: true, durationMinutes: 15 },
      { id: 'l2', title: 'Also done', completed: true, durationMinutes: 20 },
    ],
    lastActivityAt: daysAgo(84),
    status: 'completed',
  },
  {
    courseId: 'course-not-started',
    title: 'Not Started Course (should not appear in API)',
    learnerId: 1,
    lessons: [
      { id: 'l1', title: 'Intro', completed: false, durationMinutes: 10 },
    ],
    lastActivityAt: daysAgo(23),
    status: 'not_started',
  },
  {
    courseId: 'course-safety',
    title: 'Workplace Safety',
    learnerId: 2,
    lessons: [
      { id: 'l1', title: 'Hazards', completed: true, durationMinutes: 15 },
      { id: 'l2', title: 'Procedures', completed: false, durationMinutes: 30 },
    ],
    lastActivityAt: daysAgo(3),
    status: 'in_progress',
  },
  {
    courseId: 'course-privacy',
    title: 'Data Privacy Fundamentals',
    learnerId: 2,
    lessons: [
      { id: 'l1', title: 'GDPR basics', completed: true, durationMinutes: 25 },
      { id: 'l2', title: 'Handling PII', completed: true, durationMinutes: 30 },
    ],
    lastActivityAt: daysAgo(106),
    status: 'completed',
  },
  // Learner 3 exists but has nothing in progress — drives the UI empty state.
  {
    courseId: 'course-ethics',
    title: 'Business Ethics',
    learnerId: 3,
    lessons: [
      { id: 'l1', title: 'Code of conduct', completed: true, durationMinutes: 20 },
    ],
    lastActivityAt: daysAgo(12),
    status: 'completed',
  },
  {
    courseId: 'course-negotiation',
    title: 'Negotiation Basics',
    learnerId: 3,
    lessons: [
      { id: 'l1', title: 'Preparation', completed: false, durationMinutes: 25 },
    ],
    lastActivityAt: daysAgo(1),
    status: 'not_started',
  },
];

export const knownLearnerIds = new Set(
  enrollments.map((enrollment) => enrollment.learnerId),
);
