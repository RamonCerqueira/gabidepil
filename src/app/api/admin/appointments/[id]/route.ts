import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

import { schedule, lockSchedule } from "@/lib/availability";
import { validDay } from "@/lib/calendar";
const schema = z.object({
  date: z.string().refine(validDay).optional(),
  startTime: z
    .string()
    .regex(/^\d\d:\d\d$/)
    .optional(),
  status: z
    .enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"])
    .optional(),
  paymentStatus: z.enum(["PENDING", "DEPOSIT_PAID", "PAID"]).optional(),
  paymentMethod: z
    .enum(["PIX_MANUAL", "CASH", "CREDIT_CARD", "DEBIT_CARD", "OTHER"])
    .optional(),
  adminNotes: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const appointment = await withAdminRls(async (tx) => {
    const data = parsed.data;
    const moving = data.date !== undefined || data.startTime !== undefined;
    if (!moving && !data.status) {
      return tx.appointment.update({
        where: { id },
        data,
        include: {
          client: { select: { name: true, phone: true } },
          services: true,
        },
      });
    }
    await lockSchedule(tx);
    const current = await tx.appointment.findUniqueOrThrow({ where: { id } });
    const restoring =
      ["NO_SHOW", "CANCELLED"].includes(current.status) &&
      data.status &&
      !["NO_SHOW", "CANCELLED"].includes(data.status);
    let endTime: string | undefined;
    if (moving || restoring) {
      if (moving && !["PENDING", "CONFIRMED"].includes(current.status))
        return null;
      const [day] = await schedule(
        data.date ?? current.date,
        current.totalMinutes,
        1,
        tx,
        id,
      );
      const slot = day.slots.find(
        (s) =>
          s.available && s.startTime === (data.startTime ?? current.startTime),
      );
      if (!slot) return null;
      endTime = slot.endTime;
    }
    return tx.appointment.update({
      where: { id },
      data: {
        ...data,
        endTime,
        ...(moving || restoring
          ? { reminder24hSentAt: null, reminder2hSentAt: null }
          : {}),
      },
      include: {
        client: { select: { name: true, phone: true } },
        services: true,
      },
    });
  });
  if (!appointment)
    return NextResponse.json(
      { error: "Horário indisponível. Confira a data e o status." },
      { status: 409 },
    );

  return NextResponse.json({ appointment });
}
