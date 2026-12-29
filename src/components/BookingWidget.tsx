"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Droplets,
  Layers,
  Leaf,
  MapPin,
  MessageCircle,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Sunrise,
  X,
} from "lucide-react";
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDateBR,
  formatDuration,
  normalizePhone,
} from "@/lib/format";
import "./booking.css";

export interface BookingServiceItem {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  promoPriceCents: number | null;
  durationMinutes: number;
  imageUrl?: string | null;
  featured: boolean;
}
export interface BookingCategory {
  id: string;
  name: string;
  services: BookingServiceItem[];
  description?: string | null;
}
type Day = { date: string; times: string[] };
type Receipt = {
  date: string;
  startTime: string;
  endTime: string;
  totalPriceCents: number;
  manageUrl: string;
  whatsappUrl: string;
};
const steps = ["Serviços", "Horário", "Dados", "Revisão"];
const titles = [
  "O que vamos cuidar hoje?",
  "Quando fica melhor?",
  "Como podemos te chamar?",
  "Tudo certo para enviar?",
];
const actions = [
  "Escolher horário",
  "Continuar",
  "Revisar reserva",
  "Solicitar reserva",
];
const periods = [
  { title: "Manhã", icon: Sunrise, from: "00", to: "12" },
  { title: "Tarde", icon: Sun, from: "12", to: "18" },
  { title: "Noite", icon: Moon, from: "18", to: "24" },
];
function label(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(date + "T12:00:00")
    .toLocaleDateString("pt-BR", options)
    .replace(".", "");
}
function calendarLink(receipt: Receipt, address: string, studioName: string) {
  const stamp = (time: string) =>
    receipt.date.replaceAll("-", "") + "T" + time.replace(":", "") + "00";
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: studioName + " · Pré-agendamento",
      location: address,
      ctz: "America/Bahia",
      dates: stamp(receipt.startTime) + "/" + stamp(receipt.endTime),
    })
  );
}

function categoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("clare") || n.includes("tratamento")) return Droplets;
  if (n.includes("combo")) return Layers;
  if (n.includes("blend") || n.includes("natural")) return Leaf;
  return Sparkles;
}

