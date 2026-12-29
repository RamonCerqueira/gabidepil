export function dueReminder(start: number, now: number) {
  const minutes = (start - now) / 60000;
  if (minutes > 12 && minutes <= 150) return "reminder2hSentAt";
  if (minutes >= 22 * 60 && minutes <= 24.5 * 60) return "reminder24hSentAt";
  return null;
}
