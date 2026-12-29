"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, MessageCircle, Save } from "lucide-react";
import { buildWhatsAppLink, formatPhoneDisplay } from "@/lib/format";

interface CourseItem {
  active: boolean;
  highlights: string[];
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  priceCents: number | null;
  nextDate: string | null;
  spotsLabel: string | null;
}

interface LeadItem {
  id: string;
  name: string;
  phone: string;
  message: string | null;
  contacted: boolean;
  createdAt: string;
  course: { title: string } | null;
}

export function CoursesTab({ onToast }: { onToast: (msg: string) => void }) {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [priceText, setPriceText] = useState("");

  useEffect(() => {
    fetch("/api/admin/courses")
      .then((r) => r.json())
      .then((data) => {
        setCourses(data.courses || []);
        setLeads(data.leads || []);
        const first = data.courses?.[0];
        if (first?.priceCents !== null && first?.priceCents !== undefined) {
          setPriceText((first.priceCents / 100).toFixed(2).replace(".", ","));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const course = courses[0];

  async function handleSaveCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    setSaving(true);
    try {
      const priceCents = priceText.trim()
        ? Math.round(Number(priceText.replace(",", ".")) * 100)
        : null;

      const res = await fetch("/api/admin/courses", {
        method: course.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: course.id,
          active: course.active,
          highlights: course.highlights.map((h) => h.trim()).filter(Boolean),
          title: course.title,
          subtitle: course.subtitle,
          description: course.description,
          spotsLabel: course.spotsLabel,
          nextDate: course.nextDate,
          priceCents: Number.isFinite(priceCents) ? priceCents : null,
        }),
      });
      if (res.ok) {
        const { course: saved } = await res.json();
        setCourses([saved, ...courses.slice(1)]);
        onToast("Curso salvo.");
      } else onToast("Confira os dados do curso.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleLead(lead: LeadItem) {
    const res = await fetch(`/api/admin/course-leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contacted: !lead.contacted }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id ? { ...l, contacted: !l.contacted } : l,
        ),
      );
      onToast(
        lead.contacted ? "Marcado como pendente." : "Marcado como contatada!",
      );
    }
  }

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-rose" />
        Carregando cursos e interessadas...
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <select
            aria-label="Curso"
            className="studio-field"
            value={course?.id ?? ""}
            onChange={(e) => {
              const next = courses.find((c) => c.id === e.target.value);
              if (next) {
                setCourses([
                  next,
                  ...courses.filter((c) => c.id && c.id !== next.id),
                ]);
                setPriceText(
                  next.priceCents == null
                    ? ""
                    : (next.priceCents / 100).toFixed(2),
                );
              }
            }}
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title || "Novo curso"}
                {!c.active && " · Oculto"}
              </option>
            ))}
          </select>
          <button
            className="studio-action"
            onClick={() => {
              setPriceText("");
              setCourses([
                {
                  id: "",
                  title: "",
                  subtitle: "",
                  description: "",
                  active: false,
                  highlights: [],
                  priceCents: null,
                  nextDate: null,
                  spotsLabel: null,
                },
                ...courses.filter((c) => c.id),
              ]);
            }}
          >
            Novo curso
          </button>
        </div>
        {course && (
          <form
            onSubmit={handleSaveCourse}
            className="soft-card rounded-2xl p-5 space-y-3 h-fit"
          >
            <h2 className="font-display text-2xl text-espresso">
              Dados da turma
            </h2>
            <label className="block text-sm">
              <input
                type="checkbox"
                checked={course.active}
                onChange={(e) =>
                  setCourses([
                    { ...course, active: e.target.checked },
                    ...courses.slice(1),
                  ])
                }
              />{" "}
              Exibir no site
            </label>
            <label className="block text-sm">
              Destaques, um por linha
              <textarea
                className="studio-field"
                value={course.highlights.join("\n")}
                onChange={(e) =>
                  setCourses([
                    { ...course, highlights: e.target.value.split("\n") },
                    ...courses.slice(1),
                  ])
                }
              />
            </label>
            <input
              type="text"
              value={course.title}
              onChange={(e) =>
                setCourses([
                  { ...course, title: e.target.value },
                  ...courses.slice(1),
                ])
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
              placeholder="Título do curso"
            />
            <input
              type="text"
              value={course.subtitle || ""}
              onChange={(e) =>
                setCourses([
                  { ...course, subtitle: e.target.value },
                  ...courses.slice(1),
                ])
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
              placeholder="Subtítulo"
            />
            <textarea
              rows={3}
              value={course.description}
              onChange={(e) =>
                setCourses([
                  { ...course, description: e.target.value },
                  ...courses.slice(1),
                ])
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm resize-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="Valor R$ (opcional)"
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={course.spotsLabel || ""}
                onChange={(e) =>
                  setCourses([
                    { ...course, spotsLabel: e.target.value },
                    ...courses.slice(1),
                  ])
                }
                placeholder="Ex.: 4 vagas abertas"
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose text-white px-6 py-2.5 text-sm font-semibold"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Salvar curso
            </button>
          </form>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-2xl text-espresso">
          Interessadas ({leads.length})
        </h2>
        {leads.length === 0 ? (
          <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
            Nenhuma inscrição de interesse recebida ainda.
          </div>
        ) : (
          leads.map((lead) => {
            const waUrl = buildWhatsAppLink(
              lead.phone,
              `Oi ${lead.name}! 💕 Vi seu interesse no *${lead.course?.title || "Curso Epilação VIP"}* da Gabi Depil. Posso te passar as próximas datas e investimento?`,
            );
            return (
              <div
                key={lead.id}
                className="soft-card rounded-2xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-espresso">{lead.name}</p>
                    <p className="text-xs text-muted">
                      {formatPhoneDisplay(lead.phone)}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] rounded-full px-2.5 py-0.5 font-semibold ${
                      lead.contacted
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-champagne text-espresso-soft"
                    }`}
                  >
                    {lead.contacted ? "Contatada" : "Pendente"}
                  </span>
                </div>
                {lead.message && (
                  <p className="text-xs text-espresso-soft">{lead.message}</p>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleLead(lead)}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-champagne"
                  >
                    <Check className="w-3 h-3" />
                    {lead.contacted ? "Marcar pendente" : "Já chamei"}
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 rounded-full bg-rose text-white px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
