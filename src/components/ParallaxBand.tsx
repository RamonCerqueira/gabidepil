"use client";

import { useEffect, useRef } from "react";

interface ParallaxBandProps {
  imageSrc: string;
  imageAlt: string;
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function ParallaxBand({
  imageSrc,
  imageAlt,
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
}: ParallaxBandProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;

    function update() {
      const section = sectionRef.current;
      const img = imgRef.current;
      if (!section || !img) return;

      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight;
      const total = viewH + rect.height;
      const progress = Math.min(Math.max((viewH - rect.top) / total, 0), 1);
      const offset = (progress - 0.5) * 90;
      img.style.transform = `translate3d(0, ${offset}px, 0) scale(1.18)`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-28 sm:py-36 px-5 sm:px-8 bg-espresso-deep"
    >
      <img
        ref={imgRef}
        src={imageSrc}
        alt={imageAlt}
        className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.18)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-espresso-deep/57 via-espresso-deep/33 to-espresso-deep/15 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="max-w-xl space-y-5 text-ivory drop-shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            {eyebrow}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.05] text-white">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-ivory/85 leading-relaxed">
            {subtitle}
          </p>
          {ctaLabel && ctaHref && (
            <div className="pt-2">
              <a
                href={ctaHref}
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-gold text-espresso-deep px-7 py-3.5 text-sm font-bold hover:bg-ivory active:scale-[0.98] transition"
              >
                {ctaLabel}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
