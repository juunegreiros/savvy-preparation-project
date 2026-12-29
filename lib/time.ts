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
