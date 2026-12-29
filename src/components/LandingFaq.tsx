"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export function LandingFaq({ items }: { items: { q: string; a: string }[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="border-t border-line">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={idx} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full py-6 flex items-center justify-between gap-6 text-left group"
            >
              <span className="text-base sm:text-lg font-medium tracking-[-0.01em] text-espresso group-hover:text-rose transition-colors">
                {item.q}
              </span>
              <span className="shrink-0 text-espresso-soft group-hover:text-espresso transition-colors">
                {isOpen ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </span>
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100 pb-6"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-sm sm:text-[15px] text-espresso-soft leading-relaxed max-w-2xl">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
