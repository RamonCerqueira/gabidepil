"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface LogItem {
  id: string;
  phone: string;
  kind: string;
  message: string;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

export function WhatsAppLogsTab() {
  const [filter, setFilter] = useState("");
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/whatsapp-logs")
      .then((r) => r.json())
      .then((data) => setLogs(data.logs || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-rose" />
        Carregando logs...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="font-display text-2xl text-espresso">
        Histórico de envios
      </h2>
      <select
        className="studio-field"
        aria-label="Status do envio"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="">Todos os envios</option>
        <option value="SENT">Enviadas</option>
        <option value="FAILED">Falhas</option>
        <option value="SKIPPED">Ignoradas</option>
      </select>
      {logs.length === 0 ? (
        <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
          Nenhum envio automático registrado ainda.
        </div>
      ) : (
        logs
          .filter((log) => !filter || filter === log.status)
          .map((log) => (
            <div
              key={log.id}
              className="soft-card rounded-2xl p-4 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-espresso">
                  {new Date(log.createdAt).toLocaleString("pt-BR", {
                    timeZone: "America/Bahia",
                  })}{" "}
                  · {log.kind} · {log.phone}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    log.status === "SENT"
                      ? "bg-emerald-50 text-emerald-700"
                      : log.status === "FAILED"
                        ? "bg-red-50 text-red-600"
                        : "bg-champagne text-muted"
                  }`}
                >
                  {log.status}
                </span>
              </div>
              <p className="text-espresso-soft">{log.message}</p>
              {log.errorMessage && (
                <p className="text-red-600">{log.errorMessage}</p>
              )}
            </div>
          ))
      )}
    </div>
  );
}
