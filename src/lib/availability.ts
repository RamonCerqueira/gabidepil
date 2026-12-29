import { prisma } from "./prisma";
import { minutesToTime, timeToMinutes } from "./format";

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export async function getAvailableSlots(params: {
  date: string; // YYYY-MM-DD
  durationMinutes: number;
}): Promise<{ isOpen: boolean; reason?: string; slots: TimeSlot[] }> {
  const { date, durationMinutes } = params;
  const parsed = new Date(`${date}T12:00:00-03:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { isOpen: false, reason: "Data inválida.", slots: [] };
  }

  const dayOfWeek = parsed.getDay();

  const [settings, businessHour, blockedSlots, appointments] = await Promise.all([
    prisma.studioSettings.findUnique({ where: { id: "default" } }),
    prisma.businessHour.findUnique({ where: { dayOfWeek } }),
    prisma.blockedSlot.findMany({ where: { date } }),
    prisma.appointment.findMany({
      where: {
        date,
        status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
      },
      select: { startTime: true, endTime: true },
    }),
  ]);

  if (!businessHour || !businessHour.isOpen) {
    return { isOpen: false, reason: "Estúdio fechado neste dia.", slots: [] };
  }

  if (blockedSlots.some((b) => b.allDay)) {
    const reason = blockedSlots.find((b) => b.allDay)?.reason || "Dia bloqueado na agenda.";
    return { isOpen: false, reason, slots: [] };
  }

  const slotInterval = settings?.slotIntervalMinutes ?? 30;
  const bufferMinutes = settings?.bufferMinutes ?? 10;
  const minAdvanceHours = settings?.minAdvanceHours ?? 2;

  const openMin = timeToMinutes(businessHour.openTime);
  const closeMin = timeToMinutes(businessHour.closeTime);
  const breakStartMin = businessHour.breakStart ? timeToMinutes(businessHour.breakStart) : null;
  const breakEndMin = businessHour.breakEnd ? timeToMinutes(businessHour.breakEnd) : null;

  const occupiedRanges = [
    ...appointments.map((a) => ({
      start: timeToMinutes(a.startTime),
      end: timeToMinutes(a.endTime) + bufferMinutes,
    })),
    ...blockedSlots
      .filter((b) => !b.allDay && b.startTime && b.endTime)
      .map((b) => ({
        start: timeToMinutes(b.startTime!),
        end: timeToMinutes(b.endTime!),
      })),
  ];

  // Horário atual em Salvador (America/Bahia, UTC-3)
  const now = new Date();
  const minAllowed = new Date(now.getTime() + minAdvanceHours * 60 * 60 * 1000);

  const slots: TimeSlot[] = [];

  for (let start = openMin; start + durationMinutes <= closeMin; start += slotInterval) {
    const end = start + durationMinutes;
    const startTime = minutesToTime(start);
    const endTime = minutesToTime(end);

    // Checa antecedência mínima
    const slotDate = new Date(`${date}T${startTime}:00-03:00`);
    const isTooSoon = slotDate < minAllowed;

    // Checa pausa/almoço
    const overlapsBreak =
      breakStartMin !== null &&
      breakEndMin !== null &&
      start < breakEndMin &&
      end > breakStartMin;

    // Checa agendamentos/bloqueios
    const overlapsOccupied = occupiedRanges.some(
      (r) => start < r.end && end + bufferMinutes > r.start
    );

    slots.push({
      startTime,
      endTime,
      available: !isTooSoon && !overlapsBreak && !overlapsOccupied,
    });
  }

  return { isOpen: true, slots };
}
