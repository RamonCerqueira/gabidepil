"use client";

import { Reschedule } from "./admin/Reschedule";
import { addDays, studioDay } from "@/lib/calendar";
import { ContentEditor, Records } from "./admin/Editors";
import { PanelsTopLeft, Star, ShieldCheck } from "lucide-react";
import { BookingWidget } from "./BookingWidget";
import { PAYMENT_METHOD_LABELS_PT } from "@/lib/format";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  GraduationCap,
  Loader2,
  LogOut,
  MessageCircle,
  Pause,
  Pencil,
  Play,
  Plus,
  Scissors,
  Settings,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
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
import {
  BusinessHoursEditor,
  BusinessHourItem,
} from "./admin/BusinessHoursEditor";

type Tab =
  | "agenda"
  | "servicos"
  | "clientes"
  | "financeiro"
  | "cursos"
  | "whatsapp"
  | "content"
  | "reviews"
  | "users"
  | "config";

interface Category {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  sortOrder: number;
}

interface ServiceItem {
  imageUrl: string | null;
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
  adminNotes: string | null;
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
  studioName: string;
  tagline: string;
  instagramHandle: string;
  instagramUrl: string;
  googleMapsUrl: string;
  googleReviewUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  cityState: string;
  zipCode: string;
  pixInstructions: string;
  minAdvanceHours: number;
  maxBookingDaysAhead: number;
  cancellationHours: number;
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

export function AdminDashboard({
  userName,
  isAdmin,
}: {
  userName: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("agenda");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [creating, setCreating] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [agendaDate, setAgendaDate] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ACTIVE");
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlotItem[]>([]);
  const [hours, setHours] = useState<BusinessHourItem[]>([]);
  const [settings, setSettings] = useState<SettingsState>({
    studioName: "Gabi Depil",
    tagline: "",
    instagramHandle: "",
    instagramUrl: "",
    googleMapsUrl: "",
    googleReviewUrl: "",
    heroTitle: "",
    heroSubtitle: "",
    cityState: "Salvador - BA",
    zipCode: "",
    pixInstructions: "",
    minAdvanceHours: 2,
    maxBookingDaysAhead: 45,
    cancellationHours: 4,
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

  const generation = useRef(0);
  const [loadFailed, setLoadFailed] = useState(false);
  async function loadAll() {
    const request = ++generation.current;
    setLoadFailed(false);
    setLoading(true);
    try {
      const [apptsRes, svcsRes, setRes] = await Promise.all([
        fetch("/api/admin/appointments?date=" + agendaDate),
        fetch("/api/admin/services"),
        fetch("/api/admin/settings"),
      ]);
      if (apptsRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!apptsRes.ok || !svcsRes.ok || !setRes.ok) throw Error();
      const apptsData = await apptsRes.json();
      const svcsData = await svcsRes.json();
      const setData = await setRes.json();

      if (request !== generation.current) return;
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
    } catch {
      if (request === generation.current) setLoadFailed(true);
    } finally {
      if (request === generation.current) setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agendaDate]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function updateAppointment(
    id: string,
    payload: {
      status?: string;
      paymentStatus?: string;
      paymentMethod?: string;
      date?: string;
      startTime?: string;
      adminNotes?: string;
    },
  ) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? data.appointment : a)),
      );
      showToast("Agendamento atualizado.");
      if (payload.date) {
        if (agendaDate && agendaDate !== payload.date)
          setAgendaDate(payload.date);
        else await loadAll();
      }
      return true;
    } else
      showToast(
        (await res.json().catch(() => ({}))).error || "Falha ao atualizar.",
      );
    return false;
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

  async function handleUploadServiceImage(
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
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
      setServices((prev) =>
        prev.map((s) => (s.id === svc.id ? data.service : s)),
      );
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
    } else showToast((await res.json()).error || "Falha ao bloquear.");
  }

