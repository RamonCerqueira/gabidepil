import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Clock,
  GraduationCap,
  Heart,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandMark";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { BookingWidget } from "@/components/BookingWidget";
import { CourseLeadForm } from "@/components/CourseLeadForm";
import { LandingFaq } from "@/components/LandingFaq";
import { ParallaxBand } from "@/components/ParallaxBand";
import { Reveal } from "@/components/Reveal";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { buildWhatsAppLink, DAY_NAMES_PT, formatCurrency } from "@/lib/format";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

const MARQUEE_ITEMS = [
  "Método Espanhol",
  "Clareamento Corporal & Íntimo",
  "Tratamento para Foliculite",
  "Blends Naturais",
  "Curso Epilação VIP",
  "Atendimento Individualizado",
  "Massaranduba · Salvador",
];

const SPECIALTIES = [
  {
    index: "01",
    icon: Sparkles,
    title: "Método Espanhol",
    tag: "Epilação suave",
    desc: "Cera elástica de alta qualidade aplicada em temperatura confortável, aderindo ao pelo para uma remoção mais gentil e duradoura.",
  },
  {
    index: "02",
    icon: Heart,
    title: "Clareamento",
    tag: "Corporal & Íntimo",
    desc: "Protocolos personalizados com foco em uniformizar o tom, renovar a textura da pele e devolver luminosidade com segurança.",
  },
  {
    index: "03",
    icon: Award,
    title: "Foliculite & Blends",
    tag: "Cuidado contínuo",
    desc: "Tratamentos e blends naturais desenvolvidos para acalmar, prevenir pelos encravados e prolongar a maciez da pele em casa.",
  },
  {
    index: "04",
    icon: GraduationCap,
    title: "Cursos VIP",
    tag: "Formação presencial",
    desc: "Mentoria presencial para iniciantes com prática supervisionada em modelos, certificado de conclusão e coffee break incluso.",
  },
];

const METHOD_PILLARS = [
  {
    number: "01",
    title: "Menos desconforto, mais precisão",
    desc: "Técnica pensada para reduzir a sensibilidade durante a sessão e oferecer acabamento impecável até nas áreas mais delicadas.",
  },
  {
    number: "02",
    title: "Biossegurança e materiais selecionados",
    desc: "Cada atendimento segue protocolos rigorosos de higiene, com ambiente privativo e produtos escolhidos para respeitar a sua pele.",
  },
  {
    number: "03",
    title: "Orientação pós-epilação real",
    desc: "Você sai sabendo exatamente como cuidar da pele para evitar irritações, foliculite e manter o resultado liso por muito mais tempo.",
  },
];

