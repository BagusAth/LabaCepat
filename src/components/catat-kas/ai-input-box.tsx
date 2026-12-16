"use client";

import { Sparkles, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";

const EXAMPLE_PROMPTS = [
  "Beli susu UHT 4 kotak 72rb, es batu 10rb, hari ini laku Es Kopi Susu Gula Aren 12 cup",
  "Laku Matcha Latte Premium 5 cup, Lychee Tea Segar 6 cup, bayar token listrik 200rb",
  "Beli gula aren 5 kg 150rb, cup plastik 85rb, laku Croissant Butter 4 pcs",
];

interface AiInputBoxProps {
  text: string;
  onChangeText: (value: string) => void;
  parsing: boolean;
  onParse: () => void;
}

export function AiInputBox({
  text,
  onChangeText,
  parsing,
  onParse,
}: AiInputBoxProps) {
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-sm font-bold text-brand-ink">
          Catat Transaksi dengan Bahasa Santai (Gemini AI)
        </h2>
        <p className="text-xs text-slate-500">
          Ketik gabungan pemasukan dan pengeluaran harian sekaligus dalam satu kalimat. AI akan
          memisahkan item dan mencocokkan HPP menu secara otomatis.
        </p>
      </div>

      <div className="space-y-2">
        <textarea
          rows={4}
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder='Contoh: "Beli susu UHT 4 kotak 72rb, es batu 10rb, hari ini laku Es Kopi Susu Gula Aren 12 cup"'
          className="lc-input resize-y text-sm leading-relaxed"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500">Coba contoh cepat:</span>
          {EXAMPLE_PROMPTS.map((example, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangeText(example)}
              className="rounded-full border border-slate-200 bg-brand-canvas px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-brand-subtle hover:text-brand-ink"
            >
              Contoh #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-slate-500">
          Batas respons AI 8 detik &mdash; otomatis dialihkan ke Input Manual jika terjadi gangguan.
        </p>
        <button
          type="button"
          onClick={onParse}
          disabled={parsing || !text.trim()}
          className="lc-btn-demo shrink-0"
        >
          {parsing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          {parsing ? "Membedah Transaksi..." : "Uraikan Transaksi (AI)"}
        </button>
      </div>
    </Card>
  );
}