  async function handleDeleteBlock(id: string) {
    const res = await fetch(`/api/admin/blocked-slots?id=${id}`, {
      method: "DELETE",
    });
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

  const filtered = appointments.filter((a) => {
    const matchesStatus =
      statusFilter === "ACTIVE"
        ? !["CANCELLED", "NO_SHOW"].includes(a.status)
        : !statusFilter || a.status === statusFilter;
    const matchesSearch = (a.client.name + " " + a.client.phone)
      .toLowerCase()
      .includes(search.toLowerCase().trim());
    return matchesStatus && matchesSearch;
  });
  const cancelledCount = appointments.filter(
    (a) => a.status === "CANCELLED" || a.status === "NO_SHOW",
  ).length;
  const activeCount = appointments.length - cancelledCount;

  return (
    <div className="studio-admin min-h-screen bg-ivory text-espresso">
      {/* Topbar */}
      <header className="bg-white border-b border-line sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo compact studioName={settings.studioName} />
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
        <div
          role="status"
          className="fixed top-20 right-4 z-50 rounded-2xl bg-espresso text-white px-4 py-2.5 text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="rounded-3xl bg-rose-dark text-white px-6 py-7 flex flex-wrap justify-between gap-5 items-center">
          <div>
            <p className="uppercase tracking-[.2em] text-xs">
              {settings.studioName} · {isAdmin ? "Gestão" : "Equipe"}
            </p>
            <h1 className="font-display text-4xl mt-2">
              {tab === "agenda"
                ? agendaDate
                  ? formatDateBR(agendaDate)
                  : "Agenda do estúdio"
                : {
                    servicos: "Catálogo",
                    clientes: "Relacionamento",
                    financeiro: "Visão financeira",
                    cursos: "Cursos e turmas",
                    whatsapp: "Mensagens",
                    config: "Preferências",
                    content: "Página inicial",
                    reviews: "Depoimentos",
                    users: "Acessos",
                  }[tab]}
            </h1>
          </div>
          <button
            className="bg-ivory text-rose-dark rounded-full px-5 py-3 font-semibold"
            onClick={() => {
              setTab("agenda");
              setCreating(!creating);
            }}
          >
            {creating ? "Fechar formulário" : "+ Novo agendamento"}
          </button>
        </section>
        {creating && (
          <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Novo agendamento">
            <div
              onClick={() => setCreating(false)}
              className="absolute inset-0 bg-espresso-deep/50 backdrop-blur-[3px]"
            />
            <aside className="gd-drawer-host absolute top-0 right-0 h-full w-full max-w-[520px] bg-white shadow-2xl overflow-y-auto overscroll-contain">
              <BookingWidget
                categories={categories
                  .filter((c) => c.active)
                  .map((c) => ({
                    ...c,
                    services: services.filter(
                      (s) => s.active && s.categoryId === c.id,
                    ),
                  }))}
                studioName={settings.studioName}
                whatsappPhone={settings.whatsappPhone}
                address={settings.addressLine + " · " + settings.cityState}
                onClose={() => setCreating(false)}
                onDone={() => {
                  setCreating(false);
                  setSearch("");
                  setStatusFilter("ACTIVE");
                  if (agendaDate) setAgendaDate("");
                  else loadAll();
                }}
              />
            </aside>
          </div>
        )}
        {tab === "agenda" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="soft-card rounded-2xl p-4 border-l-4 border-l-espresso">
              <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Ativos</p>
              <p className="font-display text-3xl text-espresso mt-1 tabular-nums">
                {activeCount}
              </p>
            </div>
            <div className="soft-card rounded-2xl p-4 border-l-4 border-l-amber-500">
              <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Pendentes</p>
              <p className="font-display text-3xl text-amber-700 mt-1 tabular-nums">
                {appointments.filter((a) => a.status === "PENDING").length}
              </p>
            </div>
            <div className="soft-card rounded-2xl p-4 border-l-4 border-l-emerald-600">
              <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Confirmados</p>
              <p className="font-display text-3xl text-emerald-700 mt-1 tabular-nums">
                {appointments.filter((a) => a.status === "CONFIRMED").length}
              </p>
            </div>
            <div className="soft-card rounded-2xl p-4 border-l-4 border-l-red-300">
              <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Cancelados</p>
              <p className="font-display text-3xl text-red-700/80 mt-1 tabular-nums">
                {cancelledCount}
              </p>
            </div>
          </div>
        )}

        {/* Abas */}
        <div className="studio-nav">
          {[
            { id: "agenda", label: "Agenda", icon: Calendar },
            { id: "servicos", label: "Serviços", icon: Scissors },
            { id: "clientes", label: "Clientes", icon: Users },
            { id: "financeiro", label: "Financeiro", icon: Wallet },
            { id: "cursos", label: "Cursos", icon: GraduationCap },
            { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
            { id: "content", label: "Site", icon: PanelsTopLeft },
            { id: "reviews", label: "Avaliações", icon: Star },
            { id: "users", label: "Equipe", icon: ShieldCheck },
            { id: "config", label: "Configurações", icon: Settings },
          ]
            .filter((item) => isAdmin || item.id === "agenda")
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={tab === item.id}
                  onClick={() => {
                    setCreating(false);
                    setTab(item.id as Tab);
                  }}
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

        {loadFailed ? (
          <div className="soft-card p-6 text-center" role="alert">
            Não foi possível carregar os dados.{" "}
            <button className="studio-action" onClick={() => loadAll()}>
              Tentar novamente
            </button>
          </div>
        ) : loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-muted text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-rose" />
            Carregando dados do estúdio...
          </div>
        ) : (
          <>
            {tab === "agenda" && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-3">
                  <h2 className="font-display text-2xl text-espresso">
                    Atendimentos
                  </h2>
                  <div
                    className="flex flex-wrap gap-2"
                    aria-label="Atalhos da agenda"
                  >
                    {[
                      ["Próximos", ""],
                      ["Hoje", studioDay()],
                      ["Amanhã", addDays(studioDay(), 1)],
                    ].map(([title, day]) => (
                      <button
                        key={title}
                        type="button"
                        aria-pressed={agendaDate === day}
                        className={
                          "rounded-full px-4 py-2 text-sm font-semibold " +
                          (agendaDate === day
                            ? "bg-rose text-white"
                            : "bg-white text-rose-dark border border-line")
                        }
                        onClick={() => setAgendaDate(day)}
                      >
                        {title}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="text-sm underline underline-offset-4 px-2"
                      onClick={() => loadAll()}
                    >
                      Atualizar
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      aria-label="Pesquisar cliente"
                      placeholder="Nome ou telefone"
                      className="studio-field"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                      aria-label="Filtrar status"
                      className="studio-field"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="ACTIVE">Ativos (sem cancelados)</option>
                      <option value="">Todos os status</option>
                      {Object.entries(STATUS_LABELS_PT).map(([k, v]) => (
                        <option value={k} key={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <input
                      aria-label="Data da agenda"
                      className="studio-field"
                      type="date"
                      value={agendaDate}
                      onChange={(e) => setAgendaDate(e.target.value)}
                    />
                    <button
                      onClick={() => {
                        setAgendaDate("");
                        setSearch("");
                        setStatusFilter("ACTIVE");
                      }}
                    >
                      Limpar filtros
                    </button>
                  </div>
                  {filtered.length === 0 ? (
                    <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
                      Nenhum atendimento para esses filtros.
                    </div>
                  ) : (
                    filtered.map((appt) => {
                      const waUrl = buildWhatsAppLink(
                        appt.client.phone,
                        `Olá ${appt.client.name}! ✨ Passando para falar sobre seu horário na ${settings.studioName} no dia ${formatDateBR(
                          appt.date,
                        )} às ${appt.startTime}.`,
                      );
                      const isCancelled = appt.status === "CANCELLED";
                      const isNoShow = appt.status === "NO_SHOW";
                      const isInactive = isCancelled || isNoShow;
                      const cardStyle =
                        appt.status === "PENDING"
                          ? "bg-white border-l-4 border-l-amber-500"
                          : appt.status === "CONFIRMED"
                          ? "bg-white border-l-4 border-l-emerald-600"
                          : appt.status === "COMPLETED"
                          ? "bg-white border-l-4 border-l-espresso"
                          : "bg-cream/65 border-l-4 border-l-red-300 opacity-75";
                      const badgeStyle =
                        appt.status === "PENDING"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : appt.status === "CONFIRMED"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : appt.status === "COMPLETED"
                          ? "bg-espresso text-white"
                          : "bg-red-50 text-red-700 border border-red-200";
                      return (
                        <div
                          key={appt.id}
                          className={`soft-card rounded-2xl p-4 sm:p-5 space-y-3 transition-all ${cardStyle}`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-0.5">
                              <p
                                className={`font-semibold text-base ${
                                  isInactive ? "text-muted line-through" : "text-espresso"
                                }`}
                              >
                                {appt.client.name}
                              </p>
                              <p
                                className={`text-xs font-medium tabular-nums ${
                                  isInactive ? "text-muted line-through" : "text-espresso-soft"
                                }`}
                              >
                                {formatDateBR(appt.date)} · {appt.startTime}–
                                {appt.endTime} ({formatDuration(appt.totalMinutes)})
                              </p>
                              <p
                                className={`text-xs mt-1 ${
                                  isInactive ? "text-muted/80 line-through" : "text-espresso-soft"
                                }`}
                              >
                                {appt.services.map((s) => s.serviceName).join(", ")}
                              </p>
                            </div>
                            <div className="text-right space-y-1.5">
                              <span
                                className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badgeStyle}`}
                              >
                                {STATUS_LABELS_PT[appt.status] || appt.status}
                              </span>
                              <p
                                className={`font-bold text-sm tabular-nums ${
                                  isInactive ? "text-muted line-through" : "text-rose-dark"
                                }`}
                              >
                                {appt.totalPriceCents > 0
                                  ? formatCurrency(appt.totalPriceCents)
                                  : "Valor a definir"}
                              </p>
                            </div>
                          </div>

                          {appt.notes && (
                            <p className="text-xs rounded-xl bg-ivory border border-line/70 px-3 py-2 text-espresso-soft">
                              <strong>Observações da cliente:</strong> {appt.notes}
                            </p>
                          )}

                          {!isInactive && (
                            <details>
                              <summary className="text-xs cursor-pointer font-semibold text-muted hover:text-espresso transition">
                                Anotações internas
                              </summary>
                              <form
                                className="mt-2 space-y-2"
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  updateAppointment(appt.id, {
                                    adminNotes: String(
                                      new FormData(e.currentTarget).get("notes") ?? "",
                                    ),
                                  });
                                }}
                              >
                                <textarea
                                  aria-label="Anotações internas"
                                  name="notes"
                                  className="studio-field"
                                  maxLength={500}
                                  defaultValue={appt.adminNotes ?? ""}
                                />
                                <button className="text-xs font-semibold text-rose-dark underline">
                                  Salvar anotações
                                </button>
                              </form>
                            </details>
                          )}

                          {["CONFIRMED", "PENDING"].includes(appt.status) && (
                            <Reschedule
                              key={appt.id + appt.date + appt.startTime}
                              visit={appt}
                              onSave={(data) => updateAppointment(appt.id, data)}
                            />
                          )}

                          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line/70">
                            {isInactive ? (
                              <>
                                <span className="text-xs font-medium text-red-700/80">
                                  Horário liberado na agenda.
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `Reativar o horário de ${appt.client.name} em ${formatDateBR(appt.date)} às ${appt.startTime}? O sistema verificará se a vaga continua livre.`,
                                      )
                                    ) {
                                      updateAppointment(appt.id, { status: "PENDING" });
                                    }
                                  }}
                                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-espresso hover:border-espresso transition"
                                >
                                  Reativar horário
                                </button>
                              </>
                            ) : (
                              <>
                                {appt.status === "PENDING" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateAppointment(appt.id, { status: "CONFIRMED" })
                                    }
                                    className="rounded-full bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-emerald-800 transition"
                                  >
                                    Confirmar
                                  </button>
                                )}
                                {appt.status === "CONFIRMED" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateAppointment(appt.id, { status: "COMPLETED" })
                                      }
                                      className="rounded-full bg-espresso text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-espresso/85 transition"
                                    >
                                      Concluir
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateAppointment(appt.id, { status: "NO_SHOW" })
                                      }
                                      className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted hover:text-espresso hover:border-espresso transition"
                                    >
                                      Faltou
                                    </button>
                                  </>
                                )}
                                {["PENDING", "CONFIRMED"].includes(appt.status) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          `Cancelar o atendimento de ${appt.client.name} em ${formatDateBR(appt.date)} às ${appt.startTime}? A vaga voltará a ficar disponível.`,
                                        )
                                      ) {
                                        updateAppointment(appt.id, { status: "CANCELLED" });
                                      }
                                    }}
                                    className="rounded-full border border-red-200 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition"
                                  >
                                    Cancelar
                                  </button>
                                )}

                                <select
                                  aria-label="Pagamento"
                                  value={appt.paymentStatus}
                                  onChange={(e) =>
                                    updateAppointment(appt.id, {
                                      paymentStatus: e.target.value,
                                    })
                                  }
                                  className="rounded-lg border border-line bg-ivory px-2.5 py-1.5 text-xs font-medium"
                                >
                                  {Object.entries(PAYMENT_STATUS_LABELS_PT).map(([k, v]) => (
                                    <option key={k} value={k}>
                                      Pagamento: {v}
                                    </option>
                                  ))}
                                </select>

                                <select
                                  aria-label="Forma de pagamento"
                                  className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs"
                                  value={appt.paymentMethod}
                                  onChange={(e) =>
                                    updateAppointment(appt.id, {
                                      paymentMethod: e.target.value,
                                    })
                                  }
                                >
                                  {Object.entries(PAYMENT_METHOD_LABELS_PT).map(([k, v]) => (
                                    <option key={k} value={k}>
                                      {v}
                                    </option>
                                  ))}
                                </select>
                              </>
                            )}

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
                  <h2 className="font-display text-2xl text-espresso">
                    Bloquear dia / horário
                  </h2>
                  <form
                    onSubmit={handleAddBlock}
                    className="soft-card rounded-2xl p-4 space-y-3"
                  >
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
                            {b.allDay
                              ? "(dia todo)"
                              : `${b.startTime}–${b.endTime}`}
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
                    <h2 className="font-display text-2xl text-espresso">
                      Novo serviço
                    </h2>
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
                    <h3 className="font-semibold text-sm text-espresso">
                      Nova categoria
                    </h3>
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
                    {categories.map((c) => (
                      <details key={c.id}>
                        <summary className="py-2 cursor-pointer text-sm">
                          {c.name} · {c.active ? "Visível" : "Pausada"}
                        </summary>
                        <form
                          className="grid gap-2 py-2"
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const f = new FormData(e.currentTarget);
                            const r = await fetch("/api/admin/categories", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: c.id,
                                name: f.get("name"),
                                active: f.has("active"),
                                sortOrder: Number(f.get("sortOrder")),
                              }),
                            });
                            if (r.ok) {
                              await loadAll();
                              showToast("Categoria salva.");
                            } else showToast("Erro ao salvar categoria.");
                          }}
                        >
                          <label>
                            Nome
                            <input
                              className="studio-field"
                              name="name"
                              required
                              minLength={2}
                              defaultValue={c.name}
                            />
                          </label>
                          <label>
                            Ordem
                            <input
                              className="studio-field"
                              name="sortOrder"
                              type="number"
                              min={0}
                              defaultValue={c.sortOrder}
                            />
                          </label>
                          <label>
                            <input
                              name="active"
                              type="checkbox"
                              defaultChecked={c.active}
                            />{" "}
                            Exibir no site
                          </label>
                          <button className="studio-action">
                            Salvar categoria
                          </button>
                        </form>
                      </details>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-3">
                  <h2 className="font-display text-2xl text-espresso">
                    Serviços cadastrados
                  </h2>
                  {services.length === 0 ? (
                    <div className="soft-card rounded-2xl p-8 text-center text-sm text-muted">
                      Nenhum serviço cadastrado ainda. Use o formulário ao lado
                      para adicionar os primeiros serviços e preços.
                    </div>
                  ) : (
                    services.map((svc) => (
                      <div
                        key={svc.id}
                        className={`soft-card rounded-2xl px-4 py-3.5 sm:px-5 flex items-center justify-between gap-4 transition ${
                          svc.active ? "bg-white hover:border-rose/40" : "bg-cream/60 opacity-70"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              className={`font-semibold truncate ${
                                svc.active ? "text-espresso" : "text-muted line-through"
                              }`}
                            >
                              {svc.name}
                            </p>
                            <span className="text-[11px] rounded-full bg-champagne px-2.5 py-0.5 text-espresso-soft shrink-0">
                              {svc.category?.name}
                            </span>
                            {svc.featured && svc.active && (
                              <span className="text-[10px] rounded-full bg-rose-soft text-rose-dark px-2 py-0.5 font-semibold shrink-0">
                                Destaque
                              </span>
                            )}
                            {!svc.active && (
                              <span className="text-[11px] rounded-full bg-red-50 text-red-600 px-2 py-0.5 font-medium shrink-0">
                                Pausado
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted mt-0.5 tabular-nums">
                            {formatDuration(svc.durationMinutes)} ·{" "}
                            <strong
                              className={
                                (svc.promoPriceCents ?? svc.priceCents) > 0
                                  ? "text-rose-dark"
                                  : "text-muted font-medium"
                              }
                            >
                              {(svc.promoPriceCents ?? svc.priceCents) > 0
                                ? formatCurrency(svc.promoPriceCents ?? svc.priceCents)
                                : "Valor a definir"}
                            </strong>
                            {svc.promoPriceCents !== null && svc.promoPriceCents > 0 && (
                              <span className="line-through ml-1.5">
                                {formatCurrency(svc.priceCents)}
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingService(svc)}
                            aria-label={`Editar ${svc.name}`}
                            title="Editar serviço"
                            className="w-9 h-9 rounded-full border border-line bg-white text-espresso hover:border-espresso hover:bg-cream flex items-center justify-center transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleService(svc)}
                            aria-label={svc.active ? `Pausar ${svc.name}` : `Ativar ${svc.name}`}
                            title={svc.active ? "Pausar serviço" : "Ativar serviço"}
                            className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
                              svc.active
                                ? "border-line bg-white text-espresso-soft hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {svc.active ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc.id)}
                            aria-label={`Excluir ${svc.name}`}
                            title="Excluir serviço"
                            className="w-9 h-9 rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Gaveta lateral de edição de serviço */}
            {editingService && (
              <div
                className="fixed inset-0 z-50"
                role="dialog"
                aria-modal="true"
                aria-label="Editar serviço"
              >
                <div
                  onClick={() => setEditingService(null)}
                  className="absolute inset-0 bg-espresso-deep/50 backdrop-blur-[3px]"
                />
                <aside className="absolute top-0 right-0 h-full w-full max-w-[460px] bg-white shadow-2xl flex flex-col">
                  <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-line bg-espresso text-white">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">
                        Serviço
                      </p>
                      <h3 className="font-display text-2xl leading-tight">
                        Editar serviço
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingService(null)}
                      aria-label="Fechar edição"
                      className="w-9 h-9 rounded-full border border-white/25 text-white hover:bg-white/15 flex items-center justify-center transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form
                    key={editingService.id}
                    className="flex-1 overflow-y-auto p-6 space-y-4 text-sm"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const data = new FormData(e.currentTarget);
                      const photo = data.get("file");
                      let imageUrl = data.has("clearPhoto")
                        ? null
                        : editingService.imageUrl;
                      if (photo instanceof File && photo.size) {
                        const body = new FormData();
                        body.set("file", photo);
                        const upload = await fetch("/api/admin/upload", {
                          method: "POST",
                          body,
                        });
                        const result = await upload.json();
                        if (!upload.ok) {
                          showToast(result.error);
                          return;
                        }
                        imageUrl = result.url;
                      }
                      const res = await fetch(
                        "/api/admin/services/" + editingService.id,
                        {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            imageUrl,
                            name: data.get("name"),
                            description: data.get("description"),
                            priceCents: Math.round(
                              Number(data.get("price")) * 100,
                            ),
                            promoPriceCents: data.get("promo")
                              ? Math.round(Number(data.get("promo")) * 100)
                              : null,
                            durationMinutes: Number(data.get("minutes")),
                            categoryId:
                              data.get("categoryId") ||
                              editingService.categoryId,
                            featured: data.has("featured"),
                          }),
                        },
                      );
                      if (res.ok) {
                        setEditingService(null);
                        await loadAll();
                        showToast("Serviço atualizado.");
                      } else showToast("Confira os dados do serviço.");
                    }}
                  >
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-espresso-soft">
                        Nome do serviço
                      </span>
                      <input
                        required
                        className="studio-field"
                        name="name"
                        defaultValue={editingService.name}
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-espresso-soft">
                        Categoria
                      </span>
                      <select
                        className="studio-field"
                        name="categoryId"
                        defaultValue={editingService.categoryId}
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-espresso-soft">
                        Descrição
                      </span>
                      <textarea
                        rows={3}
                        className="studio-field"
                        name="description"
                        defaultValue={editingService.description ?? ""}
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-espresso-soft">
                          Preço (R$)
                        </span>
                        <input
                          required
                          className="studio-field"
                          name="price"
                          type="number"
                          step=".01"
                          min="0"
                          defaultValue={editingService.priceCents / 100}
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-espresso-soft">
                          Promoção (R$)
                        </span>
                        <input
                          className="studio-field"
                          name="promo"
                          type="number"
                          step=".01"
                          min="0"
                          defaultValue={
                            editingService.promoPriceCents == null
                              ? ""
                              : editingService.promoPriceCents / 100
                          }
                        />
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-espresso-soft">
                        Duração (minutos)
                      </span>
                      <input
                        required
                        className="studio-field"
                        name="minutes"
                        type="number"
                        min="5"
                        max="480"
                        defaultValue={editingService.durationMinutes}
                      />
                    </label>

                    <div className="rounded-2xl border border-line bg-ivory p-4 space-y-2">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-espresso-soft">
                          Trocar foto
                        </span>
                        <input
                          type="file"
                          name="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="block w-full text-xs"
                        />
                      </label>
                      {editingService.imageUrl && (
                        <label className="inline-flex items-center gap-2 text-xs text-red-600">
                          <input type="checkbox" name="clearPhoto" />
                          Remover foto atual
                        </label>
                      )}
                    </div>

                    <label className="inline-flex items-center gap-2 text-sm text-espresso">
                      <input
                        type="checkbox"
                        name="featured"
                        defaultChecked={editingService.featured}
                      />
                      Destacar na agenda online
                    </label>

                    <div className="pt-4 border-t border-line flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingService(null)}
                        className="rounded-full border border-line px-5 py-3 text-xs font-semibold uppercase tracking-wider text-espresso hover:bg-cream transition"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="flex-1 rounded-full bg-espresso text-white py-3 text-xs font-semibold uppercase tracking-wider hover:bg-rose transition"
                      >
                        Salvar alterações
                      </button>
                    </div>
                  </form>
                </aside>
              </div>
            )}

            {tab === "content" && <ContentEditor onToast={showToast} />}
            {tab === "reviews" && <Records onToast={showToast} />}
            {tab === "users" && <Records users onToast={showToast} />}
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
                    <h2 className="font-display text-3xl">Regras da agenda</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {(
                        [
                          [
                            "slotIntervalMinutes",
                            "Intervalo da grade (min)",
                            10,
                            120,
                          ],
                          [
                            "bufferMinutes",
                            "Pausa entre clientes (min)",
                            0,
                            60,
                          ],
                          [
                            "minAdvanceHours",
                            "Antecedência mínima (h)",
                            0,
                            168,
                          ],
                          [
                            "maxBookingDaysAhead",
                            "Agenda aberta por (dias)",
                            1,
                            90,
                          ],
                          [
                            "cancellationHours",
                            "Antecedência para cancelar (h)",
                            0,
                            168,
                          ],
                        ] as const
                      ).map(([key, title, min, max]) => (
                        <label key={key} className="text-sm">
                          {title}
                          <input
                            className="studio-field"
                            type="number"
                            required
                            min={min}
                            max={max}
                            value={settings[key]}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                [key]: Number(e.target.value),
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <h2 className="font-display text-3xl">
                      Informações do estúdio
                    </h2>
                    {(
                      [
                        ["studioName", "Nome do estúdio"],
                        ["tagline", "Assinatura da marca"],
                        ["instagramHandle", "Usuário do Instagram"],
                        ["instagramUrl", "Link do Instagram"],
                        ["googleMapsUrl", "Link do Google Maps"],
                        ["googleReviewUrl", "Link de avaliações do Google"],
                        [
                          "noticeLinkUrl",
                          "Destino do aviso (#seção ou https://)",
                        ],
                        ["heroTitle", "Título da página"],
                        ["heroSubtitle", "Apresentação"],
                        ["addressLine", "Endereço"],
                        ["cityState", "Cidade e estado"],
                        ["zipCode", "CEP"],
                        ["whatsappDisplay", "Telefone exibido"],
                        [
                          "courseWhatsappDisplay",
                          "Telefone dos cursos exibido",
                        ],
                        ["pixInstructions", "Instruções do Pix"],
                        ["noticeLinkLabel", "Texto do link do aviso"],
                      ] as const
                    ).map(([key, title]) => (
                      <label className="block text-sm" key={key}>
                        {title}
                        <input
                          className="studio-field"
                          value={settings[key]}
                          onChange={(e) =>
                            setSettings({ ...settings, [key]: e.target.value })
                          }
                        />
                      </label>
                    ))}
                    <h2 className="font-display text-2xl text-espresso">
                      Aviso no topo do site
                    </h2>
                    <label className="flex items-center gap-2 text-sm text-espresso-soft">
                      <input
                        type="checkbox"
                        checked={settings.noticeEnabled}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            noticeEnabled: e.target.checked,
                          })
                        }
                      />
                      Exibir banner de aviso
                    </label>
                    <input
                      type="text"
                      value={settings.noticeText}
                      onChange={(e) =>
                        setSettings({ ...settings, noticeText: e.target.value })
                      }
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
                          setSettings({
                            ...settings,
                            whatsappPhone: e.target.value,
                          })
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
                          setSettings({
                            ...settings,
                            courseWhatsappPhone: e.target.value,
                          })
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
                        onChange={(e) =>
                          setSettings({ ...settings, pixKey: e.target.value })
                        }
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
                          setSettings({
                            ...settings,
                            pixHolderName: e.target.value,
                          })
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
                      Quando ativado, envia confirmação e lembretes automáticos
                      (24h e 2h antes). Mesmo desligado, os botões de WhatsApp
                      manual (`wa.me`) continuam funcionando.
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
                  <BusinessHoursEditor
                    initialHours={hours}
                    onToast={showToast}
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
