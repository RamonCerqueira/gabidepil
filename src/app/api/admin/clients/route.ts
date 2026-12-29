import { normalizePhone } from "@/lib/format";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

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
    }),
  );

  const enriched = clients.map((c) => {
    const valid = c.appointments.filter((a) => a.status !== "CANCELLED");
    const totalSpentCents = valid
      .filter((a) => a.paymentStatus === "PAID")
      .reduce((acc, a) => acc + a.totalPriceCents, 0);
    const lastVisit = valid.find((a) => a.status === "COMPLETED")?.date || null;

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

export async function POST(req: NextRequest) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Acesso restrito." }, { status: 403 });
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(120),
      phone: z
        .string()
        .transform(normalizePhone)
        .pipe(z.string().regex(/^55[1-9]\d{9,10}$/)),
      email: z.string().email().nullable(),
      birthDate: z.string().nullable(),
      privateNotes: z.string().max(1000).nullable(),
    })
    .safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confira nome, telefone e e-mail." },
      { status: 400 },
    );
  const result = await withAdminRls((tx) =>
    tx.client.createMany({ data: [parsed.data], skipDuplicates: true }),
  );
  return result.count
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "Telefone já cadastrado." }, { status: 409 });
}
