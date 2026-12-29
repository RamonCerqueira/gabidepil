import { NextRequest, NextResponse } from "next/server";
import {studioDay} from "@/lib/calendar";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const date = req.nextUrl.searchParams.get("date");
  const appointments = await withAdminRls((tx) =>
    tx.appointment.findMany({
      where: date ? { date } : {date:{gte:studioDay()}},
      include: { client: true, services: true },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],

    })
  );

  return NextResponse.json({ appointments });
}
