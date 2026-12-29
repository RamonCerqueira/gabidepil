import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(2).max(120).optional(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable().or(z.literal("")),
  privateNotes: z.string().max(1000).optional().nullable(),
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

  const client = await withAdminRls((tx) =>
    tx.client.update({
      where: { id },
      data: {
        name: parsed.data.name,
        email: parsed.data.email || null,
        birthDate: parsed.data.birthDate || null,
        privateNotes: parsed.data.privateNotes ?? null,
      },
    })
  );

  return NextResponse.json({ client });
}
