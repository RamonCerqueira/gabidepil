import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";
import { schedule, freeDays } from "@/lib/availability";
import { studioDay } from "@/lib/calendar";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await getSession()))
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await context.params;
  const days = await withAdminRls(async (tx) => {
    const visit = await tx.appointment.findFirst({
      where: { id, status: { in: ["PENDING", "CONFIRMED"] } },
      select: { totalMinutes: true },
    });
    if (!visit) return null;
    return freeDays(
      await schedule(studioDay(), visit.totalMinutes, 91, tx, id),
    );
  });
  if (!days)
    return NextResponse.json(
      { error: "Atendimento não disponível." },
      { status: 404 },
    );
  return NextResponse.json(
    { days },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
