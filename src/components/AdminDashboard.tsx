"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  GraduationCap,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  Scissors,
  Settings,
  Trash2,
  Upload,
  Users,
  Wallet,
} from "lucide-react";
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDateBR,
  formatDuration,
  PAYMENT_STATUS_LABELS_PT,
  STATUS_LABELS_PT,
} from "@/lib/format";
import { BrandLogo } from "./BrandMark";
import { ClientsTab } from "./admin/ClientsTab";
import { FinanceTab } from "./admin/FinanceTab";
import { CoursesTab } from "./admin/CoursesTab";
import { WhatsAppLogsTab } from "./admin/WhatsAppLogsTab";
import { BusinessHoursEditor, BusinessHourItem } from "./admin/BusinessHoursEditor";

type Tab = "agenda" | "servicos" | "clientes" | "financeiro" | "cursos" | "whatsapp" | "config";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ServiceItem {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  priceCents: number;
  promoPriceCents: number | null;
  durationMinutes: number;
  featured: boolean;
  active: boolean;
  category: Category;
}

interface AppointmentItem {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  totalMinutes: number;
  totalPriceCents: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  notes: string | null;
  client: { name: string; phone: string };
  services: { id: string; serviceName: string }[];
}

interface BlockedSlotItem {
  id: string;
  date: string;
  allDay: boolean;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
}

interface SettingsState {
  whatsappPhone: string;
  whatsappDisplay: string;
  courseWhatsappPhone: string;
  courseWhatsappDisplay: string;
  addressLine: string;
  pixKey: string;
  pixHolderName: string;
  noticeEnabled: boolean;
  noticeText: string;
  noticeLinkLabel: string;
  noticeLinkUrl: string;
  slotIntervalMinutes: number;
  bufferMinutes: number;
  autoWhatsappEnabled: boolean;
}

