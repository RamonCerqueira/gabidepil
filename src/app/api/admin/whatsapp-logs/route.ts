import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const logs = await withAdminRls((tx) =>
    tx.whatsAppLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
    })
  );

  return NextResponse.json({ logs });
}
