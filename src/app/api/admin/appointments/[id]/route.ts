import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]).optional(),
  paymentStatus: z.enum(["PENDING", "DEPOSIT_PAID", "PAID"]).optional(),
  paymentMethod: z.enum(["PIX_MANUAL", "CASH", "CREDIT_CARD", "DEBIT_CARD", "OTHER"]).optional(),
  adminNotes: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const appointment = await withAdminRls((tx) =>
    tx.appointment.update({
      where: { id },
      data: parsed.data,
      include: { client: true, services: true },
    })
  );

  return NextResponse.json({ appointment });
}