export function AdminDashboard({ userName }: { userName: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("agenda");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlotItem[]>([]);
  const [hours, setHours] = useState<BusinessHourItem[]>([]);
  const [settings, setSettings] = useState<SettingsState>({
    whatsappPhone: "5571987687031",
    whatsappDisplay: "(71) 98768-7031",
    courseWhatsappPhone: "5571987721506",
    courseWhatsappDisplay: "(71) 98772-1506",
    addressLine: "R. Santos Titara, 12 - Massaranduba",
    pixKey: "",
    pixHolderName: "Gabriela",
    noticeEnabled: true,
    noticeText: "",
    noticeLinkLabel: "Agendar agora",
    noticeLinkUrl: "#agendamento",
    slotIntervalMinutes: 30,
    bufferMinutes: 10,
    autoWhatsappEnabled: false,
  });

  // Form novo serviço
  const [newCategoryName, setNewCategoryName] = useState("");
  const [svcName, setSvcName] = useState("");
  const [svcCatId, setSvcCatId] = useState("");
  const [svcDesc, setSvcDesc] = useState("");
  const [svcPrice, setSvcPrice] = useState("");
  const [svcPromo, setSvcPromo] = useState("");
  const [svcDuration, setSvcDuration] = useState("30");
  const [svcImageUrl, setSvcImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form novo bloqueio
  const [blockDate, setBlockDate] = useState("");
  const [blockAllDay, setBlockAllDay] = useState(true);
  const [blockStart, setBlockStart] = useState("12:00");
  const [blockEnd, setBlockEnd] = useState("14:00");
  const [blockReason, setBlockReason] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }

  async function loadAll() {
    setLoading(true);
    try {
      const [apptsRes, svcsRes, setRes] = await Promise.all([
        fetch("/api/admin/appointments"),
        fetch("/api/admin/services"),
        fetch("/api/admin/settings"),
      ]);
      if (apptsRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      const apptsData = await apptsRes.json();
      const svcsData = await svcsRes.json();
      const setData = await setRes.json();

      setAppointments(apptsData.appointments || []);
      setServices(svcsData.services || []);
      setCategories(svcsData.categories || []);
      if (svcsData.categories?.[0]?.id && !svcCatId) {
        setSvcCatId(svcsData.categories[0].id);
      }
      if (setData.settings) {
        setSettings((prev) => ({ ...prev, ...setData.settings }));
      }
      if (setData.hours) {
        setHours(setData.hours);
      }
      setBlockedSlots(setData.blockedSlots || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function updateAppointment(
    id: string,
    payload: { status?: string; paymentStatus?: string }
  ) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? data.appointment : a))
      );
      showToast("Agendamento atualizado.");
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setCategories((prev) => [...prev, data.category]);
      setSvcCatId(data.category.id);
      setNewCategoryName("");
      showToast("Categoria criada!");
    }
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!svcName.trim() || !svcCatId) return;
    const priceCents = Math.round(Number(svcPrice.replace(",", ".")) * 100);
    const promoPriceCents = svcPromo.trim()
      ? Math.round(Number(svcPromo.replace(",", ".")) * 100)
      : null;

    if (!Number.isFinite(priceCents) || priceCents < 0) {
      showToast("Informe um preço válido.");
      return;
    }

    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: svcCatId,
        name: svcName.trim(),
        description: svcDesc.trim() || null,
        priceCents,
        promoPriceCents,
        durationMinutes: Number(svcDuration) || 30,
        imageUrl: svcImageUrl || null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setServices((prev) => [...prev, data.service]);
      setSvcName("");
      setSvcDesc("");
      setSvcPrice("");
      setSvcPromo("");
      setSvcDuration("30");
      setSvcImageUrl("");
      showToast("Serviço cadastrado!");
    }
  }

  async function handleUploadServiceImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Erro ao enviar foto.");
        return;
      }
      setSvcImageUrl(data.url);
      showToast("Foto enviada!");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleToggleService(svc: ServiceItem) {
    const res = await fetch(`/api/admin/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !svc.active }),
    });
    if (res.ok) {
      const data = await res.json();
      setServices((prev) => prev.map((s) => (s.id === svc.id ? data.service : s)));
      showToast(data.service.active ? "Serviço ativado." : "Serviço pausado.");
    }
  }

  async function handleDeleteService(id: string) {
    if (!confirm("Remover este serviço?")) return;
    const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      showToast("Serviço removido.");
    }
  }

  async function handleAddBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!blockDate) return;
    const res = await fetch("/api/admin/blocked-slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: blockDate,
        allDay: blockAllDay,
        startTime: blockAllDay ? null : blockStart,
        endTime: blockAllDay ? null : blockEnd,
        reason: blockReason || null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBlockedSlots((prev) => [...prev, data.blocked]);
      setBlockDate("");
      setBlockReason("");
      showToast("Horário bloqueado.");
    }
  }

  async function handleDeleteBlock(id: string) {
    const res = await fetch(`/api/admin/blocked-slots?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setBlockedSlots((prev) => prev.filter((b) => b.id !== id));
      showToast("Bloqueio removido.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast("Configurações e aviso salvos!");
    } else {
      showToast("Erro ao salvar configurações.");
    }
  }

  const confirmedRevenue = appointments
    .filter((a) => a.status === "COMPLETED" || a.paymentStatus === "PAID")
    .reduce((acc, a) => acc + a.totalPriceCents, 0);

  return (
    <div className="min-h-screen bg-ivory text-espresso">
      {/* Topbar */}
      <header className="bg-white border-b border-line sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo compact />
            <span className="hidden sm:inline-block text-xs rounded-full bg-rose-soft text-rose-dark px-2.5 py-0.5 font-semibold">
              Painel
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs sm:text-sm">
            <span className="hidden md:inline text-muted">Olá, {userName}</span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 font-medium hover:bg-champagne transition"
            >
              Ver site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 font-medium text-muted hover:text-espresso transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed top-20 right-4 z-50 rounded-2xl bg-espresso text-white px-4 py-2.5 text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Resumo rápido */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="soft-card rounded-2xl p-4">
            <p className="text-xs text-muted">Agendamentos</p>
            <p className="font-display text-3xl text-espresso mt-1">{appointments.length}</p>
          </div>
          <div className="soft-card rounded-2xl p-4">
            <p className="text-xs text-muted">Pendentes</p>
            <p className="font-display text-3xl text-rose-dark mt-1">
              {appointments.filter((a) => a.status === "PENDING").length}
            </p>
          </div>
          <div className="soft-card rounded-2xl p-4">
            <p className="text-xs text-muted">Serviços ativos</p>
            <p className="font-display text-3xl text-espresso mt-1">
              {services.filter((s) => s.active).length}
            </p>
          </div>
          <div className="soft-card rounded-2xl p-4">
            <p className="text-xs text-muted">Receita paga/concluída</p>
            <p className="font-display text-2xl sm:text-3xl text-gold-dark mt-1">
              {formatCurrency(confirmedRevenue)}
            </p>
          </div>
        </div>

        {/* Abas */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "agenda", label: "Agenda", icon: Calendar },
            { id: "servicos", label: "Serviços", icon: Scissors },
            { id: "clientes", label: "Clientes", icon: Users },
            { id: "financeiro", label: "Financeiro", icon: Wallet },
            { id: "cursos", label: "Cursos", icon: GraduationCap },
            { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
            { id: "config", label: "Avisos & Config", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as Tab)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition border ${
                  tab === item.id
                    ? "bg-espresso text-white border-espresso"
                    : "bg-white text-espresso-soft border-line hover:border-rose/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-muted text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-rose" />
            Carregando dados do estúdio...
          </div>
        ) : (
          <>
            {tab === "agenda" && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-3">
                  <h2 className="font-display text-2xl text-espresso">Próximos agendamentos</h2>
                  {appointments.length === 0 ? (
                    <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
                      Nenhum agendamento registrado ainda.
                    </div>
                  ) : (
                    appointments.map((appt) => {
                      const waUrl = buildWhatsAppLink(
                        appt.client.phone,
                        `Olá ${appt.client.name}! ✨ Passando para falar sobre seu horário na Gabi Depil no dia ${formatDateBR(
                          appt.date
                        )} às ${appt.startTime}.`
                      );
                      return (
                        <div key={appt.id} className="soft-card rounded-2xl p-4 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-espresso">
                                {appt.client.name}
                              </p>
                              <p className="text-xs text-muted">
                                {formatDateBR(appt.date)} · {appt.startTime}–{appt.endTime} (
                                {formatDuration(appt.totalMinutes)})
                              </p>
                              <p className="text-xs text-espresso-soft mt-1">
                                {appt.services.map((s) => s.serviceName).join(", ")}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-rose-dark text-sm">
                                {formatCurrency(appt.totalPriceCents)}
                              </p>
                              <span className="inline-block mt-1 rounded-full bg-champagne px-2.5 py-0.5 text-[11px] font-semibold">
                                {STATUS_LABELS_PT[appt.status] || appt.status}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line/70">
                            <select
                              value={appt.status}
                              onChange={(e) =>
                                updateAppointment(appt.id, { status: e.target.value })
                              }
                              className="rounded-lg border border-line bg-ivory px-2.5 py-1.5 text-xs font-medium"
                            >
                              {Object.entries(STATUS_LABELS_PT).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </select>

                            <select
                              value={appt.paymentStatus}
                              onChange={(e) =>
                                updateAppointment(appt.id, { paymentStatus: e.target.value })
                              }
                              className="rounded-lg border border-line bg-ivory px-2.5 py-1.5 text-xs font-medium"
                            >
                              {Object.entries(PAYMENT_STATUS_LABELS_PT).map(([k, v]) => (
                                <option key={k} value={k}>
                                  Pagamento: {v}
                                </option>
                              ))}
                            </select>

                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-rose text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-rose-dark transition"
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

                {/* Bloqueios */}
                <div className="space-y-4">
                  <h2 className="font-display text-2xl text-espresso">Bloquear dia / horário</h2>
                  <form onSubmit={handleAddBlock} className="soft-card rounded-2xl p-4 space-y-3">
                    <input
                      type="date"
                      required
                      value={blockDate}
                      onChange={(e) => setBlockDate(e.target.value)}
                      className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs text-espresso-soft">
                      <input
                        type="checkbox"
                        checked={blockAllDay}
                        onChange={(e) => setBlockAllDay(e.target.checked)}
                      />
                      Dia inteiro
                    </label>
                    {!blockAllDay && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="time"
                          value={blockStart}
                          onChange={(e) => setBlockStart(e.target.value)}
                          className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="time"
                          value={blockEnd}
                          onChange={(e) => setBlockEnd(e.target.value)}
                          className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    )}
                    <input
                      type="text"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      placeholder="Motivo (ex.: feriado, almoço)"
                      className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-full bg-espresso text-white py-2.5 text-xs font-semibold hover:bg-espresso/90 transition"
                    >
                      Bloquear na agenda
                    </button>
                  </form>

                  <div className="space-y-2">
                    {blockedSlots.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl bg-white border border-line px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-espresso">
                            {formatDateBR(b.date)}{" "}
                            {b.allDay ? "(dia todo)" : `${b.startTime}–${b.endTime}`}
                          </p>
                          {b.reason && <p className="text-muted">{b.reason}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlock(b.id)}
                          className="text-muted hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "servicos" && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="soft-card rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-2xl text-espresso">Novo serviço</h2>
                    <form onSubmit={handleAddService} className="space-y-3">
                      <select
                        required
                        value={svcCatId}
                        onChange={(e) => setSvcCatId(e.target.value)}
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={svcName}
                        onChange={(e) => setSvcName(e.target.value)}
                        placeholder="Nome (ex.: Virilha completa)"
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={2}
                        value={svcDesc}
                        onChange={(e) => setSvcDesc(e.target.value)}
                        placeholder="Descrição curta (opcional)"
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm resize-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          value={svcPrice}
                          onChange={(e) => setSvcPrice(e.target.value)}
                          placeholder="Preço R$ (ex.: 65,00)"
                          className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={svcPromo}
                          onChange={(e) => setSvcPromo(e.target.value)}
                          placeholder="Promo R$ (opc.)"
                          className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <input
                        type="number"
                        min={5}
                        max={480}
                        value={svcDuration}
                        onChange={(e) => setSvcDuration(e.target.value)}
                        placeholder="Duração em min"
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      />
                      <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-ivory py-2.5 text-xs font-medium text-espresso-soft cursor-pointer hover:border-rose/50 transition">
                        <Upload className="w-3.5 h-3.5 text-rose" />
                        {uploadingImage
                          ? "Enviando foto..."
                          : svcImageUrl
                          ? "Foto pronta (trocar)"
                          : "Foto do serviço (opcional)"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleUploadServiceImage}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-rose text-white py-2.5 text-sm font-semibold hover:bg-rose-dark transition"
                      >
                        <Plus className="w-4 h-4" />
                        Cadastrar serviço
                      </button>
                    </form>
                  </div>

                  <div className="soft-card rounded-2xl p-5 space-y-3">
                    <h3 className="font-semibold text-sm text-espresso">Nova categoria</h3>
                    <form onSubmit={handleAddCategory} className="flex gap-2">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Ex.: Promoções do mês"
                        className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-espresso text-white px-4 text-xs font-semibold"
                      >
                        Criar
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-3">
                  <h2 className="font-display text-2xl text-espresso">Serviços cadastrados</h2>
                  {services.length === 0 ? (
                    <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
                      Nenhum serviço cadastrado ainda. Use o formulário ao lado para adicionar os
                      primeiros serviços e preços.
                    </div>
                  ) : (
                    services.map((svc) => (
                      <div
                        key={svc.id}
                        className="soft-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-espresso">{svc.name}</p>
                            <span className="text-[11px] rounded-full bg-champagne px-2 py-0.5 text-espresso-soft">
                              {svc.category?.name}
                            </span>
                            {!svc.active && (
                              <span className="text-[11px] rounded-full bg-red-50 text-red-600 px-2 py-0.5">
                                Pausado
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted mt-0.5">
                            {formatDuration(svc.durationMinutes)} ·{" "}
                            <strong className="text-rose-dark">
                              {formatCurrency(svc.promoPriceCents ?? svc.priceCents)}
                            </strong>
                            {svc.promoPriceCents !== null && (
                              <span className="line-through ml-1">
                                {formatCurrency(svc.priceCents)}
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleService(svc)}
                            className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-champagne transition"
                          >
                            {svc.active ? "Pausar" : "Ativar"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc.id)}
                            className="p-1.5 text-muted hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === "clientes" && <ClientsTab onToast={showToast} />}

            {tab === "financeiro" && <FinanceTab onToast={showToast} />}

            {tab === "cursos" && <CoursesTab onToast={showToast} />}

            {tab === "whatsapp" && <WhatsAppLogsTab />}

            {tab === "config" && (
              <div className="space-y-6">
              <form
                onSubmit={handleSaveSettings}
                className="soft-card rounded-3xl p-6 sm:p-8 max-w-3xl space-y-6"
              >
                <div className="space-y-3">
                  <h2 className="font-display text-2xl text-espresso">Aviso no topo do site</h2>
                  <label className="flex items-center gap-2 text-sm text-espresso-soft">
                    <input
                      type="checkbox"
                      checked={settings.noticeEnabled}
                      onChange={(e) =>
                        setSettings({ ...settings, noticeEnabled: e.target.checked })
                      }
                    />
                    Exibir banner de aviso
                  </label>
                  <input
                    type="text"
                    value={settings.noticeText}
                    onChange={(e) => setSettings({ ...settings, noticeText: e.target.value })}
                    placeholder="Texto do aviso..."
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-line">
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      WhatsApp Atendimentos (com 55)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappPhone}
                      onChange={(e) =>
                        setSettings({ ...settings, whatsappPhone: e.target.value })
                      }
                      className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      WhatsApp Cursos (com 55)
                    </label>
                    <input
                      type="text"
                      value={settings.courseWhatsappPhone}
                      onChange={(e) =>
                        setSettings({ ...settings, courseWhatsappPhone: e.target.value })
                      }
                      className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-line">
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      Chave Pix (manual)
                    </label>
                    <input
                      type="text"
                      value={settings.pixKey}
                      onChange={(e) => setSettings({ ...settings, pixKey: e.target.value })}
                      placeholder="CPF, telefone, e-mail ou aleatória"
                      className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      Nome do titular do Pix
                    </label>
                    <input
                      type="text"
                      value={settings.pixHolderName}
                      onChange={(e) =>
                        setSettings({ ...settings, pixHolderName: e.target.value })
                      }
                      className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-line space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-espresso">
                    <input
                      type="checkbox"
                      checked={settings.autoWhatsappEnabled}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          autoWhatsappEnabled: e.target.checked,
                        })
                      }
                    />
                    Ativar envio automático via Evolution API (VPS)
                  </label>
                  <p className="text-xs text-muted">
                    Quando ativado, envia confirmação e lembretes automáticos (24h e 2h antes).
                    Mesmo desligado, os botões de WhatsApp manual (`wa.me`) continuam funcionando.
                  </p>
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-rose text-white px-8 py-3 text-sm font-semibold hover:bg-rose-dark transition"
                >
                  Salvar configurações
                </button>
              </form>
              {hours.length > 0 && (
                <BusinessHoursEditor initialHours={hours} onToast={showToast} />
              )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
