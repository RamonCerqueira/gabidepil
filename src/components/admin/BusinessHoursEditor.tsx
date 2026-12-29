"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { DAY_NAMES_PT } from "@/lib/format";

export interface BusinessHourItem {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breakStart: string | null;
  breakEnd: string | null;
}

export function BusinessHoursEditor({
  initialHours,
  onToast,
}: {
  initialHours: BusinessHourItem[];
  onToast: (msg: string) => void;
}) {
  const [hours, setHours] = useState<BusinessHourItem[]>(initialHours);
  const [saving, setSaving] = useState(false);

  function update(dayOfWeek: number, patch: Partial<BusinessHourItem>) {
    setHours((prev) =>
      prev.map((h) => (h.dayOfWeek === dayOfWeek ? { ...h, ...patch } : h))
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/business-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hours }),
      });
      if (res.ok) onToast("Horários de funcionamento salvos!");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="soft-card rounded-3xl p-6 space-y-4 max-w-3xl">
      <h2 className="font-display text-2xl text-espresso">Horários de funcionamento</h2>
      <div className="space-y-2.5">
        {hours.map((h) => (
          <div
            key={h.dayOfWeek}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
          >
            <label className="w-36 flex items-center gap-2 font-medium text-espresso">
              <input
                type="checkbox"
                checked={h.isOpen}
                onChange={(e) => update(h.dayOfWeek, { isOpen: e.target.checked })}
              />
              {DAY_NAMES_PT[h.dayOfWeek]}
            </label>
            {h.isOpen ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="time"
                  value={h.openTime}
                  onChange={(e) => update(h.dayOfWeek, { openTime: e.target.value })}
                  className="rounded-lg border border-line px-2 py-1"
                />
                <span>até</span>
                <input
                  type="time"
                  value={h.closeTime}
                  onChange={(e) => update(h.dayOfWeek, { closeTime: e.target.value })}
                  className="rounded-lg border border-line px-2 py-1"
                />
              </div>
            ) : (
              <span className="text-xs text-muted">Fechado</span>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="inline-flex items-center gap-1.5 rounded-full bg-espresso text-white px-6 py-2.5 text-sm font-semibold"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Salvar horários
      </button>
    </div>
  );
}
