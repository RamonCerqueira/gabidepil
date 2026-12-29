import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";
import { editorialSchema } from "@/lib/editorial-server";
import { defaults } from "@/lib/editorial";

const denied = () =>
  NextResponse.json({ error: "Acesso restrito." }, { status: 403 });
export async function GET() {
  if (!(await requireAdmin())) return denied();
  const row = await withAdminRls((tx) =>
    tx.siteContent.findUnique({ where: { id: "default" } }),
  );
  return NextResponse.json({ content: row?.content ?? defaults });
}
export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return denied();
  const parsed = editorialSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confira os campos preenchidos e as fotos selecionadas." },
      { status: 400 },
    );
  const content = parsed.data;
  await withAdminRls((tx) =>
    tx.siteContent.upsert({
      where: { id: "default" },
      create: { content },
      update: { content },
    }),
  );
  return NextResponse.json({ content });
}
