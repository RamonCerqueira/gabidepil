import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { addDays, daySchedule, studioDay } from "./calendar";

export async function lockSchedule(tx: Prisma.TransactionClient) {
  // One studio, one bookable resource. Hold only through the availability check and write.
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(714429)`;
}

export async function schedule(
  date: string,
  duration: number,
  count = 1,
  db: Prisma.TransactionClient = prisma,
  excludeId?: string,
) {
  const range = { gte: date, lte: addDays(date, count - 1) };
  const [rules, hours, blocks, bookings] = await Promise.all([
    db.studioSettings.findUnique({ where: { id: "default" } }),
    db.businessHour.findMany(),
    db.blockedSlot.findMany({ where: { date: range } }),
    db.appointment.findMany({
      where: {
        date: range,
        id: excludeId ? { not: excludeId } : undefined,
        status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
      },
      select: { date: true, startTime: true, endTime: true },
    }),
  ]);
  const now = Date.now();
  const lastDate = addDays(studioDay(now), rules?.maxBookingDaysAhead ?? 45);
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(date, i);
    const business = hours.find(
      (h) => h.dayOfWeek === new Date(day).getUTCDay(),
    );
    return {
      date: day,
      ...daySchedule(
        day,
        duration,
        business,
        rules,
        bookings.filter((b) => b.date === day),
        blocks.filter((b) => b.date === day),
        now,
      ),
    };
  }).filter((day) => count === 1 || day.date <= lastDate);
}

export function freeDays(days: Awaited<ReturnType<typeof schedule>>) {
  return days.map(({ date, slots }) => ({
    date,
    times: slots.filter((s) => s.available).map((s) => s.startTime),
  }));
}
