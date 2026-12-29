// Only the browser knows the time zone of the person. Use these through useBrowserText.
const LANGUAGE = "en-US";

export function formatTime(date: Date): string {
  return date.toLocaleTimeString(LANGUAGE, { hour: "numeric", minute: "2-digit" });
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString(LANGUAGE, { month: "short", day: "numeric" });
}

export function isToday(date: Date): boolean {
  return date.toDateString() === new Date().toDateString();
}

/** Writes a day and a time: "Today at 9:30 PM" or "Dec 28 at 9:30 PM". */
export function formatMoment(date: Date): string {
  return `${isToday(date) ? "Today" : formatDay(date)} at ${formatTime(date)}`;
}

/** Writes what happened and when: "Uploaded today at 9:30 PM" or "Uploaded Dec 28 at 9:30 PM". */
export function formatEvent(event: string, date: Date): string {
  return `${event} ${formatMoment(date).replace("Today", "today")}`;
}
