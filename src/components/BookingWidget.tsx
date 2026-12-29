"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { formatCurrency, formatDateBR, formatDuration, buildWhatsAppLink } from "@/lib/format";

export interface BookingServiceItem {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  promoPriceCents: number | null;
  durationMinutes: number;
  imageUrl: string | null;
  featured: boolean;
}

export interface BookingCategory {
  id: string;
  name: string;
  description: string | null;
  services: BookingServiceItem[];
}

interface SlotItem {
  startTime: string;
  endTime: string;
  available: boolean;
}

interface CreatedAppointment {
  id: string;
  publicToken: string;
  date: string;
  startTime: string;
  endTime: string;
  totalPriceCents: number;
  totalMinutes: number;
  paymentMethod: string;
  whatsappUrl: string;
  manageUrl: string;
}

export function BookingWidget({
  categories,
  whatsappPhone,
  pixKey,
  pixHolderName,
  pixInstructions,
}: {
  categories: BookingCategory[];
  whatsappPhone: string;
  pixKey: string;
  pixHolderName: string;
  pixInstructions: string;
}) {
  const nonEmptyCategories = useMemo(
    () => categories.filter((c) => c.services.length > 0),
    [categories]
  );

  const [activeCatId, setActiveCatId] = useState<string>(nonEmptyCategories[0]?.id ?? "");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const todayISO = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  const [date, setDate] = useState(todayISO);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsMessage, setSlotsMessage] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"PIX_MANUAL" | "CASH">("PIX_MANUAL");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedAppointment | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  const allServices = useMemo(
    () => nonEmptyCategories.flatMap((c) => c.services),
    [nonEmptyCategories]
  );

  const selectedServices = useMemo(
    () => allServices.filter((s) => selectedIds.includes(s.id)),
    [allServices, selectedIds]
  );

  const totalMinutes = useMemo(
    () => selectedServices.reduce((acc, s) => acc + s.durationMinutes, 0),
    [selectedServices]
  );

  const totalPriceCents = useMemo(
    () => selectedServices.reduce((acc, s) => acc + (s.promoPriceCents ?? s.priceCents), 0),
    [selectedServices]
  );

  useEffect(() => {
    if (step !== 2 || totalMinutes <= 0 || !date) return;
    let active = true;
    setSlotsLoading(true);
    setSlotsMessage(null);
    setSelectedTime("");

    fetch(`/api/availability?date=${encodeURIComponent(date)}&duration=${totalMinutes}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setSlots([]);
          setSlotsMessage(
            "Agenda aguardando conexão com o banco de dados para exibir os horários em tempo real."
          );
          return;
        }
        if (!data.isOpen) {
          setSlots([]);
          setSlotsMessage(data.reason || "Estúdio fechado nesta data.");
        } else {
          setSlots(data.slots || []);
          const hasAny = (data.slots || []).some((s: SlotItem) => s.available);
          if (!hasAny) {
            setSlotsMessage("Sem horários livres nesta data. Tente outro dia.");
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setSlots([]);
        setSlotsMessage("Não foi possível carregar os horários agora.");
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [step, date, totalMinutes]);

  function toggleService(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!clientName.trim() || !clientPhone.trim()) {
      setError("Informe seu nome e WhatsApp para concluir a reserva.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceIds: selectedIds,
          date,
          startTime: selectedTime,
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          paymentMethod,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível confirmar o agendamento.");
      }
      setCreated(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao agendar.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyPix() {
    if (!pixKey) return;
    await navigator.clipboard.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2000);
  }

  if (nonEmptyCategories.length === 0) {
    return (
      <div className="editorial-card rounded-3xl px-6 py-8 max-w-2xl mx-auto text-center space-y-2">
        <div className="w-11 h-11 rounded-full bg-rose-soft text-rose-dark flex items-center justify-center mx-auto border border-rose/15">
          <Sparkles className="w-5 h-5" />
        </div>
        <h3 className="font-display text-2xl sm:text-3xl text-espresso">
          Nenhum serviço disponível no momento
        </h3>
        <p className="text-xs sm:text-sm text-espresso-soft leading-relaxed max-w-md mx-auto">
          Assim que os serviços forem publicados no painel administrativo, eles aparecerão aqui
          para agendamento online.
        </p>
      </div>
    );
  }

  if (created) {
    const questionWaUrl = buildWhatsAppLink(
      whatsappPhone,
      `Olá Gabi! Fiz meu agendamento pelo site para ${formatDateBR(created.date)} às ${created.startTime} e gostaria de tirar uma dúvida.`
    );
    return (
      <div className="soft-card rounded-[2rem] p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <CheckCircle2 className="w-12 h-12 text-rose mx-auto" />
          <h3 className="font-display text-3xl text-espresso">Agendamento registrado!</h3>
          <p className="text-sm text-espresso-soft">
            Seu horário foi reservado no sistema para{" "}
            <strong className="text-espresso">
              {formatDateBR(created.date)} às {created.startTime}
            </strong>
            . Você pode acompanhar ou cancelar sua reserva pelo link abaixo.
          </p>
        </div>

        <div className="rounded-2xl bg-champagne/60 border border-line p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Serviços</span>
            <span className="font-medium text-right text-espresso">
              {selectedServices.map((s) => s.name).join(", ")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Duração estimada</span>
            <span className="font-medium text-espresso">{formatDuration(created.totalMinutes)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-2 mt-2">
            <span className="text-muted font-medium">Valor estimado</span>
            <span className="font-bold text-rose-dark">
              {formatCurrency(created.totalPriceCents)}
            </span>
          </div>
        </div>

        {paymentMethod === "PIX_MANUAL" && pixKey && (
          <div className="rounded-2xl border border-gold/40 bg-ivory p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              Pix Manual (Opcional)
            </p>
            <p className="text-xs text-espresso-soft">{pixInstructions}</p>
            <div className="flex items-center gap-2 pt-1">
              <code className="flex-1 rounded-xl bg-white border border-line px-3 py-2 text-xs text-espresso truncate">
                {pixKey}
              </code>
              <button
                type="button"
                onClick={copyPix}
                className="inline-flex items-center gap-1.5 rounded-xl bg-espresso text-white px-3.5 py-2 text-xs font-semibold hover:bg-espresso/90 transition"
              >
                {copiedPix ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPix ? "Copiado" : "Copiar"}
              </button>
            </div>
            <p className="text-[11px] text-muted">Titular: {pixHolderName}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={created.manageUrl}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-espresso text-ivory px-6 py-3.5 text-sm font-semibold hover:bg-rose-dark transition shadow-sm"
          >
            Ver / gerenciar meu agendamento
          </a>
          <a
            href={questionWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-sm font-semibold text-espresso hover:bg-champagne transition"
          >
            <MessageCircle className="w-4 h-4 text-rose" />
            Tirar dúvida no WhatsApp
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreated(null);
            setSelectedIds([]);
            setSelectedTime("");
            setStep(1);
          }}
          className="block mx-auto text-xs text-muted underline hover:text-espresso"
        >
          Fazer outro agendamento
        </button>
      </div>
    );
  }

  const activeCategory =
    nonEmptyCategories.find((c) => c.id === activeCatId) || nonEmptyCategories[0];

  return (
    <div className="soft-card rounded-[2rem] overflow-hidden max-w-4xl mx-auto">
      {/* Indicador de passos */}
      <div className="flex border-b border-line bg-cream/80 text-xs sm:text-sm">
        {[
          { n: 1, label: "1. Serviços" },
          { n: 2, label: "2. Data e Hora" },
          { n: 3, label: "3. Seus Dados" },
        ].map((item) => (
          <button
            key={item.n}
            type="button"
            disabled={item.n > 1 && selectedIds.length === 0}
            onClick={() => {
              if (item.n === 3 && !selectedTime) return;
              setStep(item.n as 1 | 2 | 3);
            }}
            className={`flex-1 py-4 px-2 font-semibold tracking-wide transition border-b-2 ${
              step === item.n
                ? "border-rose text-espresso bg-white"
                : "border-transparent text-muted hover:text-espresso disabled:opacity-45"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-8">
        {step === 1 && (
          <div className="space-y-6">
            {/* Abas de categoria */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {nonEmptyCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCatId(cat.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition border ${
                    activeCategory.id === cat.id
                      ? "bg-espresso text-white border-espresso"
                      : "bg-ivory text-espresso-soft border-line hover:border-rose/50"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Lista de serviços */}
            <div className="grid sm:grid-cols-2 gap-3.5">
              {activeCategory.services.map((service) => {
                const isSelected = selectedIds.includes(service.id);
                const finalPrice = service.promoPriceCents ?? service.priceCents;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => toggleService(service.id)}
                    className={`text-left rounded-2xl border p-4 transition flex flex-col gap-2 ${
                      isSelected
                        ? "border-rose bg-rose-soft/60 ring-1 ring-rose/30"
                        : "border-line bg-white hover:border-rose/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-espresso text-sm sm:text-base">
                          {service.name}
                        </p>
                        {service.description && (
                          <p className="text-xs text-muted mt-0.5 line-clamp-2">
                            {service.description}
                          </p>
                        )}
                      </div>
                      <span
                        className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center border transition ${
                          isSelected
                            ? "bg-rose border-rose text-white"
                            : "border-line bg-ivory text-transparent"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 mt-auto">
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDuration(service.durationMinutes)}
                      </span>
                      <div className="text-right">
                        {service.promoPriceCents !== null && (
                          <span className="text-[11px] line-through text-muted mr-1.5">
                            {formatCurrency(service.priceCents)}
                          </span>
                        )}
                        <span className="text-sm font-bold text-rose-dark">
                          {formatCurrency(finalPrice)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Rodapé de resumo */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-line">
              <div className="text-sm">
                <p className="text-muted">
                  {selectedIds.length === 0
                    ? "Selecione 1 ou mais serviços"
                    : `${selectedIds.length} serviço(s) · ${formatDuration(totalMinutes)}`}
                </p>
                {selectedIds.length > 0 && (
                  <p className="text-lg font-bold text-espresso">
                    Total: {formatCurrency(totalPriceCents)}
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => setStep(2)}
                className="rounded-full bg-rose text-white px-7 py-3 text-sm font-semibold hover:bg-rose-dark transition disabled:opacity-40"
              >
                Escolher data e horário
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Escolha a data
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-rose absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={date}
                    min={todayISO}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full sm:w-64 rounded-xl border border-line bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
                  />
                </div>
              </div>
              <p className="text-xs text-muted">
                Duração total: <strong className="text-espresso">{formatDuration(totalMinutes)}</strong>
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                Horários disponíveis
              </p>
              {slotsLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-muted">
                  <Loader2 className="w-4 h-4 animate-spin text-rose" />
                  Consultando agenda em tempo real...
                </div>
              ) : slotsMessage ? (
                <div className="rounded-2xl bg-champagne/60 border border-line p-6 text-center text-sm text-espresso-soft">
                  {slotsMessage}
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
                  {slots.map((slot) => (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.startTime)}
                      className={`rounded-xl py-2.5 px-2 text-sm font-semibold border transition ${
                        !slot.available
                          ? "bg-champagne/40 text-muted/50 border-line/60 line-through cursor-not-allowed"
                          : selectedTime === slot.startTime
                          ? "bg-rose text-white border-rose shadow-sm"
                          : "bg-white text-espresso border-line hover:border-rose"
                      }`}
                    >
                      {slot.startTime}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-line">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-espresso-soft hover:bg-champagne transition"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={!selectedTime}
                onClick={() => setStep(3)}
                className="rounded-full bg-rose text-white px-7 py-3 text-sm font-semibold hover:bg-rose-dark transition disabled:opacity-40"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={handleConfirm} className="space-y-5">
            <div className="rounded-2xl bg-champagne/60 border border-line p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-semibold text-espresso">
                  {formatDateBR(date)} às {selectedTime}
                </p>
                <p className="text-xs text-muted">
                  {selectedServices.map((s) => s.name).join(" · ")}
                </p>
              </div>
              <p className="text-base font-bold text-rose-dark">
                {formatCurrency(totalPriceCents)}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-espresso-soft mb-1">
                  Seu nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex.: Ana Paula Santos"
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-espresso-soft mb-1">
                  Seu WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="(71) 99999-9999"
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-espresso-soft mb-2">
                Como prefere pagar? (Pagamento manual)
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("PIX_MANUAL")}
                  className={`rounded-xl border p-3 text-left text-sm transition ${
                    paymentMethod === "PIX_MANUAL"
                      ? "border-rose bg-rose-soft/60 text-espresso font-semibold"
                      : "border-line bg-white text-espresso-soft"
                  }`}
                >
                  Pix manual (chave exibida ao concluir)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CASH")}
                  className={`rounded-xl border p-3 text-left text-sm transition ${
                    paymentMethod === "CASH"
                      ? "border-rose bg-rose-soft/60 text-espresso font-semibold"
                      : "border-line bg-white text-espresso-soft"
                  }`}
                >
                  Pagamento presencial no estúdio
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso-soft mb-1">
                Observações (opcional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: pele sensível, primeira vez no Método Espanhol..."
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose resize-none"
              />
            </div>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

            <div className="flex items-center justify-between pt-4 border-t border-line">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-espresso-soft hover:bg-champagne transition"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-rose text-white px-7 py-3 text-sm font-semibold hover:bg-rose-dark transition disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Confirmar reserva
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
