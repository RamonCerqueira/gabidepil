import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const createSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  allDay: z.boolean().default(true),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  reason: z.string().max(150).optional().nullable(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const blockedSlots = await withAdminRls((tx) =>
    tx.blockedSlot.findMany({ orderBy: { date: "asc" } })
  );
  return NextResponse.json({ blockedSlots });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos para bloqueio." }, { status: 400 });
  }

  const blocked = await withAdminRls((tx) =>
    tx.blockedSlot.create({
      data: {
        date: parsed.data.date,
        allDay: parsed.data.allDay,
        startTime: parsed.data.allDay ? null : parsed.data.startTime,
        endTime: parsed.data.allDay ? null : parsed.data.endTime,
        reason: parsed.data.reason || null,
      },
    })
  );

  return NextResponse.json({ blocked }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  await withAdminRls((tx) => tx.blockedSlot.delete({ where: { id } }));
  return NextResponse.json({ ok: true });
}
