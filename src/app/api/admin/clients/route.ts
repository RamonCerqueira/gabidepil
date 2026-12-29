import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();

  const clients = await withAdminRls((tx) =>
    tx.client.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
            ],
          }
        : undefined,
      include: {
        appointments: {
          orderBy: { date: "desc" },
          select: {
            id: true,
            date: true,
            startTime: true,
            status: true,
            paymentStatus: true,
            totalPriceCents: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 200,
    })
  );

  const enriched = clients.map((c) => {
    const valid = c.appointments.filter((a) => a.status !== "CANCELLED");
    const totalSpentCents = valid
      .filter((a) => a.status === "COMPLETED" || a.paymentStatus === "PAID")
      .reduce((acc, a) => acc + a.totalPriceCents, 0);
    const lastVisit = valid[0]?.date || null;

    return {
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      birthDate: c.birthDate,
      privateNotes: c.privateNotes,
      appointmentCount: valid.length,
      totalSpentCents,
      lastVisit,
    };
  });

  return NextResponse.json({ clients: enriched });
}
