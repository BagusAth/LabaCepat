"use client";

import { cn } from "@/lib/utils";

interface CommissionSliderProps {
  value: number;
  onChange: (value: number) => void;
}

const PRESETS = [0, 20, 25, 30, 35];

export function CommissionSlider({ value, onChange }: CommissionSliderProps) {
  return (
    <div className="space-y-2.5 rounded-control border border-amber-200 bg-amber-50/50 p-3">
      <div className="flex items-center justify-between">
        <label htmlFor="commission-slider" className="text-xs font-semibold text-brand-ink">
          Simulasi Komisi Aplikasi Delivery
        </label>
        <span className="num-tabular rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-status-amber">
          {value}%
        </span>
      </div>

      <input
        id="commission-slider"
        type="range"
        min={0}
        max={35}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-status-amber"
      />

      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11px] text-slate-500">Pilih cepat:</span>
        <div className="flex flex-wrap gap-1">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={cn(
                "num-tabular rounded px-2 py-0.5 text-[11px] font-semibold transition",
                value === preset
                  ? "bg-status-amber text-white"
                  : "border border-amber-200 bg-brand-surface text-slate-600 hover:bg-amber-100"
              )}
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
