import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const schema = z.object({
  id: z.string().min(1).optional(),
  authorName: z.string().trim().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(1500),
  source: z.string().trim().min(1).max(100),
  dateLabel: z.string().max(80),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});
const denied = () =>
  NextResponse.json({ error: "Acesso restrito." }, { status: 403 });
export async function GET() {
  if (!(await requireAdmin())) return denied();
  return NextResponse.json({
    reviews: await withAdminRls((tx) =>
      tx.review.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
    ),
  });
}
export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return denied();
  const result = schema.safeParse(await req.json().catch(() => null));
  if (!result.success)
    return NextResponse.json(
      { error: "Confira os campos da avaliação." },
      { status: 400 },
    );
  const { id, ...data } = result.data;
  const review = await withAdminRls((tx) =>
    id ? tx.review.update({ where: { id }, data }) : tx.review.create({ data }),
  );
  return NextResponse.json({ review });
}
export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return denied();
  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json(
      { error: "Selecione uma avaliação." },
      { status: 400 },
    );
  await withAdminRls((tx) => tx.review.deleteMany({ where: { id } }));
  return NextResponse.json({ ok: true });
}
