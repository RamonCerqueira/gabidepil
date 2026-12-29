import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminRls } from "@/lib/prisma";
import { normalizePhone } from "@/lib/format";

const schema = z.object({
  courseId: z.string().optional(),
  name: z.string().min(2).max(120),
  phone: z.string().min(8).max(30),
  message: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verifique nome e WhatsApp." },
        { status: 400 },
      );
    }

    const lead = await withAdminRls((tx) =>
      tx.courseLead.create({
        data: {
          courseId: parsed.data.courseId || null,
          name: parsed.data.name.trim(),
          phone: normalizePhone(parsed.data.phone),
          message: parsed.data.message,
        },
      }),
    );

    return NextResponse.json({ ok: true, id: lead.id });
  } catch (err) {
    console.error("course lead error:", err);
    return NextResponse.json(
      { error: "Erro ao registrar interesse." },
      { status: 500 },
    );
  }
}
