"use client";

import { studioDay } from "@/lib/calendar";
import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  formatCurrency,
  formatDateBR,
  PAYMENT_METHOD_LABELS_PT,
} from "@/lib/format";

interface Entry {
  id: string;
  type: "INCOME" | "EXPENSE";
  description: string;
  amountCents: number;
  paymentMethod: string;
  date: string;
}

interface Summary {
  appointmentIncome: number;
  manualIncome: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export function FinanceTab({ onToast }: { onToast: (msg: string) => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [summary, setSummary] = useState<Summary>({
    appointmentIncome: 0,
    manualIncome: 0,
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
  });
  const [loading, setLoading] = useState(true);

  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("PIX_MANUAL");
  const [editId, edit] = useState("");
  const [date, setDate] = useState(() => studioDay());

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/finance");
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
        if (data.summary) setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const amountCents = Math.round(Number(amount.replace(",", ".")) * 100);
    if (
      !description.trim() ||
      !Number.isFinite(amountCents) ||
      amountCents <= 0
    ) {
      onToast("Informe descrição e valor válidos.");
      return;
    }

    const res = await fetch("/api/admin/finance", {
      method: editId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editId,
        type,
        description: description.trim(),
        amountCents,
        paymentMethod,
        date,
      }),
    });

    if (res.ok) {
      edit("");
      setDescription("");
      setAmount("");
      onToast("Lançamento registrado!");
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este lançamento?")) return;
    const res = await fetch(`/api/admin/finance?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onToast("Lançamento removido.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-4 gap-3.5">
        <div className="soft-card rounded-2xl p-4">
          <p className="text-xs text-muted">Atendimentos pagos</p>
          <p className="font-display text-2xl text-espresso mt-1">
            {formatCurrency(summary.appointmentIncome)}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-4">
          <p className="text-xs text-muted">Entradas totais</p>
          <p className="font-display text-2xl text-emerald-700 mt-1">
            {formatCurrency(summary.totalIncome)}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-4">
          <p className="text-xs text-muted">Saídas / despesas</p>
          <p className="font-display text-2xl text-rose-dark mt-1">
            {formatCurrency(summary.totalExpenses)}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-4">
          <p className="text-xs text-muted">Saldo</p>
          <p className="font-display text-2xl text-gold-dark mt-1">
            {formatCurrency(summary.balance)}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAdd}
          className="soft-card rounded-2xl p-5 space-y-3 h-fit"
        >
          <h2 className="font-display text-2xl text-espresso">
            {editId ? "Editar lançamento" : "Novo lançamento"}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={() => {
                edit("");
                setDescription("");
                setAmount("");
              }}
            >
              Cancelar edição
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType("INCOME")}
              className={`rounded-xl py-2 text-xs font-semibold border ${
                type === "INCOME"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-espresso-soft border-line"
              }`}
            >
              Entrada
            </button>
            <button
              type="button"
              onClick={() => setType("EXPENSE")}
              className={`rounded-xl py-2 text-xs font-semibold border ${
                type === "EXPENSE"
                  ? "bg-rose text-white border-rose"
                  : "bg-white text-espresso-soft border-line"
              }`}
            >
              Despesa
            </button>
          </div>
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex.: Compra de cera Depil Bella"
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Valor R$ (ex.: 120,00)"
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
          />
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
          >
            {Object.entries(PAYMENT_METHOD_LABELS_PT).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-espresso text-white py-2.5 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            {editId ? "Salvar alterações" : "Registrar"}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          <h2 className="font-display text-2xl text-espresso">
            Lançamentos manuais
          </h2>
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-muted">
              <Loader2 className="w-4 h-4 animate-spin text-rose" />
              Carregando...
            </div>
          ) : entries.length === 0 ? (
            <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
              Nenhum lançamento manual registrado ainda.
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="soft-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-espresso">
                    {entry.description}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDateBR(entry.date)} ·{" "}
                    {PAYMENT_METHOD_LABELS_PT[entry.paymentMethod] ||
                      entry.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-bold ${
                      entry.type === "INCOME"
                        ? "text-emerald-700"
                        : "text-rose-dark"
                    }`}
                  >
                    {entry.type === "INCOME" ? "+" : "-"}
                    {formatCurrency(entry.amountCents)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      edit(entry.id);
                      setDescription(entry.description);
                      setAmount((entry.amountCents / 100).toFixed(2));
                      setType(entry.type);
                      setDate(entry.date);
                      setPaymentMethod(entry.paymentMethod);
                      document
                        .querySelector(".studio-admin main form")
                        ?.scrollIntoView({ block: "center" });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    aria-label="Excluir lançamento"
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="text-muted hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