export function BookingWidget({
  categories,
  whatsappPhone,
  address,
  studioName = "Gabi Depil",
  online = true,
  onDone,
  onClose,
}: {
  categories: BookingCategory[];
  whatsappPhone: string;
  address: string;
  studioName?: string;
  online?: boolean;
  onDone?: () => void;
  onClose?: () => void;
}) {
  const groups = categories.filter((c) => c.services.length);
  const [cat, setCat] = useState(groups[0]?.id);
  const [query, setQuery] = useState("");
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const search = normalize(query);
  const options = search
    ? groups.flatMap((group) =>
        group.services.filter((service) =>
          normalize(group.name + " " + service.name).includes(search),
        ),
      )
    : (groups.find((c) => c.id === cat)?.services ?? groups[0]?.services ?? []);
  const [ids, setIds] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [days, setDays] = useState<Day[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [offset, setOffset] = useState(0);
  const [monthly, setMonthly] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const selected = groups
    .flatMap((c) => c.services)
    .filter((s) => ids.includes(s.id));
  const duration = selected.reduce((sum, s) => sum + s.durationMinutes, 0);
  const total = selected.reduce(
    (sum, s) => sum + (s.promoPriceCents ?? s.priceCents),
    0,
  );
  const help = buildWhatsAppLink(
    whatsappPhone,
    "Olá! Gostaria de agendar " +
      (selected.map((s) => s.name).join(", ") || "um atendimento") +
      ".",
  );
  const first = days.find((d) => d.times.length);
  const current = days.find((d) => d.date === date);
  const months = Array.from(new Set(days.map((d) => d.date.slice(0, 7))));
  const anchor = days[offset]?.date;
  const month = anchor?.slice(0, 7);
  const visible = monthly
    ? days.filter((d) => d.date.startsWith(month))
    : days.slice(offset, offset + 7);
  function focus() {
    requestAnimationFrame(() => {
      root.current?.focus({ preventScroll: true });
      root.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  function go(next: number, message = "") {
    setError(message);
    setStep(next);
    focus();
  }
  useEffect(() => {
    if (step !== 1 || !online || !duration) return;
    const controller = new AbortController();
    setLoading(true);
    setDays([]);
    fetch("/api/availability?days=91&duration=" + duration, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        return (await res.json()).days as Day[];
      })
      .then((list) => {
        if (controller.signal.aborted) return;
        const preferred =
          list.find((d) => d.date === date && d.times.length) ??
          list.find((d) => d.times.length);
        setDays(list);
        setDate(preferred?.date ?? "");
        setMonthly(false);
        setOffset(preferred ? Math.floor(list.indexOf(preferred) / 7) * 7 : 0);
        setTime((t) =>
          preferred?.date === date && preferred.times.includes(t) ? t : "",
        );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            "Não conseguimos consultar a agenda. Tente novamente ou fale pelo WhatsApp.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // Date selection happens locally within the loaded range.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, duration, attempt, online]);
  function toggle(id: string) {
    setIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setTime("");
    setDate("");
    setError("");
  }
  function navigate(delta: number) {
    setTime("");
    setOffset(
      monthly
        ? days.findIndex((d) =>
            d.date.startsWith(months[months.indexOf(month) + delta]),
          )
        : offset + 7 * delta,
    );
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving || !online || !selected.length || selected.length !== ids.length)
      return;
    if (
      step === 2 &&
      (name.trim().length < 2 ||
        !/^55[1-9]\d{9,10}$/.test(normalizePhone(phone)))
    ) {
      setError("Informe o nome e o WhatsApp com DDD.");
      return;
    }
    if (
      step === 1 &&
      (loading || !current?.times.includes(time) || !visible.includes(current))
    )
      return;
    if (step < 3) {
      go(step + 1);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceIds: ids,
          date,
          startTime: time,
          clientName: name.trim(),
          clientPhone: phone,
          notes,
          expectedPrice: total,
          expectedDuration: duration,
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setTime("");
        go(1, data.error);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Não foi possível salvar.");
        return;
      }
      setReceipt(data);
      focus();
    } catch {
      setError(
        "A conexão caiu. Confira pelo WhatsApp se a solicitação chegou antes de repetir.",
      );
    } finally {
      setSaving(false);
    }
  }
  const summary = (
    <div className="gd-summary">
      {selected.map((s) => (
        <div key={s.id}>
          <span>{s.name}</span>
          <strong>
            {(s.promoPriceCents ?? s.priceCents) > 0
              ? formatCurrency(s.promoPriceCents ?? s.priceCents)
              : "A confirmar"}
          </strong>
        </div>
      ))}
      <div>
        <span>
          {formatDuration(duration)} ·{" "}
          {(receipt?.totalPriceCents ?? total) > 0 ? "Total estimado" : "Valor"}
        </span>
        <strong>
          {(receipt?.totalPriceCents ?? total) > 0
            ? formatCurrency(receipt?.totalPriceCents ?? total)
            : "Enviado no WhatsApp"}
        </strong>
      </div>
      {time && (
        <p>
          <CalendarDays size={18} />
          {formatDateBR(date)} · {time}
          {receipt && " – " + receipt.endTime}
        </p>
      )}
      <p>
        <MapPin size={18} />
        {address}
      </p>
    </div>
  );
  return (
    <div
      className="gd"
      ref={root}
      tabIndex={-1}
      aria-label="Agendamento online"
      role="region"
    >
      {receipt ? (
        <div className="gd-finish">
          <CheckCircle2 size={44} strokeWidth={1.3} />
          <h2>Solicitação recebida</h2>
          <p>Seu horário ainda depende da confirmação do estúdio.</p>
          {summary}
          <a className="gd-primary" href={receipt.manageUrl}>
            Acompanhar agendamento <ArrowRight size={18} />
          </a>
          <a
            href={calendarLink(receipt, address, studioName)}
            target="_blank"
            rel="noreferrer"
          >
            Adicionar ao Google Agenda
          </a>
          {!onDone && (
            <a href={receipt.whatsappUrl} target="_blank" rel="noreferrer">
              Falar pelo WhatsApp
            </a>
          )}
          <button
            onClick={() => {
              if (onDone) return onDone();
              setReceipt(null);
              setQuery("");
              setIds([]);
              setDate("");
              setTime("");
              setPhone("");
              setNotes("");
              setName("");
              go(0);
            }}
          >
            {onDone ? "Voltar ao painel" : "Novo agendamento"}
          </button>
        </div>
      ) : !groups.length ? (
        <div className="gd-finish">
          <h2>Agenda sob consulta</h2>
          <a className="gd-primary" href={help}>
            Consultar pelo WhatsApp
          </a>
        </div>
      ) : (
        <form onSubmit={submit}>
          <header>
            <div className="gd-brand">
              <div>
                <span>{studioName}</span>
                <small className="ml-2.5">AGENDA ONLINE</small>
              </div>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar agenda"
                  className="gd-close"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <ol>
              {steps.map((s, i) => (
                <li
                  key={s}
                  aria-current={step === i ? "step" : undefined}
                  data-active={i <= step}
                >
                  <button
                    type="button"
                    disabled={i >= step || saving}
                    onClick={() => go(i)}
                  >
                    <span>{i < step ? <Check size={15} /> : i + 1}</span>
                    {s}
                  </button>
                </li>
              ))}
            </ol>
          </header>
          <div key={step} className="gd-main">
            <h2>{titles[step]}</h2>
            {step === 0 && (
              <>
                <p>Escolha um ou mais serviços para a mesma visita.</p>
                {groups.reduce((sum, g) => sum + g.services.length, 0) > 5 && (
                  <input
                    className="studio-field"
                    type="search"
                    aria-label="Pesquisar serviço ou categoria"
                    placeholder="Buscar procedimento ou categoria"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                )}
                <div className="gd-cats" role="tablist" aria-label="Categorias de serviços">
                  {groups.map((c) => {
                    const Icon = categoryIcon(c.name);
                    const active = !search && cat === c.id;
                    return (
                      <button
                        type="button"
                        key={c.id}
                        role="tab"
                        aria-selected={active}
                        data-active={active}
                        onClick={() => {
                          setQuery("");
                          setCat(c.id);
                        }}
                      >
                        <span className="gd-cat-top">
                          <span className="gd-cat-icon">
                            <Icon size={15} />
                          </span>
                          <span className="gd-cat-count">{c.services.length}</span>
                        </span>
                        <strong>{c.name}</strong>
                        {c.description && <small>{c.description}</small>}
                      </button>
                    );
                  })}
                </div>
                {selected.length > 0 && (
                  <div className="flex flex-wrap gap-2 py-2">
                    {selected.map((s) => (
                      <button
                        type="button"
                        key={s.id}
                        aria-label={"Remover " + s.name}
                        className="rounded-full bg-rose-soft text-rose-dark px-3 py-2 text-sm"
                        onClick={() => toggle(s.id)}
                      >
                        {s.name} ×
                      </button>
                    ))}
                  </div>
                )}
                <div className="gd-list">
                  {!options.length && (
                    <p role="status">
                      Nenhum serviço encontrado.{" "}
                      <button
                        type="button"
                        className="underline"
                        onClick={() => setQuery("")}
                      >
                        Limpar busca
                      </button>
                    </p>
                  )}
                  {options.map((s) => {
                    const active = ids.includes(s.id);
                    return (
                      <button
                        type="button"
                        key={s.id}
                        aria-pressed={active}
                        onClick={() => toggle(s.id)}
                      >
                        <span className="gd-copy">
                          {s.imageUrl?.startsWith("/api/uploads/") && (
                            <img
                              className="h-16 w-20 object-cover rounded-xl"
                              src={s.imageUrl}
                              alt=""
                            />
                          )}
                          <strong>{s.name}</strong>
                          {s.description && <span>{s.description}</span>}
                          <span className="gd-meta">
                            <Clock3 size={15} />
                            {formatDuration(s.durationMinutes)}{" "}
                            {s.featured && <em>Destaque</em>}
                          </span>
                        </span>
                        <span className="gd-price">
                          {(s.promoPriceCents ?? s.priceCents) > 0 ? (
                            <>
                              {s.promoPriceCents != null && (
                                <del>{formatCurrency(s.priceCents)}</del>
                              )}
                              {formatCurrency(s.promoPriceCents ?? s.priceCents)}
                            </>
                          ) : (
                            <span className="text-[11px] font-normal text-muted">
                              A confirmar
                            </span>
                          )}
                        </span>
                        <span className="gd-check">
                          {active ? <Check size={18} /> : <Plus size={18} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {!online && (
                  <p>
                    Agenda online temporariamente indisponível. Consulte os
                    serviços e valores pelo WhatsApp.
                  </p>
                )}
              </>
            )}
            {step === 1 && (
              <>
                <p>
                  Horário de Salvador · {formatDuration(duration)} de
                  atendimento
                </p>
                {loading ? (
                  <p role="status">Consultando vagas…</p>
                ) : first ? (
                  <>
                    <button
                      type="button"
                      className="gd-next"
                      onClick={() => {
                        setError("");
                        setDate(first.date);
                        setTime(first.times[0]);
                        setMonthly(false);
                        setOffset(Math.floor(days.indexOf(first) / 7) * 7);
                      }}
                    >
                      Próxima vaga · {formatDateBR(first.date)} às{" "}
                      {first.times[0]} <ArrowRight size={16} />
                    </button>
                    <div className="gd-nav">
                      <button
                        type="button"
                        aria-label="Voltar período"
                        disabled={monthly ? month === months[0] : offset === 0}
                        onClick={() => navigate(-1)}
                      >
                        <ChevronLeft />
                      </button>
                      <strong>
                        {label(anchor, { month: "long", year: "numeric" })}
                      </strong>
                      <button
                        type="button"
                        aria-label="Avançar período"
                        disabled={
                          monthly
                            ? month === months.at(-1)
                            : offset + 7 >= days.length
                        }
                        onClick={() => navigate(1)}
                      >
                        <ChevronRight />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const index =
                            current && visible.includes(current)
                              ? days.indexOf(current)
                              : offset;
                          setMonthly(!monthly);
                          setOffset(
                            monthly ? Math.floor(index / 7) * 7 : index,
                          );
                        }}
                      >
                        <CalendarDays size={18} />
                        {monthly ? "Semana" : "Mês"}
                      </button>
                    </div>
                    <div className="gd-days">
                      {monthly &&
                        ["D", "S", "T", "Q", "Q", "S", "S"].map((s, i) => (
                          <span key={i}>{s}</span>
                        ))}
                      {visible.map((d, i) => (
                        <button
                          type="button"
                          key={d.date}
                          style={
                            monthly && !i
                              ? {
                                  gridColumnStart:
                                    new Date(d.date).getUTCDay() + 1,
                                }
                              : undefined
                          }
                          disabled={!d.times.length}
                          aria-label={formatDateBR(d.date)}
                          aria-pressed={d.date === date}
                          onClick={() => {
                            setDate(d.date);
                            setTime("");
                            setError("");
                          }}
                        >
                          {!monthly && (
                            <small>{label(d.date, { weekday: "short" })}</small>
                          )}
                          {d.date.slice(8)}
                          {!monthly && d.date.slice(0, 7) !== month && (
                            <small>{label(d.date, { month: "short" })}</small>
                          )}
                        </button>
                      ))}
                    </div>
                    {!visible.some((d) => d.date === date) ? (
                      <p>
                        {visible.some((d) => d.times.length)
                          ? "Selecione um dia com vagas neste período."
                          : "Sem vagas neste período. Avance ou escolha a próxima vaga."}
                      </p>
                    ) : (
                      <>
                        <strong>
                          {label(date, {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          })}
                        </strong>
                        {periods.map(({ title, icon: Icon, from, to }) => {
                          const times = current?.times.filter(
                            (t) => t >= from && t < to,
                          );
                          return times?.length ? (
                            <div key={title} className="gd-period">
                              <p>
                                <Icon size={18} />
                                {title}
                              </p>
                              <div>
                                {times.map((t) => (
                                  <button
                                    type="button"
                                    key={t}
                                    aria-pressed={time === t}
                                    onClick={() => {
                                      setTime(t);
                                      setError("");
                                    }}
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : null;
                        })}
                      </>
                    )}
                  </>
                ) : days.length ? (
                  <p>
                    Sem vagas para essa duração. Ajuste os serviços ou fale com
                    o estúdio.
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setAttempt((a) => a + 1);
                    }}
                  >
                    Tentar novamente
                  </button>
                )}
              </>
            )}
            {step === 2 && (
              <div className="gd-fields">
                <label>
                  Nome
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label>
                  WhatsApp com DDD
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder="(71) 99999-9999"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
                <label>
                  Observações (opcional)
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
              </div>
            )}
            {step === 3 && (
              <>
                <p>
                  {name} · {phone}
                </p>
                {notes && <p>{notes}</p>}
                {summary}
                <p>
                  Após o envio, aguarde a confirmação do estúdio pelo WhatsApp.
                </p>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            {(error || (step === 1 && !first && !loading)) && (
              <a
                className="gd-next"
                href={help}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} /> Falar pelo WhatsApp
              </a>
            )}
          </div>
          <footer>
            {step > 0 && (
              <button
                type="button"
                aria-label="Voltar"
                disabled={saving}
                onClick={() => go(step - 1)}
              >
                <ArrowLeft size={21} />
              </button>
            )}
            <div aria-live="polite">
              {step > 0 && time && (
                <span>
                  {formatDateBR(date)} · {time}
                </span>
              )}
              <strong>
                {ids.length
                  ? total > 0
                    ? formatCurrency(total)
                    : ids.length + (ids.length === 1 ? " serviço" : " serviços")
                  : "Sua seleção"}
              </strong>
              <span>
                {ids.length
                  ? ids.length +
                    (ids.length === 1 ? " serviço" : " serviços") +
                    " · " +
                    formatDuration(duration)
                  : "Nenhum serviço"}
              </span>
            </div>
            {!online ? (
              <a className="gd-primary" href={help}>
                WhatsApp <MessageCircle size={18} />
              </a>
            ) : (
              <button
                className="gd-primary"
                type="submit"
                disabled={
                  !selected.length ||
                  selected.length !== ids.length ||
                  saving ||
                  (step === 1 &&
                    (loading ||
                      !current?.times.includes(time) ||
                      !visible.some((d) => d.date === date)))
                }
              >
                {saving ? "Enviando…" : actions[step]} <ArrowRight size={18} />
              </button>
            )}
          </footer>
        </form>
      )}
    </div>
  );
}
