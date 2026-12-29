import {
  ArrowRight,
  ArrowUpRight,
  Instagram,
  MapPin,
  MessageCircle,
  Star,
} from "lucide-react";
import Link from "next/link";
import { BookingWidget } from "@/components/BookingWidget";
import { CourseLeadForm } from "@/components/CourseLeadForm";
import { LandingFaq } from "@/components/LandingFaq";
import { LandingHeader } from "@/components/LandingHeader";
import { ParallaxBand } from "@/components/ParallaxBand";
import { Reveal } from "@/components/Reveal";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { buildWhatsAppLink, DAY_NAMES_PT, formatCurrency } from "@/lib/format";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

const TREATMENTS = [
  {
    index: "01",
    title: "Epilação Método Espanhol",
    tag: "Cera elástica",
    desc: "Aplicação em temperatura confortável para uma remoção suave, rápida e acabamento uniforme.",
    href: "#agendamento",
  },
  {
    index: "02",
    title: "Clareamento de Rosto",
    tag: "Facial",
    desc: "Protocolo personalizado para devolver viço, luminosidade e uniformidade ao tom da pele.",
    href: "#clareamento",
  },
  {
    index: "03",
    title: "Clareamento de Axilas",
    tag: "Corporal",
    desc: "Ativos seguros focados em renovar a textura e suavizar manchas com cuidado contínuo.",
    href: "#clareamento",
  },
  {
    index: "04",
    title: "Foliculite & Blends Naturais",
    tag: "Pós-epilação",
    desc: "Tratamentos e blends para acalmar a pele, prevenir pelos encravados e prolongar a maciez.",
    href: "#agendamento",
  },
];

