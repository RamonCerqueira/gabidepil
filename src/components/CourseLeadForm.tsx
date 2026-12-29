"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function CourseLeadForm({
  courseId,
  courseTitle,
  courseWhatsappPhone,
}: {
  courseId?: string;
  courseTitle: string;
  courseWhatsappPhone: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !phone.trim()) {
      setError("Preencha seu nome e WhatsApp.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/courses/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          name: name.trim(),
          phone: phone.trim(),
          message: message.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Não foi possível enviar seu interesse.");
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar.");
    } finally {
      setLoading(false);
    }
  }

  const waText = `Olá Gabi! Tenho interesse no *${courseTitle}*. Meu nome é ${name || "___"} e gostaria de saber as próximas datas e investimento.`;
  const waUrl = `https://wa.me/${courseWhatsappPhone.replace(/\D/g, "")}?text=${encodeURIComponent(waText)}`;

  if (done) {
    return (
      <div className="rounded-2xl bg-rose-soft/70 border border-rose/20 p-5 text-center space-y-3">
        <CheckCircle2 className="w-8 h-8 text-rose mx-auto" />
        <p className="font-semibold text-espresso">Interesse registrado com sucesso!</p>
        <p className="text-sm text-espresso-soft">
          Se quiser agilizar seu atendimento, clique abaixo para falar direto no WhatsApp de cursos.
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-rose text-white px-5 py-2.5 text-sm font-semibold hover:bg-rose-dark transition"
        >
          <Send className="w-4 h-4" />
          Chamar no WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted mb-1">
          Seu nome
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Maria Clara"
          className="w-full bg-transparent border-b border-line py-2 text-sm text-espresso placeholder:text-muted/50 focus:outline-none focus:border-espresso transition-colors"
        />
      </div>
      <div>
        <label className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted mb-1">
          WhatsApp
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="(71) 99999-9999"
          className="w-full bg-transparent border-b border-line py-2 text-sm text-espresso placeholder:text-muted/50 focus:outline-none focus:border-espresso transition-colors"
        />
      </div>
      <div>
        <label className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted mb-1">
          Dúvida ou preferência (opcional)
        </label>
        <textarea
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Quero saber a próxima turma e valor..."
          className="w-full bg-transparent border-b border-line py-2 text-sm text-espresso placeholder:text-muted/50 focus:outline-none focus:border-espresso transition-colors resize-none"
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-espresso text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose transition-colors disabled:opacity-60"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        Quero saber sobre a próxima turma
      </button>
    </form>
  );
}
