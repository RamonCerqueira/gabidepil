import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const updateSchema = z.object({
  categoryId: z.string().min(1).optional(),
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(400).optional().nullable(),
  priceCents: z.number().int().min(0).optional(),
  promoPriceCents: z.number().int().min(0).optional().nullable(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  imageUrl: z.string().max(400).optional().nullable(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const service = await withAdminRls((tx) =>
    tx.service.update({
      where: { id },
      data: parsed.data,
      include: { category: true },
    })
  );

  return NextResponse.json({ service });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { id } = await context.params;
  await withAdminRls((tx) => tx.service.delete({ where: { id } }));
  return NextResponse.json({ ok: true });
}
