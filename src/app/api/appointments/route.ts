import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAvailableSlots } from "@/lib/availability";
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDateBR,
  minutesToTime,
  normalizePhone,
  timeToMinutes,
} from "@/lib/format";
import { sendEvolutionWhatsApp } from "@/lib/whatsapp";

const createSchema = z.object({
  serviceIds: z.array(z.string().min(1)).min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  clientName: z.string().min(2).max(120),
  clientPhone: z.string().min(8).max(30),
  paymentMethod: z.enum(["PIX_MANUAL", "CASH", "CREDIT_CARD", "DEBIT_CARD", "OTHER"]).default("PIX_MANUAL"),
  notes: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos. Verifique os campos preenchidos." },
        { status: 400 }
      );
    }

    const { serviceIds, date, startTime, clientName, clientPhone, paymentMethod, notes } =
      parsed.data;

    const services = await prisma.service.findMany({
      where: { id: { in: serviceIds }, active: true },
    });

    if (services.length === 0) {
      return NextResponse.json(
        { error: "Nenhum serviço válido encontrado." },
        { status: 400 }
      );
    }

    const totalMinutes = services.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalPriceCents = services.reduce(
      (acc, s) => acc + (s.promoPriceCents ?? s.priceCents),
      0
    );

    const availability = await getAvailableSlots({ date, durationMinutes: totalMinutes });
    const slotOk = availability.slots.some((s) => s.startTime === startTime && s.available);
    if (!availability.isOpen || !slotOk) {
      return NextResponse.json(
        { error: "Esse horário acabou de ficar indisponível. Escolha outro horário." },
        { status: 409 }
      );
    }

    const endTime = minutesToTime(timeToMinutes(startTime) + totalMinutes);
    const normalizedPhone = normalizePhone(clientPhone);

    const client = await prisma.client.upsert({
      where: { phone: normalizedPhone },
      update: { name: clientName.trim() },
      create: { name: clientName.trim(), phone: normalizedPhone },
    });

    const appointment = await prisma.appointment.create({
      data: {
        clientId: client.id,
        date,
        startTime,
        endTime,
        totalMinutes,
        totalPriceCents,
        paymentMethod,
        notes,
        services: {
          create: services.map((s) => ({
            serviceId: s.id,
            serviceName: s.name,
            priceCents: s.promoPriceCents ?? s.priceCents,
            durationMinutes: s.durationMinutes,
          })),
        },
      },
    });

    const settings = await prisma.studioSettings.findUnique({ where: { id: "default" } });
    const studioPhone = settings?.whatsappPhone || "5571987687031";
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gabidepil.com.br").replace(/\/$/, "");
    const manageUrl = `/agendamento/${appointment.publicToken}`;

    const serviceNames = services.map((s) => s.name).join(", ");
    const msg = [
      `Olá Gabi! Acabei de fazer um pré-agendamento pelo site:`,
      `• Cliente: ${client.name}`,
      `• Serviços: ${serviceNames}`,
      `• Data: ${formatDateBR(date)} às ${startTime}`,
      `• Valor estimado: ${formatCurrency(totalPriceCents)}`,
      `• Link do agendamento: ${siteUrl}${manageUrl}`,
    ].join("\n");

    const whatsappUrl = buildWhatsAppLink(studioPhone, msg);

    if (settings?.autoWhatsappEnabled) {
      await sendEvolutionWhatsApp({
        phone: normalizedPhone,
        kind: "CONFIRMATION",
        appointmentId: appointment.id,
        message: `Olá ${client.name}! 💕 Recebemos seu pré-agendamento na *Gabi Depil* para *${formatDateBR(
          date
        )} às ${startTime}* (${serviceNames}). Valor estimado: ${formatCurrency(
          totalPriceCents
        )}. Em breve confirmaremos seu horário!`,
      });
    }

    return NextResponse.json({
      id: appointment.id,
      publicToken: appointment.publicToken,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      totalMinutes: appointment.totalMinutes,
      totalPriceCents: appointment.totalPriceCents,
      paymentMethod: appointment.paymentMethod,
      whatsappUrl,
      manageUrl,
    });
  } catch (err) {
    console.error("create appointment error:", err);
    return NextResponse.json(
      { error: "Erro ao salvar o agendamento." },
      { status: 500 }
    );
  }
}
