"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Save, Search } from "lucide-react";
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDateBR,
  formatPhoneDisplay,
} from "@/lib/format";

interface ClientRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  birthDate: string | null;
  privateNotes: string | null;
  appointmentCount: number;
  totalSpentCents: number;
  lastVisit: string | null;
}

export function ClientsTab({ onToast }: { onToast: (msg: string) => void }) {
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ClientRow | null>(null);
  const [notes, setNotes] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  async function load(q = "") {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/clients?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setClients(data.clients || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(c: ClientRow) {
    setEditing(c);
    setNotes(c.privateNotes || "");
    setBirthDate(c.birthDate || "");
    setEmail(c.email || "");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(
        editing.id ? `/api/admin/clients/${editing.id}` : "/api/admin/clients",
        {
          method: editing.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editing.name,
            phone: editing.phone,
            email: email.trim() || null,
            birthDate: birthDate || null,
            privateNotes: notes.trim() || null,
          }),
        },
      );
      if (res.ok) {
        setQuery("");
        await load();
        setEditing(null);
        onToast("Ficha da cliente atualizada!");
      } else onToast((await res.json()).error || "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-espresso">Clientes</h2>
        <button
          className="studio-action"
          onClick={() =>
            startEdit({
              id: "",
              name: "",
              phone: "",
              email: null,
              birthDate: null,
              privateNotes: null,
              appointmentCount: 0,
              totalSpentCents: 0,
              lastVisit: null,
            })
          }
        >
          Nova cliente
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(query);
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nome ou telefone..."
              className="rounded-full border border-line bg-white pl-9 pr-4 py-2 text-xs sm:text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-espresso text-white px-4 py-2 text-xs font-semibold"
          >
            Buscar
          </button>
        </form>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="soft-card rounded-2xl p-5 space-y-3 border-rose/40"
        >
          <div className="flex items-center justify-between">
            <p className="font-semibold text-espresso">
              {editing.id ? "Editar ficha" : "Nova ficha"}
            </p>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-muted hover:text-espresso"
            >
              Fechar
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <label>
              Nome
              <input
                className="studio-field"
                value={editing.name}
                required
                minLength={2}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
              />
            </label>
            <label>
              Telefone com DDD
              <input
                className="studio-field"
                type="tel"
                required
                value={editing.phone}
                onChange={(e) =>
                  setEditing({ ...editing, phone: e.target.value })
                }
              />
            </label>
            <input
              aria-label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail (opcional)"
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            />
            <input
              aria-label="Data de nascimento"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observações privadas (alergias, sensibilidade de pele, cera preferida...)"
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm resize-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose text-white px-5 py-2 text-xs font-semibold"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Salvar ficha
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted">
          <Loader2 className="w-4 h-4 animate-spin text-rose" />
          Carregando clientes...
        </div>
      ) : clients.length === 0 ? (
        <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
          Nenhuma cliente encontrada ainda. Elas são cadastradas automaticamente
          ao agendar.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {clients.map((c) => {
            const waUrl = buildWhatsAppLink(
              c.phone,
              `Oi ${c.name}! 💕 Tudo bem? Passando para saber se você já quer garantir seu próximo horário na Gabi Depil!`,
            );
            return (
              <div key={c.id} className="soft-card rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-espresso">{c.name}</p>
                    <p className="text-xs text-muted">
                      {formatPhoneDisplay(c.phone)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-gold-dark">
                    {formatCurrency(c.totalSpentCents)}
                  </span>
                </div>
                <p className="text-xs text-espresso-soft">
                  {c.appointmentCount} atendimento(s) · Última visita:{" "}
                  {c.lastVisit ? formatDateBR(c.lastVisit) : "—"}
                </p>
                {c.privateNotes && (
                  <p className="text-xs bg-champagne/60 rounded-xl px-3 py-2 text-espresso-soft">
                    {c.privateNotes}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startEdit(c)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-medium hover:bg-champagne transition"
                  >
                    Editar ficha
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 rounded-full bg-rose text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-rose-dark transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Reativar
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
