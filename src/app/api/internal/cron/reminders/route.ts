import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatDateBR } from "@/lib/format";
import { sendEvolutionWhatsApp } from "@/lib/whatsapp";

/**
 * Endpoint interno chamado pelo container `cron` na VPS a cada 5 minutos.
 * Protegido pelo header `Authorization: Bearer <CRON_SECRET>`.
 */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const secret = process.env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await prisma.studioSettings.findUnique({ where: { id: "default" } });
  if (!settings?.autoWhatsappEnabled) {
    return NextResponse.json({ ok: true, skipped: "autoWhatsappEnabled=false" });
  }

  const now = new Date();
  const upcoming = await prisma.appointment.findMany({
    where: {
      status: { in: ["PENDING", "CONFIRMED"] },
      OR: [{ reminder24hSentAt: null }, { reminder2hSentAt: null }],
    },
    include: { client: true, services: true },
    take: 50,
  });

  let sent24h = 0;
  let sent2h = 0;

  for (const appt of upcoming) {
    const apptDate = new Date(`${appt.date}T${appt.startTime}:00-03:00`);
    const hoursUntil = (apptDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    const serviceNames = appt.services.map((s) => s.serviceName).join(", ");

    // Lembrete de 24h (janela entre 22h e 25h antes)
    if (!appt.reminder24hSentAt && hoursUntil > 2 && hoursUntil <= 24.5) {
      const result = await sendEvolutionWhatsApp({
        phone: appt.client.phone,
        kind: "REMINDER_24H",
        appointmentId: appt.id,
        message: `Olá ${appt.client.name}! ✨ Passando para lembrar do seu atendimento na *Gabi Depil* amanhã, *${formatDateBR(
          appt.date
        )} às ${appt.startTime}* (${serviceNames}). Qualquer dúvida, estamos por aqui!`,
      });
      if (result.ok) {
        await prisma.appointment.update({
          where: { id: appt.id },
          data: { reminder24hSentAt: new Date() },
        });
        sent24h++;
      }
    }

    // Lembrete de 2h (janela entre 0.5h e 2.5h antes)
    if (!appt.reminder2hSentAt && hoursUntil > 0.2 && hoursUntil <= 2.5) {
      const result = await sendEvolutionWhatsApp({
        phone: appt.client.phone,
        kind: "REMINDER_2H",
        appointmentId: appt.id,
        message: `Oi ${appt.client.name}! 💕 Seu horário na *Gabi Depil* é hoje às *${appt.startTime}*. Te esperamos em ${settings.addressLine}!`,
      });
      if (result.ok) {
        await prisma.appointment.update({
          where: { id: appt.id },
          data: { reminder2hSentAt: new Date() },
        });
        sent2h++;
      }
    }
  }

  return NextResponse.json({ ok: true, sent24h, sent2h });
}
