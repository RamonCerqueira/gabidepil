import { NextRequest, NextResponse } from "next/server";
import { withAdminRls } from "@/lib/prisma";
import { formatDateBR } from "@/lib/format";
import { studioDay } from "@/lib/calendar";
import { dueReminder } from "@/lib/reminders";
import { sendEvolutionWhatsApp } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const now = new Date();
  const { settings, upcoming } = await withAdminRls(async (tx) => {
    const settings = await tx.studioSettings.findUnique({
      where: { id: "default" },
    });
    const upcoming = settings?.autoWhatsappEnabled
      ? await tx.appointment.findMany({
          where: {
            date: {
              gte: studioDay(+now),
              lte: studioDay(+now + 24.5 * 3600000),
            },
            status: { in: ["PENDING", "CONFIRMED"] },
            OR: [{ reminder24hSentAt: null }, { reminder2hSentAt: null }],
          },
          include: {
            client: { select: { phone: true, name: true } },
            services: true,
          },
          orderBy: [{ date: "asc" }, { startTime: "asc" }],
        })
      : [];
    return { settings, upcoming };
  });
  if (!settings?.autoWhatsappEnabled)
    return NextResponse.json({
      ok: true,
      skipped: "autoWhatsappEnabled=false",
    });
  let sent24h = 0,
    sent2h = 0;
  for (const visit of upcoming) {
    const { id, date, startTime } = visit;
    const field = dueReminder(
      Date.parse(date + "T" + startTime + ":00-03:00"),
      +now,
    );
    if (!field || visit[field]) continue;
    const claimed = await withAdminRls((tx) =>
      tx.appointment.updateMany({
        where: {
          id,
          date,
          startTime,
          status: { in: ["PENDING", "CONFIRMED"] },
          [field]: null,
        },
        data: { [field]: now },
      }),
    );
    if (!claimed.count) continue;
    const early = field === "reminder24hSentAt";
    const result = await sendEvolutionWhatsApp({
      phone: visit.client.phone,
      appointmentId: id,
      kind: early ? "REMINDER_24H" : "REMINDER_2H",
      message: `Olá ${visit.client.name}! Seu atendimento na ${settings.studioName} será em ${formatDateBR(date)} às ${startTime} (${visit.services.map((s) => s.serviceName).join(", ")}). ${settings.addressLine}.`,
    }).catch(() => ({ ok: false }));
    if (!result.ok) {
      await withAdminRls((tx) =>
        tx.appointment.updateMany({
          where: { id, date, startTime, [field]: now },
          data: { [field]: null },
        }),
      );
    } else if (early) sent24h++;
    else sent2h++;
  }
  return NextResponse.json({ ok: true, sent24h, sent2h });
}
