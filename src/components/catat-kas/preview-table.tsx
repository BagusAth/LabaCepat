"use client";

import * as React from "react";
import { Check, Loader2, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/formatters";
import type { ParsedTransactionItem } from "@/types/api";
import type { ProductWithIngredients, TransactionType } from "@/types/database";

const CATEGORIES = ["Penjualan Menu", "Bahan Baku", "Operasional", "Utilitas", "Lainnya"];

interface PreviewTableProps {
  items: ParsedTransactionItem[];
  products: ProductWithIngredients[];
  transactionDate: string;
  onChangeDate: (date: string) => void;
  onChangeItems: (items: ParsedTransactionItem[]) => void;
  onConfirmSave: () => void;
  onClear: () => void;
  saving: boolean;
}

export function PreviewTable({
  items,
  products,
  transactionDate,
  onChangeDate,
  onChangeItems,
  onConfirmSave,
  onClear,
  saving,
}: PreviewTableProps) {
  if (items.length === 0) return null;

  const productMap = new Map(products.map((p) => [p.id, p]));

  function updateItem(index: number, patch: Partial<ParsedTransactionItem>) {
    onChangeItems(
      items.map((item, idx) => {
        if (idx !== index) return item;
        const next: ParsedTransactionItem = { ...item, ...patch };

        const qty = next.quantity > 0 ? next.quantity : 1;
        next.quantity = qty;

        if (next.type === "expense") {
          next.matched_product_id = null;
          next.estimated_profit = -Math.abs(next.amount);
        } else {
          const matched = next.matched_product_id ? productMap.get(next.matched_product_id) : undefined;
          // Jika baru memilih produk atau mengubah kuantitas pada item terhubung produk
          if (patch.matched_product_id !== undefined && matched) {
            next.amount = Math.round(qty * Number(matched.price_dinein));
            if (!next.description.trim()) {
              next.description = `Penjualan ${matched.name}`;
            }
          } else if (patch.quantity !== undefined && matched && patch.amount === undefined) {
            next.amount = Math.round(qty * Number(matched.price_dinein));
          }
          next.estimated_profit = matched
            ? Math.round(next.amount - qty * Number(matched.hpp_total))
            : Math.round(next.amount);
        }

        return next;
      })
    );
  }

  function removeItem(index: number) {
    onChangeItems(items.filter((_, idx) => idx !== index));
  }

  const totalIncome = items
    .filter((i) => i.type === "income")
    .reduce((s, i) => s + i.amount, 0);
  const totalExpense = items
    .filter((i) => i.type === "expense")
    .reduce((s, i) => s + i.amount, 0);
  const totalProfit = items.reduce((s, i) => s + i.estimated_profit, 0);
  const hasInvalidItem = items.some((i) => !i.description.trim() || i.amount <= 0);

  return (
    <Card className="space-y-4 border-emerald-200">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-brand-ink">
            Pratinjau Hasil Parsing AI ({items.length} Item)
          </h3>
          <p className="text-xs text-slate-500">
            Periksa, ubah nominal/kuantitas, atau hapus item sebelum disimpan ke buku kas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="preview-date" className="text-xs font-medium text-slate-600">
            Tanggal:
          </label>
          <input
            id="preview-date"
            type="date"
            value={transactionDate}
            onChange={(e) => onChangeDate(e.target.value)}
            className="lc-input w-auto py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Preview Cards */}
      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-control border border-slate-200 bg-brand-canvas p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-bold ${
                  item.type === "income" ? "text-status-emerald" : "text-status-rose"
                }`}
              >
                Item #{idx + 1} &middot; {item.type === "income" ? "Pemasukan" : "Pengeluaran"}
              </span>
              <div className="flex items-center gap-3">
                <span
                  className={`num-tabular text-xs font-bold ${
                    item.estimated_profit >= 0 ? "text-status-emerald" : "text-status-rose"
                  }`}
                >
                  Est. Profit: {formatRupiah(item.estimated_profit)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label={`Hapus item ${idx + 1}`}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-status-rose"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">Tipe</label>
                <select
                  value={item.type}
                  onChange={(e) =>
                    updateItem(idx, { type: e.target.value as TransactionType })
                  }
                  className="lc-input bg-brand-surface py-1.5 text-xs"
                >
                  <option value="income">Pemasukan</option>
                  <option value="expense">Pengeluaran</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Kategori
                </label>
                <select
                  value={CATEGORIES.includes(item.category) ? item.category : "Lainnya"}
                  onChange={(e) => updateItem(idx, { category: e.target.value })}
                  className="lc-input bg-brand-surface py-1.5 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Deskripsi
                </label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  className="lc-input bg-brand-surface py-1.5 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Menu HPP (Opsional)
                </label>
                <select
                  disabled={item.type === "expense"}
                  value={item.matched_product_id ?? ""}
                  onChange={(e) =>
                    updateItem(idx, {
                      matched_product_id: e.target.value || null,
                    })
                  }
                  className="lc-input bg-brand-surface py-1.5 text-xs disabled:opacity-50"
                >
                  <option value="">- Umum -</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">Qty</label>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="lc-input num-tabular bg-brand-surface py-1.5 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={1}
                  value={item.amount}
                  onChange={(e) =>
                    updateItem(idx, { amount: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="lc-input num-tabular bg-brand-surface py-1.5 text-xs font-semibold"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasInvalidItem && (
        <p className="text-xs font-medium text-status-rose">
          Setiap item wajib memiliki deskripsi dan nominal lebih dari Rp0 sebelum disimpan.
        </p>
      )}

      {/* Summary & Save */}
      <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-4 text-xs">
          <span>
            Masuk:{" "}
            <strong className="num-tabular text-status-emerald">{formatRupiah(totalIncome)}</strong>
          </span>
          <span>
            Keluar:{" "}
            <strong className="num-tabular text-status-rose">{formatRupiah(totalExpense)}</strong>
          </span>
          <span>
            Net Est. Profit:{" "}
            <strong
              className={`num-tabular ${
                totalProfit >= 0 ? "text-status-emerald" : "text-status-rose"
              }`}
            >
              {formatRupiah(totalProfit)}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onClear} className="lc-btn-secondary px-3 py-2 text-xs">
            <X className="mr-1 h-3.5 w-3.5" />
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirmSave}
            disabled={saving || hasInvalidItem}
            className="lc-btn-primary px-4 py-2 text-xs"
          >
            {saving ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="mr-1.5 h-3.5 w-3.5" />
            )}
            {saving ? "Menyimpan..." : `Konfirmasi & Simpan (${items.length})`}
          </button>
        </div>
      </div>
    </Card>
  );
}
