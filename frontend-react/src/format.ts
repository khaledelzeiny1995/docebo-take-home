const relativeFormatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

/** "2 days ago", "3 hours ago" — in the viewer's local time zone. */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const minutes = Math.round((new Date(iso).getTime() - now.getTime()) / 60_000);
  if (Math.abs(minutes) < 60) {
    return relativeFormatter.format(minutes, 'minute');
  }
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return relativeFormatter.format(hours, 'hour');
  }
  return relativeFormatter.format(Math.round(hours / 24), 'day');
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatTimeLeft(minutes: number): string {
  if (minutes <= 0) {
    return 'Nothing left';
  }
  if (minutes < 60) {
    return `~${minutes} min left`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `~${hours} h left` : `~${hours} h ${rest} min left`;
}
