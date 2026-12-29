"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

interface LandingHeaderProps {
  studioName: string;
  hasCourses: boolean;
}

export function LandingHeader({ studioName, hasCourses }: LandingHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 h-16 transition-all duration-300 ${
        scrolled
          ? "bg-white/92 backdrop-blur-md border-b border-line"
          : "bg-white border-b border-transparent"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 h-full flex items-center justify-between gap-3">
        <Link
          href="/"
          className="font-display text-xl sm:text-2xl tracking-[0.18em] uppercase text-espresso font-medium truncate"
        >
          {studioName}
        </Link>

        <nav className="hidden lg:flex items-center gap-9 text-[12px] font-medium uppercase tracking-[0.16em] text-espresso-soft">
          <a
            href="#tratamentos"
            className="nav-link hover:text-espresso transition"
          >
            Tratamentos
          </a>
          <a
            href="#clareamento"
            className="nav-link hover:text-espresso transition"
          >
            Clareamento
          </a>
          <a
            href="#agendamento"
            className="nav-link hover:text-espresso transition"
          >
            Agendar
          </a>
          {hasCourses && (
            <a
              href="#cursos"
              className="nav-link hover:text-espresso transition"
            >
              Cursos
            </a>
          )}
          <a
            href="#contato"
            className="nav-link hover:text-espresso transition"
          >
            Contato
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#agendamento"
            className="rounded-full bg-espresso text-white px-5 py-2 text-[12px] font-medium tracking-[0.06em] hover:bg-rose transition-colors"
          >
            Agendar
          </a>
          <Link
            href="/admin"
            aria-label="Painel administrativo"
            title="Painel administrativo"
            className="w-8 h-8 rounded-full border border-line text-espresso-soft hover:text-espresso hover:border-espresso flex items-center justify-center transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
