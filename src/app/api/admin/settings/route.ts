import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, requireAdmin } from "@/lib/auth";
import { withAdminRls } from "@/lib/prisma";

const schema = z.object({
  studioName: z.string().min(2).max(100).optional(),
  instagramUrl: z.string().url().startsWith("https://").optional(),
  instagramHandle: z.string().trim().min(1).max(80).optional(),
  googleMapsUrl: z.string().url().startsWith("https://").optional(),
  googleReviewUrl: z.string().url().startsWith("https://").optional(),
  tagline: z.string().max(120).optional(),
  heroTitle: z.string().max(200).optional(),
  heroSubtitle: z.string().max(400).optional(),
  whatsappPhone: z.string().max(30).optional(),
  whatsappDisplay: z.string().max(30).optional(),
  courseWhatsappPhone: z.string().max(30).optional(),
  courseWhatsappDisplay: z.string().max(30).optional(),
  addressLine: z.string().max(200).optional(),
  pixKey: z.string().max(200).optional(),
  pixHolderName: z.string().max(120).optional(),
  pixInstructions: z.string().max(400).optional(),
  noticeEnabled: z.boolean().optional(),
  noticeText: z.string().max(300).optional(),
  noticeLinkLabel: z.string().max(60).optional(),
  noticeLinkUrl: z
    .string()
    .max(500)
    .refine((s) => !s || /^#[a-z0-9-]+$/i.test(s) || s.startsWith("https://"))
    .optional(),
  slotIntervalMinutes: z.number().int().min(10).max(120).optional(),
  bufferMinutes: z.number().int().min(0).max(60).optional(),
  minAdvanceHours: z.number().int().min(0).max(168).optional(),
  cancellationHours: z.number().int().min(0).max(168).optional(),
  maxBookingDaysAhead: z.number().int().min(1).max(90).optional(),
  cityState: z.string().max(100).optional(),
  zipCode: z.string().max(15).optional(),
  autoWhatsappEnabled: z.boolean().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const [settings, hours, blockedSlots] = await withAdminRls((tx) =>
    Promise.all([
      tx.studioSettings.findUnique({ where: { id: "default" } }),
      tx.businessHour.findMany({ orderBy: { dayOfWeek: "asc" } }),
      tx.blockedSlot.findMany({ orderBy: { date: "asc" } }),
    ]),
  );

  return NextResponse.json({
    settings:
      session.role === "ADMIN"
        ? settings
        : {
            addressLine: settings?.addressLine,
            cityState: settings?.cityState,
            whatsappPhone: settings?.whatsappPhone,
          },
    hours,
    blockedSlots,
  });
}

export async function PUT(req: NextRequest) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const settings = await withAdminRls((tx) =>
    tx.studioSettings.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    }),
  );

  return NextResponse.json({ settings });
}
