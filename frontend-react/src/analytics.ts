export type AnalyticsEvent = 'course_progress_viewed';

/** Stub analytics client: structured JSON to the console, ready to swap for a real SDK. */
export function track(event: AnalyticsEvent, properties: Record<string, unknown>): void {
  console.info(
    '[analytics]',
    JSON.stringify({ event, timestamp: new Date().toISOString(), ...properties }),
  );
}
