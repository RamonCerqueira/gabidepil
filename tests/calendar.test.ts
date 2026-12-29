import test from "node:test";
import { dueReminder } from "../src/lib/reminders";

test("lembretes usam janelas separadas e não notificam horários passados", () => {
  const at = Date.parse("2026-12-31T23:00:00-03:00");
  const due = (minutes: number) => dueReminder(at + minutes * 60000, at);
  assert.equal(due(24 * 60), "reminder24hSentAt");
  assert.equal(due(22 * 60), "reminder24hSentAt");
  assert.equal(due(150), "reminder2hSentAt");
  assert.equal(due(120), "reminder2hSentAt");
  for (const minutes of [-10, 0, 12, 151, 600, 1500])
    assert.equal(due(minutes), null);
});
import assert from "node:assert/strict";
import { daySchedule, validDay, studioDay } from "../src/lib/calendar";

const now = Date.parse("2026-12-29T07:00:00-03:00");
const hours = {
  isOpen: true,
  openTime: "09:00",
  closeTime: "15:00",
  breakStart: "12:00",
  breakEnd: "13:00",
};
const rules = {
  slotIntervalMinutes: 30,
  bufferMinutes: 10,
  minAdvanceHours: 2,
  maxBookingDaysAhead: 2,
};
const date = "2026-12-29";
function times(
  duration = 30,
  bookings: { startTime: string; endTime: string }[] = [],
  at = now,
) {
  return daySchedule(date, duration, hours, rules, bookings, [], at)
    .slots.filter((s) => s.available)
    .map((s) => s.startTime);
}

test("data local e virada de ano em Salvador", () => {
  assert.equal(studioDay(Date.parse("2027-01-01T02:59:59Z")), "2026-12-31");
  assert.equal(validDay("2026-02-29"), false);
  assert.equal(validDay("2028-02-29"), true);
});
test("combinação de serviços respeita almoço e fechamento", () => {
  assert.deepEqual(times(90), [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "13:00",
    "13:30",
  ]);
});
test("intervalo de limpeza em ambos os lados do atendimento", () => {
  assert.deepEqual(times(30, [{ startTime: "10:00", endTime: "11:00" }]), [
    "09:00",
    "11:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
  ]);
});
test("antecedência exata e minuto seguinte", () => {
  assert.equal(times()[0], "09:00");
  assert.equal(times(30, [], now + 60000)[0], "09:30");
});
test("bloqueio parcial e integral", () => {
  const block = { allDay: false, startTime: "09:00", endTime: "10:00" };
  assert.equal(
    daySchedule(date, 30, hours, rules, [], [block], now).slots.find(
      (s) => s.available,
    )?.startTime,
    "10:00",
  );
  assert.equal(
    daySchedule(date, 30, hours, rules, [], [{ ...block, allDay: true }], now)
      .isOpen,
    false,
  );
});
test("limites da agenda e dias fechados", () => {
  for (const day of ["2026-12-28", "2027-01-01", "2026-12-32"])
    assert.equal(daySchedule(day, 30, hours, rules, [], [], now).isOpen, false);
  assert.equal(
    daySchedule("2026-12-31", 30, hours, rules, [], [], now).isOpen,
    true,
  );
  assert.equal(
    daySchedule(date, 30, undefined, rules, [], [], now).isOpen,
    false,
  );
});
