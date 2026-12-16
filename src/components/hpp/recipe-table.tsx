"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { calculateIngredientCostPerPortion } from "@/lib/hpp-calculator";
import { formatRupiah } from "@/lib/formatters";
import type { PurchaseUnit, UsageUnit } from "@/types/database";

export interface RecipeRowDraft {
  rowId: string;
  name: string;
  purchase_price: string;
  purchase_qty: string;
  purchase_unit: PurchaseUnit;
  usage_qty: string;
  usage_unit: UsageUnit;
}

const PURCHASE_UNITS: PurchaseUnit[] = ["kg", "gram", "liter", "ml", "pcs", "butir", "pack"];

export function mapPurchaseToUsageUnit(unit: PurchaseUnit): UsageUnit {
  if (unit === "kg" || unit === "gram") return "gram";
  if (unit === "liter" || unit === "ml") return "ml";
  return "pcs";
}

export function getRowValidationError(row: RecipeRowDraft): string | null {
  const price = Number(row.purchase_price);
  const pQty = Number(row.purchase_qty);
  const uQty = Number(row.usage_qty);

  if (!row.name.trim()) return "Nama bahan wajib diisi.";
  if (row.purchase_price.trim() === "" || Number.isNaN(price) || price < 0) {
    return "Harga beli harus angka >= 0.";
  }
  if (row.purchase_qty.trim() === "" || Number.isNaN(pQty) || pQty <= 0) {
    return "Jumlah beli harus > 0.";
  }
  if (row.usage_qty.trim() === "" || Number.isNaN(uQty) || uQty < 0) {
    return "Takaran pakai harus angka >= 0.";
  }
  return null;
}

export function computeRowCost(row: RecipeRowDraft): number {
  const price = Number(row.purchase_price);
  const pQty = Number(row.purchase_qty);
  const uQty = Number(row.usage_qty);
  if (Number.isNaN(price) || Number.isNaN(pQty) || Number.isNaN(uQty)) return 0;

  return calculateIngredientCostPerPortion({
    purchasePrice: price,
    purchaseQty: pQty,
    purchaseUnit: row.purchase_unit,
    usageQty: uQty,
    usageUnit: row.usage_unit,
  });
}

interface RecipeTableProps {
  rows: RecipeRowDraft[];
  onChange: (rows: RecipeRowDraft[]) => void;
}

export function RecipeTable({ rows, onChange }: RecipeTableProps) {
  function updateRow(rowId: string, patch: Partial<RecipeRowDraft>) {
    onChange(
      rows.map((row) => {
        if (row.rowId !== rowId) return row;
        const next = { ...row, ...patch };
        if (patch.purchase_unit) {
          next.usage_unit = mapPurchaseToUsageUnit(patch.purchase_unit);
        }
        return next;
      })
    );
  }

  function addRow() {
    onChange([
      ...rows,
      {
        rowId: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: "",
        purchase_price: "",
        purchase_qty: "1",
        purchase_unit: "kg",
        usage_qty: "",
        usage_unit: "gram",
      },
    ]);
  }

  function removeRow(rowId: string) {
    if (rows.length <= 1) return;
    onChange(rows.filter((row) => row.rowId !== rowId));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-brand-ink">Komposisi Bahan Baku</h3>
          <p className="text-xs text-slate-500">
            Konversi otomatis satuan grosir (kg/liter) ke takaran sajian (gram/ml/pcs).
          </p>
        </div>
        <button type="button" onClick={addRow} className="lc-btn-secondary px-3 py-1.5 text-xs">
          <Plus className="mr-1 h-3.5 w-3.5" />
          Tambah Bahan
        </button>
      </div>

      <div className="space-y-3">
        {rows.map((row, idx) => {
          const rowError = getRowValidationError(row);
          const costPerPortion = computeRowCost(row);

          return (
            <div
              key={row.rowId}
              className="rounded-control border border-slate-200 bg-brand-canvas p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">Bahan #{idx + 1}</span>
                <div className="flex items-center gap-3">
                  <span className="num-tabular text-xs font-bold text-brand-ink">
                    Biaya/Porsi: {formatRupiah(costPerPortion)}
                  </span>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(row.rowId)}
                      aria-label={`Hapus bahan ${idx + 1}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-status-rose"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Nama Bahan
                  </label>
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateRow(row.rowId, { name: e.target.value })}
                    placeholder="cth: Bubuk Matcha"
                    className="lc-input bg-brand-surface py-1.5 text-xs"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Harga Beli (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={row.purchase_price}
                    onChange={(e) => updateRow(row.rowId, { purchase_price: e.target.value })}
                    placeholder="95000"
                    className="lc-input num-tabular bg-brand-surface py-1.5 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:col-span-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Jml Beli
                    </label>
                    <input
                      type="number"
                      min="0.001"
                      step="any"
                      value={row.purchase_qty}
                      onChange={(e) => updateRow(row.rowId, { purchase_qty: e.target.value })}
                      placeholder="1"
                      className="lc-input num-tabular bg-brand-surface py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Satuan
                    </label>
                    <select
                      value={row.purchase_unit}
                      onChange={(e) =>
                        updateRow(row.rowId, {
                          purchase_unit: e.target.value as PurchaseUnit,
                        })
                      }
                      className="lc-input bg-brand-surface py-1.5 text-xs"
                    >
                      {PURCHASE_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Pakai ({row.usage_unit})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={row.usage_qty}
                    onChange={(e) => updateRow(row.rowId, { usage_qty: e.target.value })}
                    placeholder="15"
                    className="lc-input num-tabular bg-brand-surface py-1.5 text-xs"
                  />
                </div>
              </div>

              {rowError && (
                <p className="text-[11px] font-medium text-status-rose">{rowError}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