export default async function HomePage() {
  const { settings, hours, categories, reviews, courses } = await getPublicSiteData();

  const generalWaUrl = buildWhatsAppLink(
    settings.whatsappPhone,
    "Olá Gabi! Vim pelo site e gostaria de tirar uma dúvida."
  );

  const courseWaUrl = buildWhatsAppLink(
    settings.courseWhatsappPhone,
    "Olá Gabi! Gostaria de informações sobre o Curso Epilação VIP Iniciante."
  );

  const mainCourse = courses[0];

  return (
    <div className="min-h-screen bg-white text-espresso">
      <ScrollProgressBar />

      {/* Notice minimalista opcional */}
      {settings.noticeEnabled && settings.noticeText && (
        <div className="bg-espresso-deep text-white/85 text-[11px] py-1.5 px-4 text-center tracking-wide">
          <span>{settings.noticeText}</span>
          {settings.noticeLinkLabel && settings.noticeLinkUrl && (
            <a
              href={settings.noticeLinkUrl}
              className="ml-2 underline underline-offset-4 text-white hover:text-gold transition-colors"
            >
              {settings.noticeLinkLabel}
            </a>
          )}
        </div>
      )}

      <LandingHeader studioName={settings.studioName} />

      {/* HERO FULL-BLEED ASSIMÉTRICO */}
      <section className="bg-white border-b border-line">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12 min-h-[calc(100svh-5rem)]">
          {/* Bloco Editorial */}
          <div className="lg:col-span-5 px-6 md:px-10 lg:px-14 py-14 lg:py-20 flex flex-col justify-between gap-12">
            <div className="space-y-7 my-auto">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                Salvador · Massaranduba
              </p>

              <h1 className="font-display text-[clamp(3.1rem,5.4vw,5.1rem)] font-normal leading-[0.98] tracking-[-0.025em] text-espresso">
                Cuidado clínico e <span className="italic">pele lisa</span> com tempo para você.
              </h1>

              <p className="text-sm sm:text-base text-espresso-soft leading-relaxed max-w-md">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <a
                  href="#agendamento"
                  className="inline-flex items-center gap-2 rounded-full bg-espresso text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose transition-colors"
                >
                  Agendar horário
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#tratamentos"
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-espresso underline underline-offset-8 decoration-line hover:decoration-espresso transition-colors"
                >
                  Ver tratamentos
                </a>
              </div>
            </div>

            {/* Métricas discretas */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-line">
              <div>
                <p className="text-lg sm:text-xl font-semibold tracking-[-0.02em] tabular-nums text-espresso">
                  +6.000
                </p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted mt-0.5">
                  Atendimentos
                </p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-semibold tracking-[-0.02em] tabular-nums text-espresso">
                  5,0 ★
                </p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted mt-0.5">
                  Google
                </p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-espresso">
                  VIP
                </p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted mt-0.5">
                  Individualizado
                </p>
              </div>
            </div>
          </div>

          {/* Fotografia Full-Bleed Limpa */}
          <div className="lg:col-span-7 relative min-h-[420px] lg:min-h-full bg-cream overflow-hidden">
            <img
              src="/images/hero-editorial.jpeg"
              alt="Gabi Depil — especialista em epilação e clareamento em Salvador"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* ÍNDICE DE TRATAMENTOS (GRID ARQUITETURAL) */}
      <section id="tratamentos" className="py-24 lg:py-32 px-6 md:px-10 lg:px-14 bg-white">
        <div className="max-w-[1440px] mx-auto space-y-14">
          <Reveal className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                Protocolos
              </p>
              <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.06] text-espresso">
                Tratamentos pensados para conforto, higiene e resultado.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm text-espresso-soft leading-relaxed max-w-md lg:ml-auto">
                Cada sessão segue biossegurança rigorosa e finalização calmante adequada ao seu
                tipo de pele.
              </p>
            </div>
          </Reveal>

          <div className="border-t border-line">
            {TREATMENTS.map((item, idx) => (
              <Reveal key={item.index} delay={idx * 60}>
                <a
                  href={item.href}
                  className="group border-b border-line py-8 md:py-10 grid md:grid-cols-12 gap-4 md:gap-8 items-center transition-colors hover:bg-ivory/70 md:px-4 md:-mx-4"
                >
                  <span className="md:col-span-1 text-xs font-medium text-muted tabular-nums">
                    {item.index}
                  </span>
                  <h3 className="md:col-span-4 font-display text-3xl sm:text-4xl font-normal text-espresso group-hover:text-rose transition-colors">
                    {item.title}
                  </h3>
                  <p className="md:col-span-5 text-sm text-espresso-soft leading-relaxed">
                    {item.desc}
                  </p>
                  <div className="md:col-span-2 flex items-center md:justify-end gap-3 text-xs uppercase tracking-[0.16em] text-muted group-hover:text-espresso transition-colors">
                    <span className="hidden xl:inline">{item.tag}</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PARALLAX SÓBRIO */}
      <ParallaxBand
        imageSrc="/images/method-wax.jpg"
        imageAlt="Cera elástica morna do Método Espanhol"
        eyebrow="Método Espanhol"
        title="Menos desconforto, acabamento duradouro."
        subtitle="Temperatura confortável, cera de alta aderência ao pelo e cuidado pós-epilação real."
        ctaLabel="Agendar sessão"
        ctaHref="#agendamento"
      />

      {/* CLAREAMENTO EDITORIAL (ROSTO & AXILAS — SEM COMPARADOR FALSO) */}
      <section
        id="clareamento"
        className="py-24 lg:py-32 px-6 md:px-10 lg:px-14 bg-ivory border-b border-line"
      >
        <div className="max-w-[1440px] mx-auto space-y-14">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                Clareamento
              </p>
              <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.06] text-espresso">
                Protocolos para rosto e axilas.
              </h2>
            </div>
            <p className="text-sm text-espresso-soft leading-relaxed max-w-md">
              Foco em uniformização do tom, luminosidade e textura mais lisa — sempre ajustado ao
              fototipo e à sensibilidade de cada pele.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-12">
            <Reveal className="group space-y-5">
              <div className="aspect-[4/3] bg-cream overflow-hidden">
                <img
                  src="/images/hero-editorial1.jpg"
                  alt="Clareamento facial — protocolo para rosto"
                  className="img-zoom w-full h-full object-cover object-[50%_20%]"
                />
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-line pt-5">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
                    01 · Facial
                  </p>
                  <h3 className="font-display text-3xl text-espresso">Clareamento de Rosto</h3>
                  <p className="text-sm text-espresso-soft leading-relaxed max-w-md">
                    Renovação suave para reduzir o aspecto opaco, melhorar o viço e uniformizar a
                    pele do rosto.
                  </p>
                </div>
                <a
                  href="#agendamento"
                  aria-label="Agendar clareamento de rosto"
                  className="shrink-0 w-10 h-10 rounded-full border border-line flex items-center justify-center text-espresso hover:bg-espresso hover:text-white hover:border-espresso transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={100} className="group space-y-5">
              <div className="aspect-[4/3] bg-cream overflow-hidden">
                <img
                  src="/images/smooth-legs-bg.jpg"
                  alt="Clareamento corporal — protocolo para axilas"
                  className="img-zoom w-full h-full object-cover object-center"
                />
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-line pt-5">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
                    02 · Corporal
                  </p>
                  <h3 className="font-display text-3xl text-espresso">Clareamento de Axilas</h3>
                  <p className="text-sm text-espresso-soft leading-relaxed max-w-md">
                    Tratamento contínuo para amenizar o escurecimento e deixar a região macia e
                    uniforme.
                  </p>
                </div>
                <a
                  href="#agendamento"
                  aria-label="Agendar clareamento de axilas"
                  className="shrink-0 w-10 h-10 rounded-full border border-line flex items-center justify-center text-espresso hover:bg-espresso hover:text-white hover:border-espresso transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* O ESTÚDIO */}
      <section className="bg-white border-b border-line">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12">
          <div className="lg:col-span-7 relative min-h-[360px] lg:min-h-[540px] bg-cream overflow-hidden">
            <img
              src="/images/studio-atmosphere.jpg"
              alt="Ambiente do estúdio Gabi Depil em Massaranduba, Salvador"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>

          <Reveal className="lg:col-span-5 px-6 md:px-10 lg:px-14 py-16 lg:py-24 flex flex-col justify-between gap-10">
            <div className="space-y-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                O Estúdio
              </p>
              <h2 className="text-[clamp(2rem,3.2vw,2.75rem)] font-medium tracking-[-0.03em] leading-[1.08] text-espresso">
                Um ambiente calmo, privativo e pontual em Massaranduba.
              </h2>
              <p className="text-sm text-espresso-soft leading-relaxed">
                Cada atendimento acontece com hora marcada em espaço reservado, preparado com
                rigor de higiene para que você fique totalmente à vontade do início ao fim.
              </p>
            </div>

            <div className="border-t border-line pt-6 space-y-2 text-sm">
              <p className="font-medium text-espresso">{settings.addressLine}</p>
              <p className="text-muted">
                {settings.cityState} · CEP {settings.zipCode}
              </p>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-espresso underline underline-offset-4 hover:text-rose transition-colors pt-2"
              >
                Abrir no Google Maps
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* AGENDA ONLINE — 3 COLUNAS ABERTAS */}
      <section
        id="agendamento"
        className="py-24 lg:py-28 px-6 md:px-10 lg:px-14 bg-cream"
      >
        <div className="max-w-[1440px] mx-auto space-y-12">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                Agenda Online
              </p>
              <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.06] text-espresso">
                Reserve seu horário direto pelo site.
              </h2>
            </div>
            <p className="text-sm text-espresso-soft leading-relaxed max-w-md">
              Escolha os serviços, veja os dias disponíveis e finalize sua reserva. Os valores
              são enviados na confirmação pelo WhatsApp.
            </p>
          </Reveal>

          <BookingWidget
            categories={categories}
            whatsappPhone={settings.whatsappPhone}
            openDays={hours.filter((h) => h.isOpen).map((h) => h.dayOfWeek)}
          />
        </div>
      </section>

      {/* CURSO EPILAÇÃO VIP (DARK EDITORIAL) */}
      {mainCourse && (
        <section
          id="cursos"
          className="py-24 lg:py-32 px-6 md:px-10 lg:px-14 bg-espresso-deep text-white"
        >
          <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12 gap-14 lg:gap-16 items-start">
            <Reveal className="lg:col-span-7 space-y-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold">
                {mainCourse.spotsLabel || "Formação Presencial"}
              </p>

              <div className="space-y-3">
                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.02] text-white">
                  {mainCourse.title}
                </h2>
                {mainCourse.subtitle && (
                  <p className="text-base text-white/65">{mainCourse.subtitle}</p>
                )}
              </div>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                {mainCourse.description}
              </p>

              <div className="grid sm:grid-cols-2 border-t border-white/15">
                {mainCourse.highlights.map((h) => (
                  <div
                    key={h}
                    className="py-4 pr-6 border-b border-white/15 text-sm text-white/85 flex items-center gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                {mainCourse.priceCents !== null && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-white/50">
                      Investimento
                    </p>
                    <p className="text-2xl font-medium text-gold tabular-nums">
                      {formatCurrency(mainCourse.priceCents)}
                    </p>
                  </div>
                )}

                <a
                  href={courseWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-white hover:text-espresso transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Falar sobre cursos {settings.courseWhatsappDisplay}
                </a>
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-5 bg-white text-espresso p-8 sm:p-10 space-y-6">
              <div className="space-y-1.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
                  Lista de interesse
                </p>
                <h3 className="font-display text-3xl text-espresso">Receber datas e valores</h3>
                <p className="text-xs text-muted leading-relaxed">
                  Deixe seu contato para receber informações da próxima turma.
                </p>
              </div>
              <CourseLeadForm
                courseId={mainCourse.id === "default-course" ? undefined : mainCourse.id}
                courseTitle={mainCourse.title}
                courseWhatsappPhone={settings.courseWhatsappPhone}
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* AVALIAÇÕES — FUNDO DE PERNAS LISAS + GRID EDITORIAL SEM CAIXAS */}
      <section
        id="avaliacoes"
        className="relative overflow-hidden py-24 lg:py-32 px-6 md:px-10 lg:px-14 bg-white border-b border-line"
      >
        <img
          src="/images/smooth-legs-bg.jpg"
          alt="Pernas lisas após epilação"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.22] pointer-events-none"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto space-y-14">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                Histórias reais
              </p>
              <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.06] text-espresso">
                Nota 5,0 no Google.
              </h2>
            </div>

            <a
              href={settings.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-espresso underline underline-offset-8 decoration-sand hover:decoration-espresso transition-colors self-start md:self-auto"
            >
              Avaliar no Google ↗
            </a>
          </Reveal>

          <div className="grid md:grid-cols-3 border-t border-line md:divide-x divide-line">
            {reviews.map((review, idx) => (
              <Reveal
                key={review.id}
                delay={idx * 80}
                className="py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-8 border-b md:border-b-0 border-line last:border-b-0"
              >
                <div className="space-y-5">
                  <div className="flex gap-1">
                    {Array.from({ length: review.rating }).map((_, starIdx) => (
                      <Star key={starIdx} className="w-3.5 h-3.5 fill-espresso text-espresso" />
                    ))}
                  </div>
                  <p className="font-display text-2xl sm:text-[1.7rem] leading-[1.35] text-espresso">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-espresso">{review.authorName}</p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted mt-0.5">
                    {review.source}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 lg:py-28 px-6 md:px-10 lg:px-14 bg-white border-b border-line">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12 gap-12">
          <Reveal className="lg:col-span-4 space-y-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
              Dúvidas frequentes
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-espresso">
              Antes da sua sessão.
            </h2>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-espresso underline underline-offset-4 hover:text-rose transition-colors pt-2"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Falar no WhatsApp
            </a>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-8">
            <LandingFaq />
          </Reveal>
        </div>
      </section>

      {/* CONTATO & HORÁRIOS */}
      <section id="contato" className="py-24 px-6 md:px-10 lg:px-14 bg-ivory">
        <div className="max-w-[1440px] mx-auto grid md:grid-cols-12 gap-12 lg:gap-16">
          <Reveal className="md:col-span-6 space-y-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
              Contato
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-espresso">
              Onde estamos &amp; canais diretos.
            </h2>

            <div className="divide-y divide-line border-t border-b border-line text-sm">
              <div className="py-4 flex items-start gap-4">
                <MapPin className="w-4 h-4 text-muted shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-espresso">{settings.addressLine}</p>
                  <p className="text-muted">
                    {settings.cityState} · CEP {settings.zipCode}
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-4">
                <MessageCircle className="w-4 h-4 text-muted shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-espresso tabular-nums">
                    Atendimentos: {settings.whatsappDisplay}
                  </p>
                  <p className="text-muted tabular-nums">
                    Cursos VIP: {settings.courseWhatsappDisplay}
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-center gap-4">
                <Instagram className="w-4 h-4 text-muted shrink-0" />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-espresso hover:text-rose transition-colors"
                >
                  @{settings.instagramHandle}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80} className="md:col-span-6 space-y-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
              Funcionamento
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-espresso">
              Horários de atendimento.
            </h2>

            <ul className="divide-y divide-line border-t border-b border-line text-sm">
              {hours.map((h) => (
                <li key={h.dayOfWeek} className="py-3.5 flex items-center justify-between">
                  <span className="text-espresso-soft">{DAY_NAMES_PT[h.dayOfWeek]}</span>
                  <span
                    className={`font-medium tabular-nums ${
                      h.isOpen ? "text-espresso" : "text-muted/60"
                    }`}
                  >
                    {h.isOpen ? `${h.openTime} – ${h.closeTime}` : "Fechado"}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* FOOTER MINIMALISTA DARK */}
      <footer className="py-16 px-6 md:px-10 lg:px-14 bg-espresso-deep text-white/75 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <p className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-[0.14em] uppercase text-white/95">
              {settings.studioName}
            </p>

            <div className="flex flex-wrap gap-7 text-[11px] uppercase tracking-[0.18em]">
              <a href="#tratamentos" className="hover:text-white transition-colors">
                Tratamentos
              </a>
              <a href="#clareamento" className="hover:text-white transition-colors">
                Clareamento
              </a>
              <a href="#agendamento" className="hover:text-white transition-colors">
                Agendar
              </a>
              <a href="#cursos" className="hover:text-white transition-colors">
                Cursos
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
            <p>
              © {new Date().getFullYear()} {settings.studioName} · Massaranduba, Salvador - BA
            </p>
            <p>Todos os direitos reservados</p>
          </div>
        </div>
      </footer>

      {/* Botão flutuante discreto de WhatsApp (apenas comunicação) */}
      <a
        href={generalWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Tirar dúvida no WhatsApp"
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-espresso text-white border border-white/15 shadow-lg flex items-center justify-center hover:bg-rose transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    </div>
  );
}
