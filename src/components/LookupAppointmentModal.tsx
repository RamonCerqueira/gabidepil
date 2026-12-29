"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Loader2, Search, X } from "lucide-react";
import { formatDateBR } from "@/lib/format";

interface FoundAppointment {
  publicToken: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  services: string[];
  manageUrl: string;
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "Pendente", cls: "bg-champagne text-espresso" },
  CONFIRMED: { label: "Confirmado", cls: "bg-rose-soft text-rose-dark" },
  COMPLETED: { label: "Concluído", cls: "bg-espresso text-white" },
  CANCELLED: { label: "Cancelado", cls: "bg-cream text-muted" },
  NO_SHOW: { label: "Não compareceu", cls: "bg-cream text-muted" },
};

export function LookupAppointmentModal({
  buttonLabel = "Acompanhar agendamento",
  buttonClassName,
}: {
  buttonLabel?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<FoundAppointment[]>([]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResults([]);
    if (!name.trim() || !phone.trim()) {
      setError("Preencha o nome e o telefone usados no agendamento.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/appointments/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Nenhum agendamento encontrado.");
      }
      setResults(data.appointments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao consultar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className={
          buttonClassName ||
          "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white text-espresso px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] hover:border-espresso transition-colors"
        }
      >
        <Search className="w-3.5 h-3.5" />
        {buttonLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Acompanhar agendamento"
        >
          <div
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-espresso-deep/55 backdrop-blur-[3px]"
          />

          <div className="relative z-10 w-full max-w-md bg-white border border-line shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
                  Consulta de reserva
                </p>
                <h3 className="font-display text-3xl text-espresso leading-tight">
                  Acompanhar agendamento
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar consulta"
                className="w-8 h-8 shrink-0 rounded-full border border-line flex items-center justify-center text-espresso hover:border-espresso transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted mb-1">
                  Nome cadastrado
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Ana Paula"
                  className="w-full bg-transparent border-b border-line py-2 text-sm text-espresso placeholder:text-muted/50 focus:outline-none focus:border-espresso transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted mb-1">
                  Telefone / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(71) 99999-9999"
                  className="w-full bg-transparent border-b border-line py-2 text-sm text-espresso placeholder:text-muted/50 focus:outline-none focus:border-espresso transition-colors"
                />
              </div>

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-espresso text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose transition-colors disabled:opacity-60"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Buscar agendamento
              </button>
            </form>

            {results.length > 0 && (
              <div className="border-t border-line pt-4 space-y-2.5 max-h-60 overflow-y-auto">
                {results.map((item) => {
                  const st = STATUS_LABEL[item.status] ?? {
                    label: item.status,
                    cls: "bg-cream text-espresso",
                  };
                  return (
                    <a
                      key={item.publicToken}
                      href={item.manageUrl}
                      className="block border border-line p-3.5 hover:border-espresso transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold tabular-nums text-espresso">
                          {formatDateBR(item.date)} · {item.startTime}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${st.cls}`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
                        <span className="truncate">
                          {item.services.join(", ") || "Serviços reservados"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-espresso group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
