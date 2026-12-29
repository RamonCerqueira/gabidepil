import { minutesToTime, timeToMinutes } from "./format";

export function studioDay(now = Date.now()) {
  return new Date(now - 3 * 3600000).toISOString().slice(0, 10);
}

export function addDays(day: string, count: number) {
  return new Date(Date.parse(day + "T00:00:00Z") + count * 86400000)
    .toISOString()
    .slice(0, 10);
}

export function validDay(day: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    addDays(day, 0) === day
  );
}

type Range = { startTime: string; endTime: string };
type Hours = {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breakStart: string | null;
  breakEnd: string | null;
};
type Rules = {
  bufferMinutes: number;
  slotIntervalMinutes: number;
  minAdvanceHours: number;
  maxBookingDaysAhead: number;
};

export function daySchedule(
  date: string,
  duration: number,
  hours: Hours | undefined,
  rules: Rules | null,
  bookings: Range[],
  blocks: {
    allDay: boolean;
    startTime: string | null;
    endTime: string | null;
  }[],
  now = Date.now(),
) {
  const slots: (Range & { available: boolean })[] = [];
  const today = studioDay(now);
  if (
    !validDay(date) ||
    date < today ||
    date > addDays(today, rules?.maxBookingDaysAhead ?? 45) ||
    !hours?.isOpen ||
    blocks.some((b) => b.allDay) ||
    !Number.isInteger(duration) ||
    duration <= 0
  ) {
    return { isOpen: false, slots };
  }
  const buffer = rules?.bufferMinutes ?? 10;
  const interval = Math.max(1, rules?.slotIntervalMinutes ?? 30);
  const earliest = now + (rules?.minAdvanceHours ?? 2) * 3600000;
  const busy = bookings.map((b) => [
    timeToMinutes(b.startTime) - buffer,
    timeToMinutes(b.endTime) + buffer,
  ]);
  for (const b of blocks) {
    if (b.startTime && b.endTime)
      busy.push([
        timeToMinutes(b.startTime) - buffer,
        timeToMinutes(b.endTime),
      ]);
  }
  if (hours.breakStart && hours.breakEnd)
    busy.push([timeToMinutes(hours.breakStart), timeToMinutes(hours.breakEnd)]);
  for (
    let start = timeToMinutes(hours.openTime);
    start + duration <= timeToMinutes(hours.closeTime);
    start += interval
  ) {
    const end = start + duration;
    const startTime = minutesToTime(start);
    const available =
      Date.parse(date + "T" + startTime + ":00-03:00") >= earliest &&
      !busy.some(([from, to]) => start < to && end > from);
    slots.push({ startTime, endTime: minutesToTime(end), available });
  }
  return { isOpen: true, slots };
}
