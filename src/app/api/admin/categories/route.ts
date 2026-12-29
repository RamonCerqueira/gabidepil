import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const createSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300).nullish(),
});

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const categories = await withAdminRls((tx) =>
    tx.category.findMany({ orderBy: { sortOrder: "asc" } }),
  );
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Nome da categoria inválido." },
      { status: 400 },
    );
  }

  const slug = `${slugify(parsed.data.name)}-${Date.now().toString(36).slice(-4)}`;
  const category = await withAdminRls((tx) =>
    tx.category.create({
      data: {
        name: parsed.data.name.trim(),
        slug,
        description: parsed.data.description?.trim() || null,
      },
    }),
  );

  return NextResponse.json({ category }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Acesso restrito." }, { status: 403 });
  const parsed = createSchema
    .extend({
      id: z.string().min(1),
      active: z.boolean(),
      sortOrder: z.number().int().min(0).max(9999),
    })
    .safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  const { id, ...data } = parsed.data;
  const category = await withAdminRls((tx) =>
    tx.category.update({ where: { id }, data }),
  );
  return NextResponse.json({ category });
}
