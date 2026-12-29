"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, X } from "lucide-react";
import { BookingCategory, BookingWidget } from "./BookingWidget";

interface BookingDrawerProps {
  categories: BookingCategory[];
  whatsappPhone: string;
  address: string;
  studioName: string;
  online: boolean;
}

export function BookingDrawer({
  categories,
  whatsappPhone,
  address,
  studioName,
  online,
}: BookingDrawerProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleOpen() {
      setOpen(true);
    }

    function handleAnchorClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href="#agendamento"]');
      if (anchor) {
        e.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener("open-booking-drawer", handleOpen);
    document.addEventListener("click", handleAnchorClick);
    return () => {
      window.removeEventListener("open-booking-drawer", handleOpen);
      document.removeEventListener("click", handleAnchorClick);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const nonEmptyCategories = categories.filter((c) => c.services.length > 0);

  return (
    <>
      {/* Faixa editorial compacta na landing page */}
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="space-y-4 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
            Agenda Online
          </p>
          <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-medium tracking-[-0.03em] leading-[1.04] text-espresso">
            Reserve seu horário em poucos instantes.
          </h2>
          <p className="text-sm sm:text-base text-espresso-soft leading-relaxed max-w-lg">
            Abra a agenda lateral para escolher os serviços, conferir os horários livres em
            tempo real e registrar sua reserva sem sair desta página.
          </p>

          {nonEmptyCategories.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {nonEmptyCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setOpen(true)}
                  className="rounded-full border border-line bg-white px-4 py-1.5 text-xs font-medium text-espresso hover:border-espresso hover:bg-espresso hover:text-white active:scale-[0.97] transition-all duration-200"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group inline-flex items-center gap-3 rounded-full bg-espresso text-white px-8 py-4 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose active:scale-[0.98] transition-all duration-200 shadow-lg shadow-espresso/10"
          >
            <CalendarDays className="w-4 h-4" />
            Abrir agenda online
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          </button>
        </div>
      </div>

      {/* Gaveta lateral direita (slide-over) */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        {/* Backdrop fosco */}
        <div
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-espresso-deep/50 backdrop-blur-[3px] transition-opacity duration-300"
        />

        {/* Painel deslizante da direita */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Agenda online"
          className={`absolute top-0 right-0 h-full w-full max-w-[600px] bg-white shadow-2xl flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Barra superior da gaveta */}
          <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-line bg-white">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-rose" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-espresso">
                {studioName} · Agendamento
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar agenda"
              className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-espresso hover:border-espresso hover:bg-cream active:scale-95 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Conteúdo rolável com o BookingWidget */}
          <div className="gd-drawer-host flex-1 overflow-y-auto overscroll-contain bg-white">
            <BookingWidget
              key={online ? "online-drawer" : "offline-drawer"}
              categories={categories}
              whatsappPhone={whatsappPhone}
              address={address}
              studioName={studioName}
              online={online}
            />
          </div>
        </aside>
      </div>
    </>
  );
}
