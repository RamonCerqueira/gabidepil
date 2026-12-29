import { NextRequest, NextResponse } from "next/server";
import { withAdminRls } from "@/lib/prisma";
import { lockSchedule } from "@/lib/availability";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const body = await req.json().catch(() => ({}));
    if (body.action !== "cancel") {
      return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
    }

    return await withAdminRls(async (prisma) => {
      await lockSchedule(prisma);
      const appointment = await prisma.appointment.findUnique({
        where: { publicToken: token },
      });
      if (!appointment) {
        return NextResponse.json(
          { error: "Agendamento não encontrado." },
          { status: 404 },
        );
      }

      if (!["PENDING", "CONFIRMED"].includes(appointment.status)) {
        return NextResponse.json(
          { error: "Este agendamento não pode mais ser cancelado." },
          { status: 400 },
        );
      }

      const settings = await prisma.studioSettings.findUnique({
        where: { id: "default" },
      });
      const minHours = settings?.cancellationHours ?? 4;
      const apptDate = new Date(
        `${appointment.date}T${appointment.startTime}:00-03:00`,
      );
      const diffHours = (apptDate.getTime() - Date.now()) / (1000 * 60 * 60);

      if (diffHours < minHours) {
        return NextResponse.json(
          {
            error: `O cancelamento online exige ${minHours}h de antecedência. Fale com a Gabi pelo WhatsApp.`,
          },
          { status: 400 },
        );
      }

      const updated = await prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: "CANCELLED" },
      });

      return NextResponse.json({ ok: true, status: updated.status });
    });
  } catch (err) {
    console.error("cancel appointment error:", err);
    return NextResponse.json(
      { error: "Erro ao cancelar agendamento." },
      { status: 500 },
    );
  }
}
