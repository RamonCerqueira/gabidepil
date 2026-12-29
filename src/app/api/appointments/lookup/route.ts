import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/format";

const lookupSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(30),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = lookupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe seu nome e telefone válidos." },
        { status: 400 }
      );
    }

    const { name, phone } = parsed.data;
    const normalized = normalizePhone(phone);
    const digits = phone.replace(/\D/g, "");
    const phoneCandidates = Array.from(
      new Set([
        normalized,
        digits,
        digits.startsWith("55") ? digits.slice(2) : `55${digits}`,
      ])
    ).filter((p) => p.length >= 8);

    const appointments = await prisma.appointment.findMany({
      where: {
        client: {
          phone: { in: phoneCandidates },
          name: { contains: name, mode: "insensitive" },
        },
      },
      include: {
        services: { select: { serviceName: true } },
      },
      orderBy: [{ date: "desc" }, { startTime: "desc" }],
      take: 5,
    });

    if (appointments.length === 0) {
      return NextResponse.json(
        { error: "Nenhum agendamento encontrado com esse nome e telefone." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      appointments: appointments.map((a) => ({
        publicToken: a.publicToken,
        date: a.date,
        startTime: a.startTime,
        endTime: a.endTime,
        status: a.status,
        services: a.services.map((s) => s.serviceName),
        manageUrl: `/agendamento/${a.publicToken}`,
      })),
    });
  } catch (err) {
    console.error("lookup appointment error:", err);
    return NextResponse.json(
      { error: "Não foi possível consultar agora. Tente novamente." },
      { status: 500 }
    );
  }
}
