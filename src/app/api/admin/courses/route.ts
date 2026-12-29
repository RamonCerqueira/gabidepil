import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const updateCourseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2).max(160).optional(),
  subtitle: z.string().max(160).optional().nullable(),
  description: z.string().max(1500).optional(),
  priceCents: z.number().int().min(0).optional().nullable(),
  nextDate: z.string().max(80).optional().nullable(),
  spotsLabel: z.string().max(80).optional().nullable(),
  highlights: z.array(z.string()).optional(),
  active: z.boolean().optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const [courses, leads] = await withAdminRls((tx) =>
    Promise.all([
      tx.course.findMany({ orderBy: { createdAt: "desc" } }),
      tx.courseLead.findMany({
        include: { course: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]),
  );

  return NextResponse.json({ courses, leads });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = updateCourseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados do curso inválidos." },
      { status: 400 },
    );
  }

  const { id, ...data } = parsed.data;
  const course = await withAdminRls((tx) =>
    tx.course.update({ where: { id }, data }),
  );
  return NextResponse.json({ course });
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Acesso restrito." }, { status: 403 });
  const parsed = updateCourseSchema
    .omit({ id: true })
    .required({ title: true, description: true })
    .safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  const course = await withAdminRls((tx) =>
    tx.course.create({ data: parsed.data }),
  );
  return NextResponse.json({ course }, { status: 201 });
}
