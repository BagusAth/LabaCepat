"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getMarginStatus } from "@/lib/hpp-calculator";
import { formatPercent, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ProductWithIngredients } from "@/types/database";

interface ProductToggleCardProps {
  product: ProductWithIngredients;
  toggling: boolean;
  onTogglePublish: (product: ProductWithIngredients) => void;
}

export function ProductToggleCard({
  product,
  toggling,
  onTogglePublish,
}: ProductToggleCardProps) {
  const marginStatus = getMarginStatus(
    Number(product.margin_dinein_pct),
    Number(product.price_dinein) - Number(product.hpp_total)
  );

  return (
    <Card className="flex flex-col justify-between gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-brand-ink">{product.name}</h3>
            <span className="rounded bg-brand-subtle px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {product.category}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span>
              Harga Etalase:{" "}
              <strong className="num-tabular text-brand-ink">
                {formatRupiah(Number(product.price_dinein))}
              </strong>
            </span>
            <span>
              HPP:{" "}
              <span className="num-tabular">{formatRupiah(Number(product.hpp_total))}</span>
            </span>
          </div>
        </div>

        <Badge status={marginStatus} className="num-tabular shrink-0">
          Margin {formatPercent(Number(product.margin_dinein_pct))}
        </Badge>
      </div>

      {marginStatus === "bahaya" && (
        <div className="flex items-center gap-1.5 rounded-control border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-status-rose">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>Margin di bawah 15%. Pertimbangkan naikkan harga sebelum dipublikasikan.</span>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span
          className={cn(
            "text-xs font-semibold",
            product.is_published ? "text-status-emerald" : "text-slate-500"
          )}
        >
          {product.is_published ? "Tayang di Etalase Publik" : "Draft (Disembunyikan)"}
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={product.is_published}
          aria-label={`Toggle publikasi ${product.name}`}
          disabled={toggling}
          onClick={() => onTogglePublish(product)}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors disabled:opacity-50",
            product.is_published ? "bg-status-emerald" : "bg-slate-300"
          )}
        >
          <span
            className={cn(
              "inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform",
              product.is_published ? "translate-x-5" : "translate-x-0"
            )}
          >
            {toggling && <Loader2 className="h-3 w-3 animate-spin text-slate-500" />}
          </span>
        </button>
      </div>
    </Card>
  );
}
