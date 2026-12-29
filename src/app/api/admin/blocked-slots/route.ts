import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

import { lockSchedule } from "@/lib/availability";
import { validDay } from "@/lib/calendar";
const createSchema = z.object({
  date: z.string().refine(validDay),
  allDay: z.boolean().default(true),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional()
    .nullable(),
  endTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional()
    .nullable(),
  reason: z.string().max(150).optional().nullable(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const blockedSlots = await withAdminRls((tx) =>
    tx.blockedSlot.findMany({ orderBy: { date: "asc" } }),
  );
  return NextResponse.json({ blockedSlots });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos para bloqueio." },
      { status: 400 },
    );
  }

  const { date, allDay, startTime, endTime } = parsed.data;
  if (!allDay && (!startTime || !endTime || startTime >= endTime))
    return NextResponse.json({ error: "Intervalo inválido." }, { status: 400 });
  const blocked = await withAdminRls(async (tx) => {
    await lockSchedule(tx);
    const existing = await tx.appointment.findFirst({
      where: {
        date,
        status: { in: ["PENDING", "CONFIRMED"] },
        ...(!allDay && startTime && endTime
          ? { startTime: { lt: endTime }, endTime: { gt: startTime } }
          : {}),
      },
    });
    if (existing) return null;
    return tx.blockedSlot.create({
      data: {
        date: parsed.data.date,
        allDay: parsed.data.allDay,
        startTime: parsed.data.allDay ? null : parsed.data.startTime,
        endTime: parsed.data.allDay ? null : parsed.data.endTime,
        reason: parsed.data.reason || null,
      },
    });
  });
  if (!blocked)
    return NextResponse.json(
      { error: "Já existe atendimento neste período." },
      { status: 409 },
    );
  return NextResponse.json({ blocked }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  await withAdminRls((tx) => tx.blockedSlot.delete({ where: { id } }));
  return NextResponse.json({ ok: true });
}
