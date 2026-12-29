"use client";

import { useCallback, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeFilterClass?: string;
  afterFilterClass?: string;
  imageClassName?: string;
  initialPosition?: number;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeAlt = "Pele antes do protocolo de clareamento",
  afterAlt = "Pele depois do protocolo de clareamento",
  beforeLabel = "Antes",
  afterLabel = "Depois",
  beforeFilterClass = "",
  afterFilterClass = "",
  imageClassName = "object-center",
  initialPosition = 50,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(Math.max(raw, 4), 96);
    setPosition(clamped);
  }, []);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 4));
    }
  }

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Comparador antes e depois de clareamento"
      aria-valuemin={4}
      aria-valuemax={96}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-[2rem] overflow-hidden bg-champagne shadow-2xl shadow-espresso/12 select-none touch-none cursor-ew-resize group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {/* Camada Depois (base) */}
      <img
        src={afterSrc}
        alt={afterAlt}
        draggable={false}
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${imageClassName} ${afterFilterClass}`}
      />

      {/* Camada Antes (recortada pelo clip-path) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeAlt}
          draggable={false}
          className={`w-full h-full object-cover ${imageClassName} ${beforeFilterClass}`}
        />
        <div className="absolute inset-0 bg-espresso/12 mix-blend-multiply" />
      </div>

      {/* Labels minimalistas */}
      <span
        className={`pointer-events-none absolute top-4 left-4 z-10 rounded-full bg-espresso-deep/75 backdrop-blur-md text-ivory text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] px-3.5 py-1.5 border border-white/15 transition-opacity duration-200 ${
          position < 18 ? "opacity-0" : "opacity-100"
        }`}
      >
        {beforeLabel}
      </span>
      <span
        className={`pointer-events-none absolute top-4 right-4 z-10 rounded-full bg-ivory/92 backdrop-blur-md text-espresso text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] px-3.5 py-1.5 border border-gold/40 shadow-sm transition-opacity duration-200 ${
          position > 82 ? "opacity-0" : "opacity-100"
        }`}
      >
        {afterLabel}
      </span>

      {/* Linha divisória + Lente interativa */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 flex items-center justify-center"
        style={{ left: `${position}%`, transform: "translateX(-50%)" }}
      >
        <div className="h-full w-[2px] bg-white/95 shadow-[0_0_16px_rgba(38,27,28,0.45)]" />
        <div
          className={`absolute w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-ivory/95 backdrop-blur-md border-2 border-gold shadow-xl flex items-center justify-center text-espresso transition-transform duration-150 ${
            dragging ? "scale-110" : "group-hover:scale-105"
          }`}
        >
          <MoveHorizontal className="w-5 h-5 text-rose-dark" />
        </div>
      </div>

      {/* Dica discreta na base */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-espresso-deep/65 backdrop-blur-md text-ivory/90 text-[10px] sm:text-[11px] tracking-wide px-4 py-1.5 border border-white/10 whitespace-nowrap">
        Arraste a lente para comparar
      </div>
    </div>
  );
}
