"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MessageCircle,
  X,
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

const WEEKDAYS_SHORT = ["D", "S", "T", "Q", "Q", "S", "S"];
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
          setSlotsMessage("Agenda aguardando conexão com o banco de dados.");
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
      iso: string;
      day: number;
      inMonth: boolean;
      isPast: boolean;
      isOpenDay: boolean;
    }> = [];

    for (let i = 0; i < startWeekday; i++) {
      const d = new Date(year, month, 1 - (startWeekday - i));
      cells.push({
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
      setError("Selecione ao menos 1 serviço.");
      return;
    }
    if (!selectedTime) {
      setError("Escolha um horário disponível.");
      return;
    }
    if (!clientName.trim() || !clientPhone.trim()) {
      setError("Informe seu nome e WhatsApp.");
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
      <div className="border border-line bg-white p-10 text-center max-w-xl mx-auto">
        <p className="text-sm font-medium text-espresso">Nenhum serviço disponível no momento.</p>
        <p className="text-xs text-muted mt-1">
          Publique os serviços no painel administrativo para ativar a agenda.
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
      <div className="bg-espresso text-white p-8 sm:p-12 max-w-2xl mx-auto space-y-8">
        <div className="space-y-3">
          <CheckCircle2 className="w-8 h-8 text-gold" />
          <h3 className="font-display text-4xl font-normal leading-tight">
            Agendamento registrado
          </h3>
          <p className="text-sm text-white/75 leading-relaxed">
            Seu horário está reservado para{" "}
            <span className="text-white font-medium tabular-nums">
              {formatDateBR(created.date)} às {created.startTime}
            </span>
            . Os valores e a confirmação final chegam no seu WhatsApp.
          </p>
        </div>

        <div className="border-t border-b border-white/15 divide-y divide-white/10 text-sm">
          <div className="py-3.5 flex justify-between gap-4">
            <span className="text-white/60">Serviços</span>
            <span className="text-right font-medium">
              {selectedServices.map((s) => s.name).join(", ")}
            </span>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <span className="text-white/60">Duração estimada</span>
            <span className="font-medium tabular-nums">{formatDuration(created.totalMinutes)}</span>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <span className="text-white/60">Valores</span>
            <span className="text-gold text-right">Enviados na confirmação via WhatsApp</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={created.manageUrl}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-white text-espresso px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose hover:text-white transition-colors"
          >
            Ver meu agendamento
          </a>
          <a
            href={questionWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:border-white transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Tirar dúvida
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
          className="text-xs text-white/60 underline underline-offset-4 hover:text-white transition-colors"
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
      className="grid lg:grid-cols-12 gap-10 lg:gap-0 lg:border-t lg:border-b border-line"
    >
      {/* COLUNA 1: SERVIÇOS */}
      <div className="lg:col-span-4 lg:pr-10 lg:py-10 flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            01 · Serviços
          </p>
          {selectedIds.length > 0 && (
            <span className="text-[11px] font-medium text-rose tabular-nums">
              {selectedIds.length} selecionado(s)
            </span>
          )}
        </div>

        {/* Abas com underline arquitetural */}
        <div className="flex gap-5 overflow-x-auto border-b border-line pb-0">
          {nonEmptyCategories.map((cat) => {
            const active = activeCategory.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                className={`shrink-0 pb-3 text-xs font-medium tracking-wide border-b transition-colors whitespace-nowrap -mb-px ${
                  active
                    ? "border-espresso text-espresso"
                    : "border-transparent text-muted hover:text-espresso"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Linhas limpas de serviço (zero preços) */}
        <div className="divide-y divide-line">
          {activeCategory.services.map((service) => {
            const isSelected = selectedIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => toggleService(service.id)}
                className="w-full py-4 text-left flex items-start justify-between gap-4 group transition-colors"
              >
                <div className="space-y-1">
                  <p
                    className={`text-sm font-medium transition-colors ${
                      isSelected ? "text-rose" : "text-espresso group-hover:text-rose"
                    }`}
                  >
                    {service.name}
                  </p>
                  {service.description && (
                    <p className="text-xs text-muted leading-relaxed line-clamp-2">
                      {service.description}
                    </p>
                  )}
                  <p className="text-[11px] text-espresso-soft inline-flex items-center gap-1 pt-0.5 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {formatDuration(service.durationMinutes)}
                  </p>
                </div>

                <span
                  className={`mt-0.5 w-5 h-5 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-espresso border-espresso text-white"
                      : "border-sand group-hover:border-espresso text-transparent"
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* COLUNA 2: CALENDÁRIO & HORÁRIOS */}
      <div className="lg:col-span-4 lg:px-10 lg:py-10 lg:border-l border-line flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            02 · Data &amp; Horário
          </p>
          <span className="text-[11px] text-muted tabular-nums">
            {formatDateBR(date)}
          </span>
        </div>

        {/* Calendário mensal amplo */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold tracking-[-0.01em] text-espresso">
              {MONTHS_PT[viewMonth.getMonth()]} {viewMonth.getFullYear()}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!canGoPrevMonth}
                onClick={() =>
                  setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))
                }
                aria-label="Mês anterior"
                className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-espresso hover:border-espresso disabled:opacity-25 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))
                }
                aria-label="Próximo mês"
                className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-espresso hover:border-espresso transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAYS_SHORT.map((wd, idx) => (
              <span
                key={`${wd}-${idx}`}
                className="text-[10px] font-medium uppercase tracking-wider text-muted pb-2"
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
                  className={`relative h-10 w-full text-xs font-medium tabular-nums transition-colors flex flex-col items-center justify-center ${
                    !cell.inMonth
                      ? "opacity-0 pointer-events-none"
                      : isSelected
                      ? "bg-espresso text-white rounded-full"
                      : disabled
                      ? "text-muted/35 cursor-not-allowed"
                      : "text-espresso hover:bg-champagne rounded-full"
                  }`}
                >
                  <span>{cell.day}</span>
                  {!disabled && !isSelected && (
                    <span className="w-1 h-1 rounded-full bg-rose mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grade limpa de horários */}
        <div className="border-t border-line pt-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-espresso">Horários disponíveis</span>
            {!slotsLoading && !slotsMessage && (
              <span className="text-muted tabular-nums">
                {availableSlots.length} livre(s)
              </span>
            )}
          </div>

          {slotsLoading ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted">
              <Loader2 className="w-4 h-4 animate-spin text-espresso" />
              Consultando agenda...
            </div>
          ) : slotsMessage ? (
            <p className="py-6 text-xs text-muted leading-relaxed">{slotsMessage}</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-0.5">
              {slots.map((slot) => (
                <button
                  key={slot.startTime}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => setSelectedTime(slot.startTime)}
                  className={`h-10 rounded-sm text-xs font-medium tabular-nums border transition-colors ${
                    !slot.available
                      ? "text-muted/35 border-line/60 line-through cursor-not-allowed bg-transparent"
                      : selectedTime === slot.startTime
                      ? "bg-espresso text-white border-espresso"
                      : "bg-white text-espresso border-line hover:border-espresso"
                  }`}
                >
                  {slot.startTime}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* COLUNA 3: RESUMO & DADOS (STICKY) */}
      <div className="lg:col-span-4 lg:sticky lg:top-20 self-start bg-espresso text-white p-7 sm:p-9 lg:p-10 space-y-7">
        <div className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/55">
            03 · Confirmação
          </p>
          <h3 className="font-display text-3xl font-normal text-white">
            Resumo da reserva
          </h3>
        </div>

        {/* Lista de serviços escolhidos */}
        <div className="border-t border-b border-white/15 py-4 space-y-3 text-sm">
          {selectedServices.length === 0 ? (
            <p className="text-xs text-white/55">
              Selecione um ou mais serviços na coluna 01.
            </p>
          ) : (
            <ul className="space-y-2">
              {selectedServices.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-white/90">{s.name}</span>
                  <div className="flex items-center gap-2 shrink-0 text-white/55 tabular-nums">
                    <span>{formatDuration(s.durationMinutes)}</span>
                    <button
                      type="button"
                      onClick={() => toggleService(s.id)}
                      aria-label={`Remover ${s.name}`}
                      className="hover:text-white transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-white/60">Data &amp; horário</span>
            <span className="font-medium tabular-nums text-white">
              {selectedTime ? `${formatDateBR(date)} · ${selectedTime}` : "Não selecionado"}
            </span>
          </div>

          {totalMinutes > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/60">Duração total</span>
              <span className="font-medium tabular-nums text-white">
                {formatDuration(totalMinutes)}
              </span>
            </div>
          )}

          <p className="text-[11px] text-gold/90 pt-1">
            Valores enviados junto com a confirmação no WhatsApp.
          </p>
        </div>

        {/* Inputs minimalistas com border-b */}
        <div className="space-y-5">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1">
              Nome completo *
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Seu nome"
              className="w-full bg-transparent border-b border-white/25 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1">
              WhatsApp *
            </label>
            <input
              type="tel"
              required
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="(71) 99999-9999"
              className="w-full bg-transparent border-b border-white/25 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1">
              Observações (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pele sensível, primeira vez..."
              className="w-full bg-transparent border-b border-white/25 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white transition-colors"
            />
          </div>
        </div>

        {error && <p className="text-xs text-rose-soft font-medium">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-espresso px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose hover:text-white transition-colors disabled:opacity-60"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Confirmar agendamento
        </button>
      </div>
    </form>
  );
}
