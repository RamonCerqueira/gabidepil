import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const schema = z.object({
  hours: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      isOpen: z.boolean(),
      openTime: z.string().regex(/^\d{2}:\d{2}$/),
      closeTime: z.string().regex(/^\d{2}:\d{2}$/),
      breakStart: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
      breakEnd: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
    })
  ),
});

export async function PUT(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Horários inválidos." }, { status: 400 });
  }

  const updated = await withAdminRls(async (tx) => {
    const out = [];
    for (const h of parsed.data.hours) {
      out.push(
        await tx.businessHour.upsert({
          where: { dayOfWeek: h.dayOfWeek },
          update: {
            isOpen: h.isOpen,
            openTime: h.openTime,
            closeTime: h.closeTime,
            breakStart: h.breakStart || null,
            breakEnd: h.breakEnd || null,
          },
          create: {
            dayOfWeek: h.dayOfWeek,
            isOpen: h.isOpen,
            openTime: h.openTime,
            closeTime: h.closeTime,
            breakStart: h.breakStart || null,
            breakEnd: h.breakEnd || null,
          },
        })
      );
    }
    return out;
  });

  return NextResponse.json({ hours: updated });
}
