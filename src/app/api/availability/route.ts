import { NextRequest, NextResponse } from "next/server";
import { schedule, freeDays } from "@/lib/availability";
import { withAdminRls } from "@/lib/prisma";
import { validDay, studioDay } from "@/lib/calendar";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const date = params.get("date") ?? studioDay();
  const duration = Number(params.get("duration") ?? 30);
  const count = Number(params.get("days") ?? 1);
  if (
    !validDay(date) ||
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > 1440 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 91
  ) {
    return NextResponse.json(
      { error: "Data ou duração inválida." },
      { status: 400 },
    );
  }
  try {
    // Private occupancy data is used only to compute public times.
    const days = await withAdminRls((tx) =>
      schedule(date, duration, count, tx),
    );
    return NextResponse.json(
      params.has("days")
        ? {
            days: freeDays(days),
          }
        : days[0],
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("availability error", err);
    return NextResponse.json(
      { error: "Erro ao consultar horários." },
      { status: 500 },
    );
  }
}
