import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/availability";

export async function GET(req: NextRequest) {
  try {
    const date = req.nextUrl.searchParams.get("date") || "";
    const duration = Number(req.nextUrl.searchParams.get("duration") || "30");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Data inválida." }, { status: 400 });
    }
    const safeDuration = Number.isFinite(duration) && duration > 0 ? Math.min(duration, 480) : 30;
    const result = await getAvailableSlots({ date, durationMinutes: safeDuration });
    return NextResponse.json(result);
  } catch (err) {
    console.error("availability error:", err);
    return NextResponse.json({ error: "Erro ao consultar horários." }, { status: 500 });
  }
}
