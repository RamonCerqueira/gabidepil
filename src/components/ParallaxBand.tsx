"use client";

import { useEffect, useRef } from "react";

interface ParallaxBandProps {
  imageSrc: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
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
      const offset = (progress - 0.5) * 44;
      img.style.transform = `translate3d(0, ${offset}px, 0) scale(1.1)`;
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
      className="relative overflow-hidden py-28 sm:py-36 lg:py-44 px-6 md:px-10 lg:px-14 bg-espresso-deep"
    >
      <img
        ref={imgRef}
        src={imageSrc}
        alt={imageAlt}
        className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.1)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-espresso-deep/55 via-espresso-deep/30 to-espresso-deep/12 pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        <div className="max-w-lg space-y-5 text-white drop-shadow-sm">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-white/85">
            {eyebrow}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-normal leading-[1.02] tracking-[-0.015em]">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
            {subtitle}
          </p>
          {ctaLabel && ctaHref && (
            <div className="pt-2">
              <a
                href={ctaHref}
                className="inline-flex items-center rounded-full bg-white text-espresso px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-rose hover:text-white transition-colors"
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
