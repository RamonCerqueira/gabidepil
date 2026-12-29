import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const schema = z.object({
  hours: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      isOpen: z.boolean(),
      openTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      closeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      breakStart: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .nullable()
        .optional(),
      breakEnd: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .nullable()
        .optional(),
    }),
  ),
});

export async function PUT(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (
    !parsed.success ||
    parsed.data.hours.some(
      (h) =>
        h.isOpen &&
        (h.openTime >= h.closeTime ||
          !!h.breakStart !== !!h.breakEnd ||
          (h.breakStart &&
            h.breakEnd &&
            (h.breakStart < h.openTime ||
              h.breakStart >= h.breakEnd ||
              h.breakEnd > h.closeTime))),
    )
  ) {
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
        }),
      );
    }
    return out;
  });

  return NextResponse.json({ hours: updated });
}
