import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const createSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(2).max(120),
  description: z.string().max(400).optional().nullable(),
  priceCents: z.number().int().min(0),
  promoPriceCents: z.number().int().min(0).optional().nullable(),
  durationMinutes: z.number().int().min(5).max(480).default(30),
  imageUrl: z.string().max(400).optional().nullable(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const [services, categories] = await withAdminRls((tx) =>
    Promise.all([
      tx.service.findMany({
        include: { category: true },
        orderBy: [
          { category: { sortOrder: "asc" } },
          { sortOrder: "asc" },
          { name: "asc" },
        ],
      }),
      tx.category.findMany({ orderBy: { sortOrder: "asc" } }),
    ]),
  );

  return NextResponse.json({ services, categories });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados do serviço inválidos." },
      { status: 400 },
    );
  }

  const service = await withAdminRls((tx) =>
    tx.service.create({
      data: {
        categoryId: parsed.data.categoryId,
        name: parsed.data.name.trim(),
        description: parsed.data.description?.trim() || null,
        priceCents: parsed.data.priceCents,
        promoPriceCents: parsed.data.promoPriceCents ?? null,
        durationMinutes: parsed.data.durationMinutes,
        imageUrl: parsed.data.imageUrl || null,
        featured: parsed.data.featured ?? false,
        active: parsed.data.active ?? true,
      },
      include: { category: true },
    }),
  );

  return NextResponse.json({ service }, { status: 201 });
}
