import type { LearnerProgressResponse } from './types';

const UNREACHABLE_MESSAGE = "Can't reach the progress service right now.";

/** `retryable` is false when repeating the same request cannot succeed (4xx). */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly retryable: boolean,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function fetchProgress(
  learnerId: number,
  signal: AbortSignal,
): Promise<LearnerProgressResponse> {
  let res: Response;
  try {
    res = await fetch(`/api/learners/${learnerId}/progress`, { signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw unreachable();
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    if (res.status >= 500) {
      // The dev proxy answers 5xx with an empty body when the API is down.
      throw body?.error ? new ApiError(body.error, true) : unreachable();
    }
    throw new ApiError(body?.error ?? `Request failed (${res.status})`, false);
  }

  return (await res.json()) as LearnerProgressResponse;
}

function unreachable(): ApiError {
  console.warn('Progress API unreachable; is it running on port 3001?');
  return new ApiError(UNREACHABLE_MESSAGE, true);
}
