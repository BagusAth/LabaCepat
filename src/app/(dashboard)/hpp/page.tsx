"use client";

import * as React from "react";
import { Plus, Pencil, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  RecipeTable,
  computeRowCost,
  getRowValidationError,
  mapPurchaseToUsageUnit,
  type RecipeRowDraft,
} from "@/components/hpp/recipe-table";
import { PriceSimulator } from "@/components/hpp/price-simulator";
import { calculateProductPricing, getMarginStatus } from "@/lib/hpp-calculator";
import { formatPercent, formatRupiah } from "@/lib/formatters";
import type { ProductWithIngredients, PurchaseUnit } from "@/types/database";

const CATEGORIES = ["Minuman", "Makanan", "Snack", "Kriya", "Lainnya"];

function createEmptyRow(): RecipeRowDraft {
  return {
    rowId: `row-${Date.now()}`,
    name: "",
    purchase_price: "",
    purchase_qty: "1",
    purchase_unit: "kg",
    usage_qty: "",
    usage_unit: "gram",
  };
}

export default function HppPage() {
  const [products, setProducts] = React.useState<ProductWithIngredients[]>([]);
  const [loadingList, setLoadingList] = React.useState(true);

  // Form state
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState("Minuman");
  const [packagingCost, setPackagingCost] = React.useState("1200");
  const [overheadCost, setOverheadCost] = React.useState("800");
  const [priceDinein, setPriceDinein] = React.useState("18000");
  const [commissionPct, setCommissionPct] = React.useState(25);
  const [customDeliveryPrice, setCustomDeliveryPrice] = React.useState<string | null>(null);
  const [isPublished, setIsPublished] = React.useState(true);
  const [rows, setRows] = React.useState<RecipeRowDraft[]>([createEmptyRow()]);

  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = React.useState<ProductWithIngredients | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadProducts = React.useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const json = (await res.json()) as {
        success: boolean;
        data?: ProductWithIngredients[];
      };
      if (res.ok && json.success && json.data) {
        setProducts(json.data);
      }
    } finally {
      setLoadingList(false);
    }
  }, []);

  React.useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("Minuman");
    setPackagingCost("1200");
    setOverheadCost("800");
    setPriceDinein("18000");
    setCommissionPct(25);
    setCustomDeliveryPrice(null);
    setIsPublished(true);
    setRows([createEmptyRow()]);
  }

  function startEdit(product: ProductWithIngredients) {
    setFeedback(null);
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category || "Minuman");
    setPackagingCost(String(product.packaging_cost));
    setOverheadCost(String(product.overhead_cost));
    setPriceDinein(String(product.price_dinein));
    setCommissionPct(Number(product.delivery_commission_pct));
    const ingSum = (product.ingredients ?? []).reduce(
      (sum, item) => sum + Number(item.cost_per_portion),
      0
    );
    const loadedPricing = calculateProductPricing({
      ingredientsCost: ingSum,
      packagingCost: Number(product.packaging_cost),
      overheadCost: Number(product.overhead_cost),
      priceDinein: Number(product.price_dinein),
      deliveryCommissionPct: Number(product.delivery_commission_pct),
    });
    setCustomDeliveryPrice(
      Number(product.price_delivery) !== loadedPricing.recommendedPriceDelivery
        ? String(product.price_delivery)
        : null
    );
    setIsPublished(product.is_published);

    if (product.ingredients && product.ingredients.length > 0) {
      setRows(
        product.ingredients.map((ing, i) => {
          const pUnit = (ing.purchase_unit as PurchaseUnit) || "kg";
          return {
            rowId: `${ing.id}-${i}`,
            name: ing.name,
            purchase_price: String(ing.purchase_price),
            purchase_qty: String(ing.purchase_qty),
            purchase_unit: pUnit,
            usage_qty: String(ing.usage_qty),
            usage_unit: mapPurchaseToUsageUnit(pUnit),
          };
        })
      );
    } else {
      setRows([createEmptyRow()]);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Real-time calculations
  const parsedPackaging = Number(packagingCost);
  const parsedOverhead = Number(overheadCost);
  const parsedDinein = Number(priceDinein);
  const parsedCustomDelivery = customDeliveryPrice !== null ? Number(customDeliveryPrice) : NaN;

  const validPackaging = !Number.isNaN(parsedPackaging) && parsedPackaging >= 0 ? parsedPackaging : 0;
  const validOverhead = !Number.isNaN(parsedOverhead) && parsedOverhead >= 0 ? parsedOverhead : 0;
  const validDinein = !Number.isNaN(parsedDinein) && parsedDinein > 0 ? parsedDinein : 0;

  const ingredientsCost = rows.reduce((sum, r) => sum + computeRowCost(r), 0);
  const pricing = calculateProductPricing({
    ingredientsCost,
    packagingCost: validPackaging,
    overheadCost: validOverhead,
    priceDinein: validDinein,
    deliveryCommissionPct: commissionPct,
    customPriceDelivery:
      customDeliveryPrice !== null &&
      customDeliveryPrice.trim() !== "" &&
      !Number.isNaN(parsedCustomDelivery) &&
      parsedCustomDelivery > 0
        ? parsedCustomDelivery
        : undefined,
  });

  const deliveryFieldError =
    customDeliveryPrice !== null &&
    (customDeliveryPrice.trim() === "" || Number.isNaN(parsedCustomDelivery) || parsedCustomDelivery <= 0)
      ? "Harga delivery harus lebih dari 0."
      : null;

  const costFieldError =
    packagingCost.trim() === "" || Number.isNaN(parsedPackaging) || parsedPackaging < 0
      ? "Biaya kemasan harus angka >= 0."
      : overheadCost.trim() === "" || Number.isNaN(parsedOverhead) || parsedOverhead < 0
        ? "Biaya overhead harus angka >= 0."
        : priceDinein.trim() === "" || Number.isNaN(parsedDinein) || parsedDinein <= 0
          ? "Harga jual Dine-in harus lebih dari 0."
          : deliveryFieldError;

  const hasInvalidRow = rows.some((r) => getRowValidationError(r) !== null);
  const canSave = Boolean(name.trim()) && !costFieldError && !hasInvalidRow;

  async function handleSave() {
    if (!canSave) {
      setFeedback({
        type: "error",
        text: costFieldError ?? "Periksa kembali nama menu dan seluruh kolom bahan baku.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload = {
      name: name.trim(),
      category,
      packaging_cost: validPackaging,
      overhead_cost: validOverhead,
      price_dinein: validDinein,
      delivery_commission_pct: commissionPct,
      price_delivery: pricing.effectivePriceDelivery,
      is_published: isPublished,
      ingredients: rows.map((r) => ({
        name: r.name.trim(),
        purchase_price: Number(r.purchase_price),
        purchase_qty: Number(r.purchase_qty),
        purchase_unit: r.purchase_unit,
        usage_qty: Number(r.usage_qty),
        usage_unit: r.usage_unit,
        cost_per_portion: computeRowCost(r),
      })),
    };

    try {
      const endpoint = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal menyimpan data produk.",
        });
        setSaving(false);
        return;
      }

      setFeedback({
        type: "success",
        text: json.message ?? "Produk berhasil disimpan.",
      });
      resetForm();
      await loadProducts();
    } catch {
      setFeedback({ type: "error", text: "Koneksi server bermasalah saat menyimpan produk." });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        if (editingId === deleteTarget.id) resetForm();
        setDeleteTarget(null);
        await loadProducts();
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Kalkulator HPP &amp; Simulator Multi-Channel
          </h1>
          <p className="text-sm text-slate-500">
            Hitung modal presisi per porsi dan kunci harga delivery agar profit bersih tetap utuh.
          </p>
        </div>
        {editingId && (
          <button type="button" onClick={resetForm} className="lc-btn-secondary px-3 py-2 text-xs">
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Buat Menu Baru
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-control border px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-status-emerald"
              : "border-rose-200 bg-rose-50 text-status-rose"
          }`}
        >
          {feedback.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Calculator Grid */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Product Info, Ingredients, Packaging & Overhead */}
        <div className="space-y-5 lg:col-span-7">
          <Card className="space-y-4">
            <h2 className="text-sm font-bold text-brand-ink">
              {editingId ? "Edit Produk & Resep" : "Identitas Menu Baru"}
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="product-name" className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Produk
                </label>
                <input
                  id="product-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="cth: Matcha Latte Premium"
                  className="lc-input"
                />
              </div>
              <div>
                <label htmlFor="product-category" className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <select
                  id="product-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="lc-input"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <RecipeTable rows={rows} onChange={setRows} />

            <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="packaging-cost" className="mb-1 block text-xs font-semibold text-slate-700">
                  Biaya Kemasan / Porsi (Rp)
                </label>
                <input
                  id="packaging-cost"
                  type="number"
                  min="0"
                  step="100"
                  value={packagingCost}
                  onChange={(e) => setPackagingCost(e.target.value)}
                  placeholder="1200"
                  className="lc-input num-tabular"
                />
                <p className="mt-1 text-[11px] text-slate-500">Cup, tutup, sedotan, stiker, kantong.</p>
              </div>
              <div>
                <label htmlFor="overhead-cost" className="mb-1 block text-xs font-semibold text-slate-700">
                  Biaya Overhead / Porsi (Rp)
                </label>
                <input
                  id="overhead-cost"
                  type="number"
                  min="0"
                  step="100"
                  value={overheadCost}
                  onChange={(e) => setOverheadCost(e.target.value)}
                  placeholder="800"
                  className="lc-input num-tabular"
                />
                <p className="mt-1 text-[11px] text-slate-500">Estimasi gas, listrik, es, air per sajian.</p>
              </div>
            </div>

            {costFieldError && (
              <p className="text-xs font-medium text-status-rose">{costFieldError}</p>
            )}
          </Card>
        </div>

        {/* Right: Sticky Price & Commission Simulator */}
        <div className="lg:col-span-5">
          <PriceSimulator
            ingredientsCost={ingredientsCost}
            packagingCost={validPackaging}
            overheadCost={validOverhead}
            priceDinein={priceDinein}
            onPriceDineinChange={setPriceDinein}
            commissionPct={commissionPct}
            onCommissionChange={(val) => {
              setCommissionPct(val);
              setCustomDeliveryPrice(null);
            }}
            customDeliveryPrice={customDeliveryPrice}
            onCustomDeliveryPriceChange={setCustomDeliveryPrice}
            isPublished={isPublished}
            onIsPublishedChange={setIsPublished}
            pricing={pricing}
            isEditing={Boolean(editingId)}
            saving={saving}
            canSave={canSave}
            onSave={() => void handleSave()}
            onCancelEdit={resetForm}
          />
        </div>
      </div>

      {/* Saved Products Master List */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-brand-ink">Daftar Menu Tersimpan ({products.length})</h2>
            <p className="text-xs text-slate-500">
              Klik Edit untuk meninjau resep bahan atau menyesuaikan harga komisi menu yang sudah ada.
            </p>
          </div>
        </div>

        {loadingList ? (
          <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Memuat daftar menu...</span>
          </div>
        ) : products.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Belum ada produk tersimpan. Mulai isi form di atas untuk menghitung HPP menu pertama Anda.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Nama Menu</th>
                  <th className="py-2.5 px-3 font-semibold">HPP Total</th>
                  <th className="py-2.5 px-3 font-semibold">Dine-in</th>
                  <th className="py-2.5 px-3 font-semibold">Delivery</th>
                  <th className="py-2.5 px-3 font-semibold">Margin Dine-in</th>
                  <th className="py-2.5 pl-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((prod) => {
                  const status = getMarginStatus(
                    Number(prod.margin_dinein_pct),
                    Number(prod.price_dinein) - Number(prod.hpp_total)
                  );
                  return (
                    <tr key={prod.id} className="hover:bg-brand-canvas">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-brand-ink">{prod.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {prod.category} &middot; {prod.ingredients?.length ?? 0} bahan
                        </p>
                      </td>
                      <td className="num-tabular py-3 px-3 font-medium">
                        {formatRupiah(Number(prod.hpp_total))}
                      </td>
                      <td className="num-tabular py-3 px-3 font-medium">
                        {formatRupiah(Number(prod.price_dinein))}
                      </td>
                      <td className="num-tabular py-3 px-3 font-medium">
                        {formatRupiah(Number(prod.price_delivery))}{" "}
                        <span className="text-[11px] text-slate-400">
                          ({Number(prod.delivery_commission_pct)}%)
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <Badge status={status} className="num-tabular">
                          {formatPercent(Number(prod.margin_dinein_pct))}
                        </Badge>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(prod)}
                            className="rounded-control border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-brand-ink hover:bg-brand-subtle"
                          >
                            <Pencil className="mr-1 inline h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            aria-label={`Hapus ${prod.name}`}
                            className="rounded-control border border-rose-200 px-2 py-1 text-status-rose hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Produk?"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.name}</strong> beserta seluruh
            rincian resep bahannya? Tindakan ini tidak dapat dibatalkan.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="lc-btn-secondary text-xs"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => void confirmDelete()}
              disabled={deleting}
              className="lc-btn-danger text-xs"
            >
              {deleting ? "Menghapus..." : "Ya, Hapus Produk"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
