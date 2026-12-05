import request from 'supertest';
import { createApp } from '../src/app';
import { estimateMinutesRemaining } from '../src/services/progressService';
import type { CourseEnrollment, Lesson } from '../src/types';

function enrollmentWith(lessons: Lesson[]): CourseEnrollment {
  return {
    courseId: 'course-test',
    title: 'Test Course',
    learnerId: 1,
    lessons,
    lastActivityAt: new Date().toISOString(),
    status: 'in_progress',
  };
}

describe('estimateMinutesRemaining', () => {
  it('sums durations of incomplete lessons only', () => {
    const enrollment = enrollmentWith([
      { id: 'l1', title: 'Done', completed: true, durationMinutes: 60 },
      { id: 'l2', title: 'Todo', completed: false, durationMinutes: 25 },
      { id: 'l3', title: 'Todo', completed: false, durationMinutes: 5 },
    ]);
    expect(estimateMinutesRemaining(enrollment)).toBe(30);
  });

  it('returns 0 when every lesson is complete or there are no lessons', () => {
    expect(
      estimateMinutesRemaining(
        enrollmentWith([{ id: 'l1', title: 'Done', completed: true, durationMinutes: 30 }]),
      ),
    ).toBe(0);
    expect(estimateMinutesRemaining(enrollmentWith([]))).toBe(0);
  });
});

describe('GET /api/learners/:learnerId/progress — time remaining', () => {
  const app = createApp();

  it('distinguishes courses with the same completion percentage by time left', async () => {
    const res = await request(app).get('/api/learners/1/progress');
    const byId = Object.fromEntries(
      res.body.courses.map((c: { courseId: string }) => [c.courseId, c]),
    );

    expect(byId['course-onboarding']).toMatchObject({
      completionPercentage: 50,
      estimatedMinutesRemaining: 50,
    });
    expect(byId['course-compliance']).toMatchObject({
      completionPercentage: 50,
      estimatedMinutesRemaining: 10,
    });
  });

  it('returns an empty list for a known learner with nothing in progress', async () => {
    const res = await request(app).get('/api/learners/3/progress');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ learnerId: 3, courses: [] });
  });
});
