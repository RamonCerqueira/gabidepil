"use client";

import { useEffect, useState } from "react";
import { formatDateBR } from "@/lib/format";
import { studioDay } from "@/lib/calendar";

type Visit = { id: string; date: string; startTime: string };
type Day = { date: string; times: string[] };

export function Reschedule({
  visit,
  onSave,
}: {
  visit: Visit;
  onSave: (value: { date: string; startTime: string }) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<Day[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, refresh] = useState(0);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setDays([]);
    setTime("");
    setError("");
    fetch("/api/admin/appointments/" + visit.id + "/slots", {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return (await r.json()).days as Day[];
      })
      .then((list) => {
        if (controller.signal.aborted) return;
        const options = list.map((d) => ({
          ...d,
          times: d.times.filter(
            (t) => d.date !== visit.date || t !== visit.startTime,
          ),
        }));
        setDays(options);
        setDate(
          (previous) =>
            options.find((d) => d.date === previous && d.times.length)?.date ??
            options.find((d) => d.date === visit.date && d.times.length)
              ?.date ??
            options.find((d) => d.times.length)?.date ??
            options[0]?.date ??
            "",
        );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Não foi possível consultar os horários.");
      });
    return () => controller.abort();
  }, [open, visit.id, visit.date, visit.startTime, version]);

  const available = days.filter((d) => d.times.length);
  const times = days.find((d) => d.date === date)?.times ?? [];
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer text-sm text-rose-dark font-bold">
        Remarcar atendimento
      </summary>
      {open && (
        <div className="mt-3 rounded-2xl bg-ivory p-4 space-y-3 text-sm">
          <p>
            Horário atual · {formatDateBR(visit.date)} às {visit.startTime}
          </p>
          {error ? (
            <p role="alert">
              {error}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => refresh((x) => x + 1)}
              >
                Tentar novamente
              </button>
            </p>
          ) : !days.length ? (
            <p role="status">Buscando vagas…</p>
          ) : !available.length ? (
            <p>Nenhum outro horário livre neste período.</p>
          ) : (
            <fieldset className="min-w-0 space-y-3" disabled={busy}>
              <label className="block">
                Nova data
                <select
                  value={date}
                  className="studio-field"
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTime("");
                  }}
                >
                  {available.map((d) => (
                    <option key={d.date} value={d.date}>
                      {d.date === studioDay() ? "Hoje · " : ""}
                      {formatDateBR(d.date)} · {d.times.length}{" "}
                      {d.times.length === 1 ? "vaga" : "vagas"}
                    </option>
                  ))}
                </select>
              </label>
              <div
                className="grid grid-cols-3 sm:grid-cols-5 gap-2"
                aria-label="Horários livres"
              >
                {times.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={time === t}
                    className={
                      "rounded-xl border px-1 py-2 " +
                      (time === t
                        ? "bg-rose text-white border-rose"
                        : "bg-white border-line")
                    }
                    onClick={() => setTime(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!time || busy}
                className="studio-action"
                onClick={async () => {
                  setBusy(true);
                  try {
                    if (!(await onSave({ date, startTime: time })))
                      refresh((n) => n + 1);
                  } catch {
                    setError(
                      "Falha na conexão. Confira a agenda antes de tentar novamente.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy
                  ? "Salvando…"
                  : time
                    ? "Remarcar para " + formatDateBR(date) + " às " + time
                    : "Escolha o novo horário"}
              </button>
            </fieldset>
          )}
        </div>
      )}
    </details>
  );
}