export default async function HomePage() {
  const { settings, hours, categories, reviews, courses } = await getPublicSiteData();

  const generalWaUrl = buildWhatsAppLink(
    settings.whatsappPhone,
    "Olá Gabi! Vim pelo site e gostaria de agendar um horário."
  );

  const courseWaUrl = buildWhatsAppLink(
    settings.courseWhatsappPhone,
    "Olá Gabi! Vim pelo site e gostaria de informações sobre o Curso Epilação VIP Iniciante."
  );

  const mainCourse = courses[0];

  const isDefaultHeroTitle =
    settings.heroTitle === "Cuidado, leveza e autoestima em cada atendimento";

  return (
    <div className="min-h-screen bg-ivory text-espresso">
      <ScrollProgressBar />
      {/* Banner dinâmico de avisos */}
      {settings.noticeEnabled && settings.noticeText && (
        <div className="bg-espresso-deep text-ivory/90 text-[11px] sm:text-xs py-2.5 px-4 text-center tracking-wide border-b border-white/10">
          <span className="inline-flex items-center gap-2 flex-wrap justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
            <span>{settings.noticeText}</span>
            {settings.noticeLinkLabel && settings.noticeLinkUrl && (
              <a
                href={settings.noticeLinkUrl}
                className="underline underline-offset-4 font-semibold text-gold hover:text-white transition"
              >
                {settings.noticeLinkLabel}
              </a>
            )}
          </span>
        </div>
      )}

      {/* Header Editorial */}
      <header className="sticky top-0 z-40 bg-ivory/88 backdrop-blur-xl border-b border-line/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <BrandLogo
              studioName={settings.studioName}
              tagline={settings.tagline}
              compact
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-wide text-espresso-soft">
            <a href="#especialidades" className="nav-link hover:text-espresso transition">
              Tratamentos
            </a>
            <a href="#metodo" className="nav-link hover:text-espresso transition">
              O Método
            </a>
            <a href="#estudio" className="nav-link hover:text-espresso transition">
              O Estúdio
            </a>
            <a href="#cursos" className="nav-link hover:text-espresso transition">
              Cursos VIP
            </a>
            <a href="#avaliacoes" className="nav-link hover:text-espresso transition">
              Avaliações
            </a>
            <a href="#contato" className="nav-link hover:text-espresso transition">
              Contato
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-soft hover:text-rose-dark transition px-3 py-2"
            >
              <MessageCircle className="w-4 h-4 text-rose" />
              WhatsApp
            </a>
            <a
              href="#agendamento"
              className="btn-sheen rounded-full bg-espresso text-ivory px-5 sm:px-6 py-2.5 text-xs sm:text-[13px] font-semibold tracking-wide hover:bg-rose-dark active:scale-[0.97] transition shadow-sm"
            >
              Agendar horário
            </a>
            <Link
              href="/admin"
              aria-label="Painel administrativo"
              title="Painel administrativo"
              className="w-9 h-9 rounded-full border border-line bg-white/70 text-espresso-soft hover:text-espresso hover:border-rose/40 hover:bg-cream active:scale-95 flex items-center justify-center transition"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Editorial Split */}
      <section className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24 px-5 sm:px-8">
        {/* Glow sutil ao fundo */}
        <div className="absolute top-0 right-0 w-[34rem] h-[34rem] rounded-full bg-rose-soft/60 blur-[110px] -translate-y-1/3 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[28rem] h-[28rem] rounded-full bg-champagne/80 blur-[100px] translate-y-1/3 -translate-x-1/4 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Coluna Editorial de Texto */}
          <div className="lg:col-span-6 space-y-7 text-center lg:text-left animate-fade-up">
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-dark">
              <span className="hidden sm:inline-block w-8 h-px bg-gold/70" />
              <span>Método Espanhol · Salvador, BA</span>
            </div>

            {isDefaultHeroTitle ? (
              <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.6rem] font-normal leading-[1.03] tracking-[-0.015em] text-espresso">
                Pele <span className="italic text-rose-dark font-light">macia</span>, leveza e
                autoestima em cada atendimento
              </h1>
            ) : (
              <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.4rem] font-normal leading-[1.04] tracking-[-0.015em] text-espresso">
                {settings.heroTitle}
              </h1>
            )}

            <p className="text-base sm:text-lg text-espresso-soft leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
              {settings.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start pt-1">
              <a
                href="#agendamento"
                className="btn-sheen group inline-flex items-center justify-center gap-2.5 rounded-full bg-espresso text-ivory px-8 py-4 text-sm font-semibold tracking-wide hover:bg-rose-dark active:scale-[0.98] transition shadow-lg shadow-espresso/10"
              >
                <Clock className="w-4 h-4" />
                Reservar horário online
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href={generalWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-sand bg-white/80 backdrop-blur text-espresso px-7 py-4 text-sm font-semibold hover:bg-cream hover:border-rose/40 active:scale-[0.98] transition"
              >
                <MessageCircle className="w-4 h-4 text-rose group-hover:scale-110 transition-transform" />
                Falar no WhatsApp
              </a>
            </div>

            {/* Métricas minimalistas com hairline */}
            <div className="grid grid-cols-3 max-w-md mx-auto lg:mx-0 pt-7 border-t border-line divide-x divide-line">
              <div className="pr-4 text-center lg:text-left">
                <p className="font-display text-3xl sm:text-4xl font-medium text-espresso leading-none">
                  +6 mil
                </p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted mt-1.5">
                  Atendimentos
                </p>
              </div>
              <div className="px-4 text-center lg:text-left">
                <p className="font-display text-3xl sm:text-4xl font-medium text-espresso leading-none flex items-center justify-center lg:justify-start gap-1">
                  5,0 <Star className="w-4 h-4 fill-gold text-gold -mt-0.5" />
                </p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted mt-1.5">
                  No Google
                </p>
              </div>
              <div className="pl-4 text-center lg:text-left">
                <p className="font-display text-3xl sm:text-4xl font-medium text-espresso leading-none">
                  4,3 mil
                </p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted mt-1.5">
                  Instagram
                </p>
              </div>
            </div>
          </div>

          {/* Coluna Fotográfica Editorial */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end animate-fade-up-delay">
            <div className="relative w-full max-w-[440px] lg:max-w-[470px]">
              {/* Moldura offset decorativa */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 translate-x-2.5 translate-y-2.5 arch-frame border border-gold/40 pointer-events-none hidden sm:block"
              />

              {/* Foto Principal em Arco */}
              <div className="group relative arch-frame overflow-hidden bg-champagne shadow-2xl shadow-espresso/15 aspect-[3/4]">
                <img
                  src="/images/hero-editorial.jpeg"
                  alt="Pele radiante e bem cuidada — Gabi Depil Salvador"
                  className="img-zoom w-full h-full object-cover object-center scale-[1.01]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 text-ivory">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-ivory/80 font-medium">
                    Experiência Boutique
                  </p>
                  <p className="font-display text-2xl sm:text-3xl italic font-normal mt-0.5 leading-tight">
                    Cuidado íntimo, seguro &amp; acolhedor
                  </p>
                </div>
              </div>

              {/* Selo flutuante minimalista */}
              <div className="editorial-card animate-float-slow rounded-2xl px-4 py-3.5 flex items-center gap-3 absolute -left-3 sm:-left-10 top-12 sm:top-16 max-w-[210px]">
                <div className="w-10 h-10 rounded-full bg-rose-soft flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-rose-dark" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-espresso">Atendimento VIP</p>
                  <p className="text-[11px] text-muted mt-0.5">Individualizado &amp; privativo</p>
                </div>
              </div>

              {/* Link flutuante Instagram */}
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-card rounded-full px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold text-espresso hover:text-rose-dark hover:scale-105 active:scale-95 transition absolute -right-2 sm:-right-6 bottom-20"
              >
                <Instagram className="w-3.5 h-3.5 text-rose" />
                @{settings.instagramHandle}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Faixa Marquee Editorial */}
      <div className="bg-espresso-deep text-ivory/85 py-4 border-y border-white/10 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-8 text-[11px] sm:text-xs uppercase tracking-[0.26em] font-medium whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold/80 inline-block" />
            </span>
          ))}
        </div>
      </div>

      {/* Especialidades / Protocolos */}
      <section id="especialidades" className="py-20 sm:py-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-14">
          <Reveal className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
                Protocolos exclusivos
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal text-espresso leading-[1.06]">
                Tratamentos pensados para a sua{" "}
                <span className="italic text-rose-dark font-light">pele e confiança</span>
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm sm:text-base text-espresso-soft leading-relaxed max-w-md lg:ml-auto">
                Da epilação delicada ao clareamento e cuidados contra foliculite, cada detalhe é
                conduzido com técnica e acolhimento.
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SPECIALTIES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 90} className="h-full">
                  <a
                    href={item.index === "04" ? "#cursos" : "#agendamento"}
                    className="group relative h-full rounded-[1.75rem] bg-white border border-line p-7 flex flex-col justify-between min-h-[290px] hover:border-rose/45 hover:shadow-xl hover:shadow-espresso/6 hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-300"
                  >
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-rose-soft/80 text-rose-dark flex items-center justify-center group-hover:bg-espresso group-hover:text-ivory group-hover:rotate-3 transition-all duration-300">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-display text-2xl italic text-sand group-hover:text-gold transition-colors">
                          {item.index}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
                          {item.tag}
                        </p>
                        <h3 className="font-display text-3xl text-espresso leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-sm text-espresso-soft leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-line/70 flex items-center justify-between text-xs font-semibold text-espresso group-hover:text-rose-dark transition">
                      <span>{item.index === "04" ? "Ver detalhes do curso" : "Agendar agora"}</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* O Método Espanhol (Split Editorial) */}
      <section
        id="metodo"
        className="py-20 sm:py-28 px-5 sm:px-8 bg-cream border-y border-line/80"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <Reveal direction="left" className="lg:col-span-5">
            <div className="relative max-w-md mx-auto">
              <div className="group arch-frame-subtle overflow-hidden bg-champagne shadow-2xl shadow-espresso/10 aspect-[3/4]">
                <img
                  src="/images/method-wax.jpg"
                  alt="Ritual do Método Espanhol — cera morna artesanal e cuidados naturais"
                  className="img-zoom w-full h-full object-cover object-center"
                />
              </div>
              <div className="editorial-card animate-float-slow rounded-2xl px-5 py-3.5 absolute -bottom-5 right-4 sm:-right-6">
                <p className="text-[10px] uppercase tracking-[0.22em] text-gold-dark font-semibold">
                  Técnica Especializada
                </p>
                <p className="font-display text-xl text-espresso font-medium">
                  Cera elástica &amp; toque suave
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={120} className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
                Por que escolher a Gabi Depil
              </p>
              <h2 className="font-display text-4xl sm:text-5xl text-espresso leading-[1.06]">
                O cuidado do{" "}
                <span className="italic text-rose-dark font-light">Método Espanhol</span> em cada
                etapa da sessão
              </h2>
              <p className="text-sm sm:text-base text-espresso-soft leading-relaxed max-w-xl">
                Mais do que remover pelos, nosso propósito é oferecer um momento de autocuidado
                tranquilo, rápido e acolhedor — mesmo para quem tem pele sensível ou faz epilação
                pela primeira vez.
              </p>
            </div>

            <div className="divide-y divide-line border-y border-line">
              {METHOD_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="group py-5 flex gap-5 sm:gap-7 items-start transition-colors hover:bg-white/40 px-2 -mx-2 rounded-xl"
                >
                  <span className="font-display text-2xl sm:text-3xl italic text-gold shrink-0 w-9 group-hover:translate-x-0.5 transition-transform">
                    {pillar.number}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl text-espresso group-hover:text-rose-dark transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-espresso-soft leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#agendamento"
                className="btn-sheen group inline-flex items-center gap-2 rounded-full bg-espresso text-ivory px-7 py-3.5 text-sm font-semibold hover:bg-rose-dark active:scale-[0.98] transition"
              >
                Agendar minha experiência
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Faixa Parallax Editorial */}
      <ParallaxBand
        imageSrc="/images/smooth-legs-bg.jpg"
        imageAlt="Cera elástica morna do Método Espanhol — Gabi Depil Salvador"
        eyebrow="Ritual de Epilação"
        title={
          <>
            Pele lisa, <span className="italic text-gold font-light">saudável</span> e sem
            pressa
          </>
        }
        subtitle="Cada detalhe — da temperatura da cera elástica à finalização calmante — foi pensado para entregar conforto, rapidez e resultado duradouro em qualquer estação."
        ctaLabel="Agendar minha sessão"
        ctaHref="#agendamento"
      />

      {/* O Estúdio (Ambiente & Acolhimento) */}
      <section id="estudio" className="py-20 sm:py-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <Reveal direction="left" className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
              Massaranduba · Salvador
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-espresso leading-[1.06]">
              Um espaço calmo, <span className="italic text-rose-dark font-light">privativo</span>{" "}
              e feito para você se sentir à vontade
            </h2>
            <p className="text-sm sm:text-base text-espresso-soft leading-relaxed">
              Localizado na R. Santos Titara, 12 — Massaranduba, o estúdio Gabi Depil une
              aconchego, pontualidade e padrão impecável de higiene para que cada atendimento seja
              leve do início ao fim.
            </p>

            <div className="rounded-2xl bg-cream border border-line p-5 flex items-start gap-3.5 hover:border-rose/35 transition">
              <MapPin className="w-5 h-5 text-rose-dark shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-espresso">{settings.addressLine}</p>
                <p className="text-muted">
                  {settings.cityState} · CEP {settings.zipCode}
                </p>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-dark hover:underline pt-1"
                >
                  Ver rota no Google Maps
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={100} className="lg:col-span-7 order-1 lg:order-2">
            <div className="group relative rounded-[2.25rem] overflow-hidden bg-champagne shadow-2xl shadow-espresso/10 aspect-[4/3]">
              <img
                src="/images/studio-atmosphere.jpg"
                alt="Ambiente aconchegante e sofisticado do estúdio Gabi Depil em Salvador"
                className="img-zoom w-full h-full object-cover object-center"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Agendamento Online */}
      <section
        id="agendamento"
        className="py-14 sm:py-16 px-5 sm:px-8 bg-champagne/65 border-y border-line"
      >
        <Reveal className="max-w-5xl mx-auto space-y-7">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
              Agenda online
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-espresso leading-[1.08]">
              Reserve seu horário em{" "}
              <span className="italic text-rose-dark font-light">poucos passos</span>
            </h2>
            <p className="text-sm text-espresso-soft leading-relaxed">
              Escolha seus serviços, confira os horários disponíveis e conclua sua reserva aqui mesmo.
            </p>
          </div>

          <BookingWidget
            categories={categories}
            whatsappPhone={settings.whatsappPhone}
            pixKey={settings.pixKey}
            pixHolderName={settings.pixHolderName}
            pixInstructions={settings.pixInstructions}
          />
        </Reveal>
      </section>

      {/* Curso Epilação VIP (Dark Luxury Editorial) */}
      {mainCourse && (
        <section
          id="cursos"
          className="relative overflow-hidden py-20 sm:py-28 px-5 sm:px-8 bg-espresso-deep text-ivory"
        >
          <div className="absolute -top-32 left-1/3 w-[36rem] h-[36rem] rounded-full bg-gold/10 blur-[140px] pointer-events-none" />
          <div className="absolute -bottom-32 right-0 w-[30rem] h-[30rem] rounded-full bg-rose/15 blur-[130px] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
            <Reveal direction="left" className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/8 border border-white/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                <GraduationCap className="w-4 h-4" />
                {mainCourse.spotsLabel || "Turmas presenciais em Salvador"}
              </div>

              <div className="space-y-3">
                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white font-normal leading-[1.06]">
                  {mainCourse.title}
                </h2>
                {mainCourse.subtitle && (
                  <p className="font-display italic text-2xl text-gold">{mainCourse.subtitle}</p>
                )}
              </div>

              <p className="text-ivory/80 text-sm sm:text-base leading-relaxed max-w-2xl">
                {mainCourse.description}
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                {mainCourse.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-3 text-sm text-ivory/90 bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3"
                  >
                    <Sparkles className="w-4 h-4 text-gold shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                {mainCourse.priceCents !== null && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-ivory/60">
                      Investimento
                    </p>
                    <p className="font-display text-3xl text-gold font-medium">
                      {formatCurrency(mainCourse.priceCents)}
                    </p>
                  </div>
                )}

                <a
                  href={courseWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-2 rounded-full bg-gold text-espresso-deep px-7 py-3.5 text-sm font-bold hover:bg-ivory active:scale-[0.98] transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Falar sobre cursos {settings.courseWhatsappDisplay}
                </a>
              </div>
            </Reveal>

            <Reveal direction="right" delay={140} className="lg:col-span-5">
              <div className="rounded-[2rem] bg-ivory text-espresso p-7 sm:p-9 shadow-2xl space-y-5">
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-dark">
                    Lista de interesse
                  </p>
                  <h3 className="font-display text-3xl text-espresso leading-tight">
                    Receber datas e valores
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Deixe seu contato que a Gabi envia os detalhes da próxima turma no WhatsApp.
                  </p>
                </div>
                <CourseLeadForm
                  courseId={mainCourse.id === "default-course" ? undefined : mainCourse.id}
                  courseTitle={mainCourse.title}
                  courseWhatsappPhone={settings.courseWhatsappPhone}
                />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Antes e Depois — Clareamento (Rosto & Axilas) */}
      <section id="resultados" className="py-20 sm:py-28 px-5 sm:px-8 bg-cream border-y border-line/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
                Resultados visíveis
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-espresso leading-[1.06]">
                Clareamento com{" "}
                <span className="italic text-rose-dark font-light">evolução real</span> na pele
              </h2>
              <p className="text-sm sm:text-base text-espresso-soft leading-relaxed">
                Arraste a lente sobre cada comparativo para observar a proposta de uniformização
                do tom, maciez e luminosidade para <strong>rosto</strong> e{" "}
                <strong>axilas</strong>.
              </p>
            </div>

            <a
              href="#agendamento"
              className="btn-sheen group self-start lg:self-auto inline-flex items-center gap-2 rounded-full bg-espresso text-ivory px-7 py-3.5 text-sm font-semibold hover:bg-rose-dark active:scale-[0.98] transition shrink-0"
            >
              Avaliar meu protocolo
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-10">
            {/* Rosto */}
            <Reveal direction="left" className="space-y-4">
              <div className="flex items-baseline justify-between gap-4 px-1">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-dark">
                    01 · Facial
                  </p>
                  <h3 className="font-display text-3xl text-espresso">Clareamento de Rosto</h3>
                </div>
                <span className="text-xs text-muted">Uniformidade &amp; viço</span>
              </div>
              <BeforeAfterSlider
                beforeSrc="/images/hero-editorial1.jpg"
                afterSrc="/images/hero-editorial1.jpg"
                beforeAlt="Rosto antes do protocolo de clareamento"
                afterAlt="Rosto depois do protocolo de clareamento"
                beforeLabel="Antes"
                afterLabel="Depois"
                imageClassName="object-[50%_20%]"
                beforeFilterClass="brightness-[0.82] contrast-[1.05] saturate-[0.80]"
                afterFilterClass="brightness-[1.07] saturate-[1.06]"
              />
            </Reveal>

            {/* Axilas */}
            <Reveal direction="right" delay={120} className="space-y-4">
              <div className="flex items-baseline justify-between gap-4 px-1">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-dark">
                    02 · Corporal
                  </p>
                  <h3 className="font-display text-3xl text-espresso">Clareamento de Axilas</h3>
                </div>
                <span className="text-xs text-muted">Pele mais lisa &amp; clara</span>
              </div>
              <BeforeAfterSlider
                beforeSrc="/images/smooth-legs-bg.jpg"
                afterSrc="/images/smooth-legs-bg.jpg"
                beforeAlt="Axilas antes do protocolo de clareamento"
                afterAlt="Axilas depois do protocolo de clareamento"
                beforeLabel="Antes"
                afterLabel="Depois"
                beforeFilterClass="brightness-[0.80] contrast-[1.05] saturate-[0.78]"
                afterFilterClass="brightness-[1.06] saturate-[1.08]"
              />
            </Reveal>
          </div>

          <p className="text-center text-xs text-muted">
            Imagens ilustrativas demonstrando a lente comparativa interativa. Quando desejar, basta
            substituir pelos arquivos reais de antes/depois de rosto e axilas em{" "}
            <code className="text-espresso">public/images/</code>.
          </p>
        </div>
      </section>

      {/* Avaliações */}
      <section id="avaliacoes" className="relative overflow-hidden py-20 sm:py-28 px-5 sm:px-8">
        {/* Foto de fundo de pernas lisas com overlay editorial suave */}
        <img
          src="/images/smooth-legs-bg.jpg"
          alt="Pernas lisas e iluminadas — resultado da epilação Gabi Depil"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-ivory/88 via-ivory/76 to-ivory/90 backdrop-blur-[1px] pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
                Histórias reais
              </p>
              <h2 className="font-display text-4xl sm:text-5xl text-espresso leading-[1.06]">
                Quem vive a experiência,{" "}
                <span className="italic text-rose-dark font-light">recomenda</span>
              </h2>
            </div>

            <div className="inline-flex items-center gap-3 rounded-full bg-cream border border-line px-5 py-2.5 self-start md:self-auto">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-gold text-gold" />
                ))}
              </div>
              <span className="text-sm font-bold text-espresso">5,0</span>
              <span className="text-xs text-muted">no Google</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {reviews.map((review, idx) => (
              <Reveal key={review.id} delay={idx * 100} className="h-full">
                <div className="h-full rounded-[1.75rem] bg-white/92 backdrop-blur-md border border-line/90 p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-md hover:shadow-xl hover:shadow-espresso/10 hover:-translate-y-1 hover:border-rose/35 transition-all duration-300">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {Array.from({ length: review.rating }).map((_, starIdx) => (
                          <Star key={starIdx} className="w-4 h-4 fill-gold text-gold" />
                        ))}
                      </div>
                      <span className="font-display text-5xl leading-none text-sand select-none">
                        &ldquo;
                      </span>
                    </div>
                    <p className="text-sm sm:text-[15px] text-espresso-soft leading-relaxed">
                      {review.comment}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-line/70 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-espresso">{review.authorName}</p>
                      <p className="text-[11px] text-muted">{review.source}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-gold-dark font-semibold">
                      Verificada
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="text-center pt-2">
            <a
              href={settings.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-7 py-3 text-sm font-semibold text-espresso hover:bg-cream hover:border-rose/40 transition"
            >
              <Star className="w-4 h-4 text-gold fill-gold" />
              Avaliar a Gabi Depil no Google
            </a>
          </div>
        </div>
      </section>

      {/* FAQ Interativo */}
      <section
        id="duvidas"
        className="py-20 sm:py-24 px-5 sm:px-8 bg-cream border-t border-line/80"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal direction="left" className="lg:col-span-5 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
              Dúvidas frequentes
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-espresso leading-[1.06]">
              Tudo o que você precisa saber antes da{" "}
              <span className="italic text-rose-dark font-light">sua sessão</span>
            </h2>
            <p className="text-sm sm:text-base text-espresso-soft leading-relaxed">
              Ficou com alguma pergunta específica sobre sua pele, preparação ou horários?
            </p>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-rose-dark hover:underline pt-1"
            >
              <MessageCircle className="w-4 h-4" />
              Tirar dúvida direta no WhatsApp
            </a>
          </Reveal>

          <Reveal direction="right" delay={100} className="lg:col-span-7">
            <LandingFaq />
          </Reveal>
        </div>
      </section>

      {/* Contato e Horários */}
      <section id="contato" className="py-20 px-5 sm:px-8 bg-ivory border-t border-line">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-7">
          <Reveal direction="left" className="rounded-[2rem] bg-cream border border-line p-8 sm:p-10 space-y-6 hover:border-rose/30 transition">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-dark">
                Canais oficiais
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-espresso">
                Onde estamos &amp; Contatos
              </h2>
            </div>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-rose-dark" />
                </div>
                <div>
                  <p className="font-semibold text-espresso">{settings.addressLine}</p>
                  <p className="text-muted">
                    {settings.cityState} · CEP {settings.zipCode}
                  </p>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-dark hover:underline mt-1"
                  >
                    Abrir rota no Google Maps
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 text-rose-dark" />
                </div>
                <div>
                  <p className="font-semibold text-espresso">
                    Atendimentos: {settings.whatsappDisplay}
                  </p>
                  <p className="text-muted">Cursos VIP: {settings.courseWhatsappDisplay}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center shrink-0">
                  <Instagram className="w-4 h-4 text-rose-dark" />
                </div>
                <div className="pt-1.5">
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-espresso hover:text-rose-dark transition"
                  >
                    @{settings.instagramHandle}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={100} className="rounded-[2rem] bg-white border border-line p-8 sm:p-10 space-y-6 hover:border-rose/30 transition">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-dark">
                Funcionamento
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-espresso">
                Horários de atendimento
              </h2>
            </div>

            <ul className="divide-y divide-line/80 text-sm">
              {hours.map((h) => (
                <li
                  key={h.dayOfWeek}
                  className="py-3 flex items-center justify-between hover:px-1.5 transition-all"
                >
                  <span className="text-espresso-soft">{DAY_NAMES_PT[h.dayOfWeek]}</span>
                  <span
                    className={`font-semibold ${h.isOpen ? "text-espresso" : "text-muted/70"}`}
                  >
                    {h.isOpen ? `${h.openTime} – ${h.closeTime}` : "Fechado"}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Footer Editorial Dark */}
      <footer className="py-12 px-5 sm:px-8 bg-espresso-deep text-ivory/80 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="font-display text-2xl tracking-[0.14em] uppercase text-gold">
              {settings.studioName}
            </p>
            <p className="text-xs text-ivory/55 mt-1">
              © {new Date().getFullYear()} · Massaranduba, Salvador - BA. Todos os direitos
              reservados.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs tracking-wide">
            <a href="#especialidades" className="hover:text-white transition">
              Tratamentos
            </a>
            <a href="#agendamento" className="hover:text-white transition">
              Agendar
            </a>
            <a href="#cursos" className="hover:text-white transition">
              Cursos VIP
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold transition"
            >
              Instagram
            </a>
          </div>
        </div>
      </footer>

      {/* Botão flutuante de WhatsApp */}
      <a
        href={generalWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="animate-pulse-soft fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-espresso text-ivory border border-gold/40 shadow-xl flex items-center justify-center hover:bg-rose-dark active:scale-95 transition hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
