import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const createSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  description: z.string().min(2).max(200),
  amountCents: z.number().int().min(1),
  paymentMethod: z
    .enum(["PIX_MANUAL", "CASH", "CREDIT_CARD", "DEBIT_CARD", "OTHER"])
    .default("PIX_MANUAL"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const [entries, paidAppointments] = await withAdminRls((tx) =>
    Promise.all([
      tx.financialEntry.findMany({
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
      tx.appointment.findMany({
        where: { status: { not: "CANCELLED" }, paymentStatus: "PAID" },
        select: {
          id: true,
          date: true,
          totalPriceCents: true,
          paymentMethod: true,
        },
      }),
    ]),
  );

  const manualIncome = entries
    .filter((e) => e.type === "INCOME")
    .reduce((acc, e) => acc + e.amountCents, 0);
  const manualExpenses = entries
    .filter((e) => e.type === "EXPENSE")
    .reduce((acc, e) => acc + e.amountCents, 0);
  const appointmentIncome = paidAppointments.reduce(
    (acc, a) => acc + a.totalPriceCents,
    0,
  );

  return NextResponse.json({
    entries,
    summary: {
      appointmentIncome,
      manualIncome,
      totalIncome: appointmentIncome + manualIncome,
      totalExpenses: manualExpenses,
      balance: appointmentIncome + manualIncome - manualExpenses,
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados do lançamento inválidos." },
      { status: 400 },
    );
  }

  const entry = await withAdminRls((tx) =>
    tx.financialEntry.create({
      data: {
        type: parsed.data.type,
        description: parsed.data.description.trim(),
        amountCents: parsed.data.amountCents,
        paymentMethod: parsed.data.paymentMethod,
        date: parsed.data.date,
      },
    }),
  );

  return NextResponse.json({ entry }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  await withAdminRls((tx) => tx.financialEntry.delete({ where: { id } }));
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Acesso restrito." }, { status: 403 });
  const parsed = createSchema
    .extend({ id: z.string().min(1) })
    .safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Revise os campos." }, { status: 400 });
  const { id, ...data } = parsed.data;
  const entry = await withAdminRls((tx) =>
    tx.financialEntry.update({ where: { id }, data }),
  );
  return NextResponse.json({ entry });
}
