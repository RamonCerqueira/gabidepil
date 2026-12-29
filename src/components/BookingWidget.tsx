"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MessageCircle,
  Sparkles,
  User,
} from "lucide-react";
import { buildWhatsAppLink, formatDateBR, formatDuration } from "@/lib/format";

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

const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function toISO(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function BookingWidget({
  categories,
  whatsappPhone,
  openDays = [2, 3, 4, 5, 6],
}: {
  categories: BookingCategory[];
  whatsappPhone: string;
  openDays?: number[];
  pixKey?: string;
  pixHolderName?: string;
  pixInstructions?: string;
}) {
  const nonEmptyCategories = useMemo(
    () => categories.filter((c) => c.services.length > 0),
    [categories]
  );

  const openDaysSet = useMemo(() => new Set(openDays), [openDays]);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Primeiro dia útil aberto a partir de hoje
  const initialDate = useMemo(() => {
    const d = new Date(today);
    for (let i = 0; i < 14; i++) {
      if (openDaysSet.has(d.getDay())) return toISO(d);
      d.setDate(d.getDate() + 1);
    }
    return toISO(today);
  }, [today, openDaysSet]);

  const [activeCatId, setActiveCatId] = useState<string>(nonEmptyCategories[0]?.id ?? "");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const [y, m] = initialDate.split("-").map(Number);
    return new Date(y, m - 1, 1);
  });
  const [date, setDate] = useState(initialDate);

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsMessage, setSlotsMessage] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedAppointment | null>(null);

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

  // Duração usada para consultar a agenda mesmo antes de selecionar serviço
  const queryDuration = totalMinutes > 0 ? totalMinutes : 30;

  useEffect(() => {
    if (!date) return;
    let active = true;
    setSlotsLoading(true);
    setSlotsMessage(null);
    setSelectedTime("");

    fetch(`/api/availability?date=${encodeURIComponent(date)}&duration=${queryDuration}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setSlots([]);
          setSlotsMessage(
            "Agenda aguardando conexão com o banco de dados para exibir os horários."
          );
          return;
        }
        if (!data.isOpen) {
          setSlots([]);
          setSlotsMessage(data.reason || "Estúdio fechado nesta data.");
        } else {
          const list: SlotItem[] = data.slots || [];
          setSlots(list);
          if (!list.some((s) => s.available)) {
            setSlotsMessage("Sem horários livres nesta data. Escolha outro dia.");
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
  }, [date, queryDuration]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{
      dateObj: Date;
      iso: string;
      day: number;
      inMonth: boolean;
      isPast: boolean;
      isOpenDay: boolean;
    }> = [];

    // Preenchimento vazio antes do dia 1
    for (let i = 0; i < startWeekday; i++) {
      const d = new Date(year, month, 1 - (startWeekday - i));
      cells.push({
        dateObj: d,
        iso: toISO(d),
        day: d.getDate(),
        inMonth: false,
        isPast: d < today,
        isOpenDay: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      cells.push({
        dateObj: d,
        iso: toISO(d),
        day,
        inMonth: true,
        isPast: d < today,
        isOpenDay: openDaysSet.has(d.getDay()),
      });
    }

    return cells;
  }, [viewMonth, today, openDaysSet]);

  const canGoPrevMonth = useMemo(() => {
    const prevEnd = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 0);
    return prevEnd >= today;
  }, [viewMonth, today]);

  function toggleService(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (selectedIds.length === 0) {
      setError("Selecione pelo menos 1 serviço na coluna da esquerda.");
      return;
    }
    if (!selectedTime) {
      setError("Escolha um horário disponível na agenda.");
      return;
    }
    if (!clientName.trim() || !clientPhone.trim()) {
      setError("Preencha seu nome e WhatsApp para concluir.");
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
          paymentMethod: "PIX_MANUAL",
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
      `Olá Gabi! Fiz meu agendamento pelo site para ${formatDateBR(created.date)} às ${created.startTime} (${selectedServices.map((s) => s.name).join(", ")}) e gostaria de tirar uma dúvida.`
    );
    return (
      <div className="soft-card rounded-[2rem] p-7 sm:p-10 max-w-2xl mx-auto space-y-6 text-center">
        <div className="space-y-2">
          <CheckCircle2 className="w-12 h-12 text-rose mx-auto" />
          <h3 className="font-display text-3xl sm:text-4xl text-espresso">
            Agendamento registrado!
          </h3>
          <p className="text-sm text-espresso-soft max-w-md mx-auto leading-relaxed">
            Seu horário foi reservado para{" "}
            <strong className="text-espresso">
              {formatDateBR(created.date)} às {created.startTime}
            </strong>
            . Você receberá os valores e a confirmação diretamente no seu WhatsApp.
          </p>
        </div>

        <div className="rounded-2xl bg-cream border border-line p-5 space-y-2.5 text-sm text-left">
          <div className="flex justify-between gap-4">
            <span className="text-muted">Serviços</span>
            <span className="font-medium text-right text-espresso">
              {selectedServices.map((s) => s.name).join(", ")}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted">Duração estimada</span>
            <span className="font-medium text-espresso">{formatDuration(created.totalMinutes)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-2.5 mt-2">
            <span className="text-muted">Valores</span>
            <span className="font-semibold text-rose-dark text-right">
              Enviados na confirmação pelo WhatsApp
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href={created.manageUrl}
            className="btn-sheen flex-1 inline-flex items-center justify-center rounded-full bg-espresso text-ivory px-6 py-3.5 text-sm font-semibold hover:bg-rose-dark transition shadow-sm"
          >
            Ver / gerenciar meu agendamento
          </a>
          <a
            href={questionWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-sm font-semibold text-espresso hover:bg-cream transition"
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
            setNotes("");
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

  const availableSlots = slots.filter((s) => s.available);

  return (
    <form
      onSubmit={handleConfirm}
      className="soft-card rounded-[2rem] overflow-hidden max-w-7xl mx-auto"
    >
      {/* Corpo principal lado a lado: Serviços | Agenda */}
      <div className="grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-line">
        {/* COLUNA 1: SERVIÇOS */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-espresso text-ivory text-xs font-bold flex items-center justify-center">
                1
              </span>
              <div>
                <h3 className="font-display text-2xl sm:text-[1.7rem] text-espresso leading-none">
                  Escolha os serviços
                </h3>
                <p className="text-[11px] text-muted mt-0.5">
                  Valores enviados na confirmação pelo WhatsApp
                </p>
              </div>
            </div>
            {selectedIds.length > 0 && (
              <span className="rounded-full bg-rose-soft text-rose-dark text-[11px] font-semibold px-3 py-1 shrink-0">
                {selectedIds.length} selecionado(s) · {formatDuration(totalMinutes)}
              </span>
            )}
          </div>

          {/* Abas de categoria */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {nonEmptyCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition border ${
                  activeCategory.id === cat.id
                    ? "bg-espresso text-ivory border-espresso"
                    : "bg-ivory text-espresso-soft border-line hover:border-rose/50"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Lista compacta de serviços (sem preço) */}
          <div className="grid sm:grid-cols-2 gap-3">
            {activeCategory.services.map((service) => {
              const isSelected = selectedIds.includes(service.id);
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => toggleService(service.id)}
                  className={`text-left rounded-2xl border p-4 transition-all flex flex-col gap-2 active:scale-[0.99] ${
                    isSelected
                      ? "border-rose bg-rose-soft/65 ring-1 ring-rose/25 shadow-xs"
                      : "border-line bg-white hover:border-rose/40 hover:bg-cream/35"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-espresso text-sm leading-snug">
                        {service.name}
                      </p>
                      {service.description && (
                        <p className="text-[11px] text-muted leading-relaxed line-clamp-2">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border transition mt-0.5 ${
                        isSelected
                          ? "bg-rose border-rose text-white"
                          : "border-sand bg-ivory text-transparent"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  </div>

                  <div className="pt-1 mt-auto flex items-center gap-1.5 text-[11px] text-muted">
                    <Clock className="w-3.5 h-3.5 text-gold-dark" />
                    <span>{formatDuration(service.durationMinutes)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Chips dos serviços já selecionados */}
          {selectedServices.length > 0 && (
            <div className="mt-auto pt-3 border-t border-line/70 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-muted mr-1">Selecionados:</span>
              {selectedServices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleService(s.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-cream border border-line px-2.5 py-1 text-[11px] font-medium text-espresso hover:border-rose/50 hover:text-rose-dark transition"
                >
                  {s.name}
                  <span className="text-muted">×</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* COLUNA 2: AGENDA VISUAL & HORÁRIOS */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col gap-5 bg-ivory/45">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-espresso text-ivory text-xs font-bold flex items-center justify-center">
                2
              </span>
              <div>
                <h3 className="font-display text-2xl sm:text-[1.7rem] text-espresso leading-none">
                  Data e horário
                </h3>
                <p className="text-[11px] text-muted mt-0.5">
                  Toque em um dia aberto para ver os horários livres
                </p>
              </div>
            </div>
            <CalendarDays className="w-5 h-5 text-gold shrink-0" />
          </div>

          {/* Calendário do mês */}
          <div className="rounded-2xl bg-white border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={!canGoPrevMonth}
                onClick={() =>
                  setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))
                }
                aria-label="Mês anterior"
                className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-espresso hover:bg-cream disabled:opacity-30 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <p className="font-display text-xl font-medium text-espresso">
                {MONTHS_PT[viewMonth.getMonth()]} {viewMonth.getFullYear()}
              </p>
              <button
                type="button"
                onClick={() =>
                  setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))
                }
                aria-label="Próximo mês"
                className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-espresso hover:bg-cream transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS_SHORT.map((wd) => (
                <span
                  key={wd}
                  className="text-[10px] font-semibold uppercase tracking-wider text-muted py-1"
                >
                  {wd}
                </span>
              ))}

              {calendarDays.map((cell) => {
                const disabled = !cell.inMonth || cell.isPast || !cell.isOpenDay;
                const isSelected = cell.iso === date && cell.inMonth;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => setDate(cell.iso)}
                    className={`relative h-9 rounded-xl text-xs font-semibold transition flex flex-col items-center justify-center ${
                      !cell.inMonth
                        ? "opacity-0 pointer-events-none"
                        : isSelected
                        ? "bg-espresso text-ivory shadow-sm"
                        : disabled
                        ? "text-muted/40 cursor-not-allowed line-through decoration-line"
                        : "text-espresso hover:bg-rose-soft/70 hover:text-rose-dark"
                    }`}
                  >
                    <span>{cell.day}</span>
                    {!disabled && !isSelected && (
                      <span className="w-1 h-1 rounded-full bg-gold mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horários livres do dia selecionado */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-espresso">
                Horários em {formatDateBR(date)}
              </span>
              {!slotsLoading && !slotsMessage && (
                <span className="text-muted">
                  {availableSlots.length} horário(s) livre(s)
                </span>
              )}
            </div>

            {slotsLoading ? (
              <div className="rounded-2xl bg-white border border-line py-7 flex items-center justify-center gap-2 text-xs text-muted">
                <Loader2 className="w-4 h-4 animate-spin text-rose" />
                Consultando agenda...
              </div>
            ) : slotsMessage ? (
              <div className="rounded-2xl bg-white border border-line p-5 text-center text-xs text-espresso-soft">
                {slotsMessage}
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-44 overflow-y-auto pr-0.5">
                {slots.map((slot) => (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setSelectedTime(slot.startTime)}
                    className={`rounded-xl py-2 text-xs font-semibold border transition active:scale-95 ${
                      !slot.available
                        ? "bg-cream/50 text-muted/40 border-line/60 line-through cursor-not-allowed"
                        : selectedTime === slot.startTime
                        ? "bg-rose text-white border-rose shadow-sm"
                        : "bg-white text-espresso border-line hover:border-rose hover:text-rose-dark"
                    }`}
                  >
                    {slot.startTime}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RODAPÉ INTEGRADO: 3. SEUS DADOS + CONFIRMAR */}
      <div className="bg-cream/75 border-t border-line p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-espresso text-ivory text-xs font-bold flex items-center justify-center">
              3
            </span>
            <div>
              <h3 className="font-display text-2xl text-espresso leading-none">Seus dados</h3>
              <p className="text-[11px] text-muted mt-0.5">
                Os valores serão informados junto com a confirmação no seu WhatsApp
              </p>
            </div>
          </div>

          {(selectedServices.length > 0 || selectedTime) && (
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white border border-line px-4 py-1.5 text-xs text-espresso">
              <User className="w-3.5 h-3.5 text-gold-dark" />
              <span>
                {selectedServices.length > 0
                  ? `${selectedServices.length} serviço(s)`
                  : "Escolha serviços"}
              </span>
              <span className="text-line">•</span>
              <span className="font-semibold text-rose-dark">
                {selectedTime
                  ? `${formatDateBR(date)} às ${selectedTime}`
                  : "Escolha um horário"}
              </span>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-12 gap-3.5 items-end">
          <div className="md:col-span-4">
            <label className="block text-[11px] font-semibold text-espresso-soft mb-1">
              Nome completo *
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

          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-espresso-soft mb-1">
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

          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-espresso-soft mb-1">
              Observações (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pele sensível, 1ª vez..."
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-sheen w-full inline-flex items-center justify-center gap-2 rounded-full bg-espresso text-ivory px-5 py-3 text-sm font-semibold hover:bg-rose-dark active:scale-[0.98] transition disabled:opacity-60 shadow-sm"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirmar
            </button>
          </div>
        </div>

        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      </div>
    </form>
  );
}
