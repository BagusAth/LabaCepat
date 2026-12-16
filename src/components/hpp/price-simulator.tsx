"use client";

import { AlertTriangle, RotateCcw, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommissionSlider } from "@/components/hpp/commission-slider";
import { formatPercent, formatRupiah } from "@/lib/formatters";
import type { MarginStatus, ProductPricingResult } from "@/lib/hpp-calculator";

interface PriceSimulatorProps {
  ingredientsCost: number;
  packagingCost: number;
  overheadCost: number;
  priceDinein: string;
  onPriceDineinChange: (val: string) => void;
  commissionPct: number;
  onCommissionChange: (val: number) => void;
  customDeliveryPrice: string | null;
  onCustomDeliveryPriceChange: (val: string | null) => void;
  isPublished: boolean;
  onIsPublishedChange: (val: boolean) => void;
  pricing: ProductPricingResult;
  isEditing: boolean;
  saving: boolean;
  canSave: boolean;
  onSave: () => void;
  onCancelEdit?: () => void;
}

function getStatusLabel(status: MarginStatus): string {
  if (status === "aman") return "Aman (>= 35%)";
  if (status === "waspada") return "Waspada (15–34%)";
  return "Bahaya (< 15%)";
}

export function PriceSimulator({
  ingredientsCost,
  packagingCost,
  overheadCost,
  priceDinein,
  onPriceDineinChange,
  commissionPct,
  onCommissionChange,
  customDeliveryPrice,
  onCustomDeliveryPriceChange,
  isPublished,
  onIsPublishedChange,
  pricing,
  isEditing,
  saving,
  canSave,
  onSave,
  onCancelEdit,
}: PriceSimulatorProps) {
  const parsedDinein = Number(priceDinein) || 0;
  const usingCustomDelivery = customDeliveryPrice !== null;
  const parsedCustomDelivery = usingCustomDelivery ? Number(customDeliveryPrice) : 0;
  const deliveryInputError =
    usingCustomDelivery &&
    (customDeliveryPrice.trim() === "" || Number.isNaN(parsedCustomDelivery) || parsedCustomDelivery <= 0)
      ? "Harga delivery harus angka > 0."
      : null;

  // Hitung potensi rugi/gerusan jika dijual dengan harga dine-in di platform delivery
  const profitIfSoldAtDineinOnDelivery =
    parsedDinein * (1 - commissionPct / 100) - pricing.hppTotal;
  const profitLeakAtDinein = Math.max(0, pricing.profitDinein - profitIfSoldAtDineinOnDelivery);

  return (
    <Card className="space-y-4 lg:sticky lg:top-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-bold text-brand-ink">Simulator Harga Multi-Channel</h2>
          <p className="text-xs text-slate-500">Kalkulasi real-time modal &amp; proteksi komisi</p>
        </div>
        <Badge status={pricing.statusDelivery}>
          Delivery: {getStatusLabel(pricing.statusDelivery)}
        </Badge>
      </div>

      {/* Ringkasan HPP */}
      <div className="space-y-1.5 rounded-control bg-brand-canvas p-3 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Total Biaya Bahan</span>
          <span className="num-tabular font-medium">{formatRupiah(ingredientsCost)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Kemasan + Overhead</span>
          <span className="num-tabular font-medium">
            {formatRupiah(packagingCost + overheadCost)}
          </span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-brand-ink">
          <span>HPP Total per Porsi</span>
          <span className="num-tabular">{formatRupiah(pricing.hppTotal)}</span>
        </div>
      </div>

      {/* Kanal Dine-in / Takeaway */}
      <div className="space-y-2 rounded-control border border-slate-200 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-brand-ink">Harga Jual Dine-in (0% Komisi)</span>
          <Badge status={pricing.statusDinein}>{getStatusLabel(pricing.statusDinein)}</Badge>
        </div>

        <div>
          <label htmlFor="price-dinein" className="mb-1 block text-[11px] font-medium text-slate-500">
            Nominal Harga Dine-in (Rp)
          </label>
          <input
            id="price-dinein"
            type="number"
            min="1"
            step="500"
            value={priceDinein}
            onChange={(e) => onPriceDineinChange(e.target.value)}
            placeholder="18000"
            className="lc-input num-tabular py-1.5 text-sm font-semibold"
          />
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-slate-600">Profit Bersih Dine-in</span>
          <span
            className={`num-tabular font-bold ${
              pricing.profitDinein > 0 ? "text-status-emerald" : "text-status-rose"
            }`}
          >
            {formatRupiah(pricing.profitDinein)} ({formatPercent(pricing.marginDineinPct)})
          </span>
        </div>
      </div>

      {/* Slider Komisi */}
      <CommissionSlider value={commissionPct} onChange={onCommissionChange} />

      {/* Kanal Online Delivery */}
      <div className="space-y-2.5 rounded-control border border-slate-200 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-brand-ink">
            Rekomendasi Harga Delivery ({commissionPct}%)
          </span>
          <span className="num-tabular text-sm font-bold text-status-emerald">
            {formatRupiah(pricing.recommendedPriceDelivery)}
          </span>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="price-delivery" className="text-[11px] font-medium text-slate-500">
              Harga Jual Delivery Aktual (Rp, bulat kelipatan Rp500)
            </label>
            {usingCustomDelivery && (
              <button
                type="button"
                onClick={() => onCustomDeliveryPriceChange(null)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-status-amber hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Pakai Rekomendasi
              </button>
            )}
          </div>
          <input
            id="price-delivery"
            type="number"
            min="1"
            step="500"
            value={usingCustomDelivery ? customDeliveryPrice : String(pricing.recommendedPriceDelivery)}
            onChange={(e) => onCustomDeliveryPriceChange(e.target.value)}
            className="lc-input num-tabular py-1.5 text-sm font-semibold"
          />
          {deliveryInputError && (
            <p className="mt-1 text-[11px] font-medium text-status-rose">{deliveryInputError}</p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-600">Profit Bersih Delivery Aktual</span>
          <span
            className={`num-tabular font-bold ${
              pricing.profitDeliveryActual > 0 ? "text-status-emerald" : "text-status-rose"
            }`}
          >
            {formatRupiah(pricing.profitDeliveryActual)} ({formatPercent(pricing.marginDeliveryPct)})
          </span>
        </div>

        {commissionPct > 0 && profitLeakAtDinein > 0 && (
          <div className="flex items-start gap-2 rounded-control border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-amber" />
            <span>
              Jika dijual sama dengan harga Dine-in ({formatRupiah(parsedDinein)}), komisi{" "}
              {commissionPct}% memangkas profit sebesar{" "}
              <strong className="num-tabular">{formatRupiah(profitLeakAtDinein)}/porsi</strong>.
            </span>
          </div>
        )}
      </div>

      {/* Publish Toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-control border border-slate-200 px-3 py-2.5 text-xs">
        <span className="font-medium text-brand-ink">Tampilkan langsung di Katalog Publik</span>
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => onIsPublishedChange(e.target.checked)}
          className="h-4 w-4 accent-status-emerald"
        />
      </label>

      {/* Actions */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave || saving}
          className="lc-btn-primary w-full"
        >
          <Save className="mr-2 h-4 w-4" />
          {saving
            ? "Menyimpan..."
            : isEditing
              ? "Perbarui Produk"
              : "Simpan Produk"}
        </button>
        {isEditing && onCancelEdit && (
          <button type="button" onClick={onCancelEdit} className="lc-btn-secondary shrink-0">
            Batal
          </button>
        )}
      </div>
    </Card>
  );
}
