"use client";

import * as React from "react";
import { AlertTriangle, Loader2, PlusCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/formatters";
import type { ProductWithIngredients, TransactionType } from "@/types/database";

const INCOME_CATEGORIES = ["Penjualan Menu", "Penerimaan Lain"];
const EXPENSE_CATEGORIES = ["Bahan Baku", "Operasional", "Utilitas", "Kemasan", "Lainnya"];

interface ManualTransactionFormProps {
  products: ProductWithIngredients[];
  defaultDate: string;
  fallbackNotice: string | null;
  rawTextContext: string;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

export function ManualTransactionForm({
  products,
  defaultDate,
  fallbackNotice,
  rawTextContext,
  onSaved,
  onError,
}: ManualTransactionFormProps) {
  const [type, setType] = React.useState<TransactionType>("income");
  const [productId, setProductId] = React.useState("");
  const [category, setCategory] = React.useState("Penjualan Menu");
  const [description, setDescription] = React.useState("");
  const [quantity, setQuantity] = React.useState("1");
  const [amount, setAmount] = React.useState("");
  const [transactionDate, setTransactionDate] = React.useState(defaultDate);
  const [saving, setSaving] = React.useState(false);

  const selectedProduct = products.find((p) => p.id === productId);

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    if (nextType === "expense") {
      setProductId("");
      setCategory("Bahan Baku");
    } else {
      setCategory("Penjualan Menu");
    }
  }

  function handleProductSelect(nextId: string) {
    setProductId(nextId);
    const found = products.find((p) => p.id === nextId);
    if (found) {
      const qty = Math.max(1, Number(quantity) || 1);
      setDescription(`Penjualan ${found.name}`);
      setCategory("Penjualan Menu");
      setAmount(String(Math.round(qty * Number(found.price_dinein))));
    }
  }

  function handleQuantityChange(val: string) {
    setQuantity(val);
    const qty = Number(val);
    if (selectedProduct && !Number.isNaN(qty) && qty > 0) {
      setAmount(String(Math.round(qty * Number(selectedProduct.price_dinein))));
    }
  }

  const parsedQty = Math.max(1, Math.round(Number(quantity) || 1));
  const parsedAmount = Number(amount) || 0;
  const estimatedProfit =
    type === "expense"
      ? -Math.abs(parsedAmount)
      : selectedProduct
        ? Math.round(parsedAmount - parsedQty * Number(selectedProduct.hpp_total))
        : parsedAmount;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim() || parsedAmount <= 0) {
      onError("Deskripsi dan nominal (> 0) wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/transactions/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "manual",
          raw_input_text: rawTextContext || null,
          items: [
            {
              type,
              category,
              description: description.trim(),
              quantity: parsedQty,
              amount: parsedAmount,
              estimated_profit: estimatedProfit,
              product_id: type === "income" && productId ? productId : null,
              transaction_date: transactionDate,
            },
          ],
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        onError(json.error?.message ?? "Gagal menyimpan transaksi manual.");
        setSaving(false);
        return;
      }

      setProductId("");
      setDescription("");
      setQuantity("1");
      setAmount("");
      onSaved(json.message ?? "Transaksi manual berhasil dicatat.");
    } catch {
      onError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  const categoryOptions = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <Card className="space-y-4">
      {fallbackNotice && (
        <div
          role="alert"
          className="space-y-1.5 rounded-control border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-amber" />
            <span>Mode Fallback Manual Aktif</span>
          </div>
          <p>{fallbackNotice}</p>
          {rawTextContext && (
            <p className="rounded border border-amber-200 bg-brand-surface px-2.5 py-1.5 text-[11px] text-slate-700">
              <strong>Catatan Anda:</strong> {rawTextContext}
            </p>
          )}
        </div>
      )}

      <div>
        <h2 className="text-sm font-bold text-brand-ink">Input Transaksi Manual</h2>
        <p className="text-xs text-slate-500">
          Catat pemasukan atau pengeluaran secara langsung; pilih menu untuk hitung profit HPP otomatis.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="manual-type" className="mb-1 block text-xs font-semibold text-slate-700">
              Tipe Transaksi
            </label>
            <select
              id="manual-type"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as TransactionType)}
              className="lc-input"
            >
              <option value="income">Pemasukan (Income)</option>
              <option value="expense">Pengeluaran (Expense)</option>
            </select>
          </div>

          <div>
            <label htmlFor="manual-category" className="mb-1 block text-xs font-semibold text-slate-700">
              Kategori
            </label>
            <select
              id="manual-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="lc-input"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="manual-date" className="mb-1 block text-xs font-semibold text-slate-700">
              Tanggal
            </label>
            <input
              id="manual-date"
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="lc-input"
            />
          </div>
        </div>

        {type === "income" && (
          <div>
            <label htmlFor="manual-product" className="mb-1 block text-xs font-semibold text-slate-700">
              Cocokkan Menu Katalog (Opsional &mdash; hitung laba HPP otomatis)
            </label>
            <select
              id="manual-product"
              value={productId}
              onChange={(e) => handleProductSelect(e.target.value)}
              className="lc-input"
            >
              <option value="">-- Pemasukan Umum (Tanpa Menu) --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Dine-in {formatRupiah(Number(p.price_dinein))} | HPP{" "}
                  {formatRupiah(Number(p.hpp_total))})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label htmlFor="manual-desc" className="mb-1 block text-xs font-semibold text-slate-700">
              Deskripsi Transaksi
            </label>
            <input
              id="manual-desc"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                type === "income" ? "cth: Penjualan Es Kopi Susu" : "cth: Beli Susu Fresh Milk 4L"
              }
              className="lc-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="manual-qty" className="mb-1 block text-xs font-semibold text-slate-700">
              Qty
            </label>
            <input
              id="manual-qty"
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="lc-input num-tabular"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="manual-amount" className="mb-1 block text-xs font-semibold text-slate-700">
              Nominal Total (Rp)
            </label>
            <input
              id="manual-amount"
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="72000"
              className="lc-input num-tabular font-semibold"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600">
            Estimasi Dampak Profit:{" "}
            <strong
              className={`num-tabular ${
                estimatedProfit >= 0 ? "text-status-emerald" : "text-status-rose"
              }`}
            >
              {formatRupiah(estimatedProfit)}
            </strong>
          </span>

          <button type="submit" disabled={saving} className="lc-btn-primary">
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <PlusCircle className="mr-2 h-4 w-4" />
            )}
            {saving ? "Menyimpan..." : "Simpan ke Buku Kas"}
          </button>
        </div>
      </form>
    </Card>
  );
}
