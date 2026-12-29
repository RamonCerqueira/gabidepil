import { NextRequest, NextResponse } from "next/server";
import { schedule } from "@/lib/availability";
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
    const days = await schedule(date, duration, count);
    return NextResponse.json(
      params.has("days")
        ? {
            days: days.map(({ date, slots }) => ({
              date,
              times: slots.filter((s) => s.available).map((s) => s.startTime),
            })),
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
