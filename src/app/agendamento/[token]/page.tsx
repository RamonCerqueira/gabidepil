import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, withAdminRls } from "@/lib/prisma";
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDateBR,
  formatDuration,
  PAYMENT_METHOD_LABELS_PT,
  STATUS_LABELS_PT,
} from "@/lib/format";
import { BrandLogo } from "@/components/BrandMark";
import { CancelAppointmentButton } from "@/components/CancelAppointmentButton";
import { Calendar, Clock, MapPin, MessageCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AppointmentDetailPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const [appointment, settings] = await Promise.all([
    withAdminRls((tx) =>
      tx.appointment.findUnique({
        where: { publicToken: token },
        include: { services: true },
      }),
    ),
    prisma.studioSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!appointment) notFound();

  const studioPhone = settings?.whatsappPhone || "5571987687031";
  const waMsg = `Olá Gabi! Estou falando sobre meu agendamento de ${formatDateBR(
    appointment.date,
  )} às ${appointment.startTime} (${appointment.services
    .map((s) => s.serviceName)
    .join(", ")}).`;
  const waUrl = buildWhatsAppLink(studioPhone, waMsg);
  const canCancel =
    appointment.status === "PENDING" || appointment.status === "CONFIRMED";

  return (
    <main className="studio-portal min-h-screen bg-ivory py-12 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <BrandLogo
              studioName={settings?.studioName || "Gabi Depil"}
              tagline={settings?.tagline || "Especialista em Depilação"}
              compact
            />
          </Link>
        </div>

        <div className="soft-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                Meu agendamento
              </p>
              <h1 className="font-display text-3xl text-espresso mt-0.5">
                {settings?.studioName || "Gabi Depil"}
              </h1>
            </div>
            <span className="rounded-full bg-rose-soft text-rose-dark px-3 py-1 text-xs font-semibold">
              {STATUS_LABELS_PT[appointment.status] || appointment.status}
            </span>
          </div>

          <div className="rounded-2xl bg-champagne/60 border border-line p-4 space-y-2.5 text-sm">
            <div className="flex items-center gap-2 text-espresso font-medium">
              <Calendar className="w-4 h-4 text-rose" />
              {formatDateBR(appointment.date)}
            </div>
            <div className="flex items-center gap-2 text-espresso font-medium">
              <Clock className="w-4 h-4 text-rose" />
              {appointment.startTime} – {appointment.endTime} (
              {formatDuration(appointment.totalMinutes)})
            </div>
            <div className="flex items-center gap-2 text-espresso-soft">
              <MapPin className="w-4 h-4 text-rose" />
              {settings?.addressLine ||
                "R. Santos Titara, 12 - Massaranduba"},{" "}
              {settings?.cityState || "Salvador - BA"}
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs uppercase tracking-wider text-muted font-semibold">
              Serviços escolhidos
            </p>
            {appointment.services.map((s) => (
              <div
                key={s.id}
                className="flex justify-between py-1 border-b border-line/60"
              >
                <span className="text-espresso">{s.serviceName}</span>
                <span className="font-semibold text-espresso">
                  {formatCurrency(s.priceCents)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 font-bold text-base">
              <span>Total estimado</span>
              <span className="text-rose-dark">
                {formatCurrency(appointment.totalPriceCents)}
              </span>
            </div>
            <p className="text-xs text-muted">
              Pagamento:{" "}
              {PAYMENT_METHOD_LABELS_PT[appointment.paymentMethod] ||
                appointment.paymentMethod}
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose text-white px-5 py-3 text-sm font-semibold hover:bg-rose-dark transition"
            >
              <MessageCircle className="w-4 h-4" />
              Falar com a Gabi no WhatsApp
            </a>
            {canCancel && <CancelAppointmentButton token={token} />}
          </div>
        </div>

        <p className="text-center">
          <Link
            href="/"
            className="text-xs text-muted hover:text-espresso underline"
          >
            Voltar para a página inicial
          </Link>
        </p>
      </div>
    </main>
  );
}
