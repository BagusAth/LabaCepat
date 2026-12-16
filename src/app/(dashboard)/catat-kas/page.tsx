"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Trash2, Sparkles, Keyboard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { AiInputBox } from "@/components/catat-kas/ai-input-box";
import { PreviewTable } from "@/components/catat-kas/preview-table";
import { ManualTransactionForm } from "@/components/catat-kas/manual-transaction-form";
import { formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ParsedTransactionItem } from "@/types/api";
import type { ProductWithIngredients, Transaction } from "@/types/database";

function getTodayJakarta(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

export default function CatatKasPage() {
  const [activeTab, setActiveTab] = React.useState<"ai" | "manual">("ai");
  const [products, setProducts] = React.useState<ProductWithIngredients[]>([]);
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = React.useState(true);

  // AI & Preview state
  const [rawText, setRawText] = React.useState("");
  const [parsing, setParsing] = React.useState(false);
  const [parsedItems, setParsedItems] = React.useState<ParsedTransactionItem[]>([]);
  const [batchDate, setBatchDate] = React.useState(getTodayJakarta);
  const [savingBatch, setSavingBatch] = React.useState(false);
  const [fallbackNotice, setFallbackNotice] = React.useState<string | null>(null);

  // Filters & Feedback
  const [typeFilter, setTypeFilter] = React.useState<"all" | "income" | "expense">("all");
  const [startDateFilter, setStartDateFilter] = React.useState("");
  const [endDateFilter, setEndDateFilter] = React.useState("");
  const [feedback, setFeedback] = React.useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = React.useState<Transaction | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadProducts = React.useCallback(async () => {
    const res = await fetch("/api/products", { cache: "no-store" });
    const json = (await res.json()) as { success: boolean; data?: ProductWithIngredients[] };
    if (res.ok && json.success && json.data) {
      setProducts(json.data);
    }
  }, []);

  const loadTransactions = React.useCallback(
    async (filter: "all" | "income" | "expense", start: string, end: string) => {
      setLoadingTx(true);
      try {
        const params = new URLSearchParams();
        if (filter !== "all") params.set("type", filter);
        if (start) params.set("start_date", start);
        if (end) params.set("end_date", end);
        const qs = params.toString() ? `?${params.toString()}` : "";
        const res = await fetch(`/api/transactions${qs}`, { cache: "no-store" });
        const json = (await res.json()) as { success: boolean; data?: Transaction[] };
        if (res.ok && json.success && json.data) {
          setTransactions(json.data);
        }
      } finally {
        setLoadingTx(false);
      }
    },
    []
  );

  React.useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  React.useEffect(() => {
    void loadTransactions(typeFilter, startDateFilter, endDateFilter);
  }, [loadTransactions, typeFilter, startDateFilter, endDateFilter]);

  async function handleParseAi() {
    if (!rawText.trim()) return;
    setParsing(true);
    setFeedback(null);
    setFallbackNotice(null);

    try {
      const res = await fetch("/api/catat-kas/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawText.trim() }),
      });

      const json = (await res.json()) as {
        success: boolean;
        data?: { parsed_items: ParsedTransactionItem[] };
        error?: { code: string; message: string };
      };

      if (res.status === 503 || json.error?.code === "AI_FALLBACK_REQUIRED") {
        setFallbackNotice(
          json.error?.message ||
            "Panggilan AI gagal atau melewati batas 8 detik. Silakan lanjutkan via Input Manual."
        );
        setActiveTab("manual");
        return;
      }

      if (!res.ok || !json.success || !json.data) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal memproses teks transaksi.",
        });
        return;
      }

      setParsedItems(json.data.parsed_items);
    } catch {
      setFallbackNotice("Koneksi terputus saat menghubungi AI. Dialihkan ke Input Manual.");
      setActiveTab("manual");
    } finally {
      setParsing(false);
    }
  }

  async function handleConfirmBatch() {
    if (parsedItems.length === 0) return;
    setSavingBatch(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/transactions/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "ai",
          raw_input_text: rawText.trim() || null,
          items: parsedItems.map((item) => ({
            type: item.type,
            category: item.category,
            description: item.description,
            quantity: item.quantity,
            amount: item.amount,
            estimated_profit: item.estimated_profit,
            product_id: item.matched_product_id,
            transaction_date: batchDate,
          })),
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal menyimpan transaksi.",
        });
        return;
      }

      setParsedItems([]);
      setRawText("");
      setFeedback({
        type: "success",
        text: json.message ?? "Transaksi AI berhasil disimpan ke buku kas.",
      });
      await loadTransactions(typeFilter, startDateFilter, endDateFilter);
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server saat menyimpan." });
    } finally {
      setSavingBatch(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/transactions/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteTarget(null);
        await loadTransactions(typeFilter, startDateFilter, endDateFilter);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          CatatKas AI &amp; Buku Kas Harian
        </h1>
        <p className="text-sm text-slate-500">
          Rekam pemasukan dan pengeluaran tanpa formulir akuntansi rumit.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("ai")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-control px-3.5 py-2 text-xs font-semibold transition",
            activeTab === "ai"
              ? "bg-brand-ink text-white"
              : "border border-slate-200 bg-brand-surface text-slate-600 hover:bg-brand-subtle"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>CatatKas AI (Cepat)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("manual")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-control px-3.5 py-2 text-xs font-semibold transition",
            activeTab === "manual"
              ? "bg-brand-ink text-white"
              : "border border-slate-200 bg-brand-surface text-slate-600 hover:bg-brand-subtle"
          )}
        >
          <Keyboard className="h-3.5 w-3.5" />
          <span>Input Manual (Fallback)</span>
        </button>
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

      {activeTab === "ai" ? (
        <div className="space-y-4">
          <AiInputBox
            text={rawText}
            onChangeText={setRawText}
            parsing={parsing}
            onParse={() => void handleParseAi()}
          />

          <PreviewTable
            items={parsedItems}
            products={products}
            transactionDate={batchDate}
            onChangeDate={setBatchDate}
            onChangeItems={setParsedItems}
            onConfirmSave={() => void handleConfirmBatch()}
            onClear={() => setParsedItems([])}
            saving={savingBatch}
          />
        </div>
      ) : (
        <ManualTransactionForm
          products={products}
          defaultDate={getTodayJakarta()}
          fallbackNotice={fallbackNotice}
          rawTextContext={rawText}
          onSaved={(msg) => {
            setFallbackNotice(null);
            setFeedback({ type: "success", text: msg });
            void loadTransactions(typeFilter, startDateFilter, endDateFilter);
          }}
          onError={(msg) => setFeedback({ type: "error", text: msg })}
        />
      )}

      {/* Transaction Log */}
      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-brand-ink">
              Riwayat Buku Kas ({transactions.length})
            </h2>
            <p className="text-xs text-slate-500">
              Catatan arus kas aktual beserta estimasi profit bersihnya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                aria-label="Tanggal mulai"
                value={startDateFilter}
                onChange={(e) => setStartDateFilter(e.target.value)}
                className="lc-input w-auto py-1 text-xs"
              />
              <span className="text-xs text-slate-400">s/d</span>
              <input
                type="date"
                aria-label="Tanggal akhir"
                value={endDateFilter}
                onChange={(e) => setEndDateFilter(e.target.value)}
                className="lc-input w-auto py-1 text-xs"
              />
              {(startDateFilter || endDateFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setStartDateFilter("");
                    setEndDateFilter("");
                  }}
                  className="text-xs font-semibold text-status-rose hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {(["all", "income", "expense"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTypeFilter(f)}
                  className={cn(
                    "rounded-control px-3 py-1.5 text-xs font-semibold transition",
                    typeFilter === f
                      ? "bg-brand-ink text-white"
                      : "border border-slate-200 bg-brand-canvas text-slate-600 hover:bg-brand-subtle"
                  )}
                >
                  {f === "all" ? "Semua" : f === "income" ? "Pemasukan" : "Pengeluaran"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loadingTx ? (
          <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Memuat riwayat transaksi...</span>
          </div>
        ) : transactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Belum ada transaksi untuk filter ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Tanggal</th>
                  <th className="py-2.5 px-3 font-semibold">Deskripsi &amp; Kategori</th>
                  <th className="py-2.5 px-3 font-semibold">Sumber</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Nominal</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Est. Profit</th>
                  <th className="py-2.5 pl-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-brand-canvas">
                    <td className="num-tabular py-3 pr-3 text-slate-600">{tx.transaction_date}</td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-brand-ink">
                        {tx.description}{" "}
                        {tx.quantity > 1 && (
                          <span className="text-slate-400">(x{tx.quantity})</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">{tx.category}</p>
                    </td>
                    <td className="py-3 px-3">
                      <Badge status={tx.source === "ai" ? "aman" : "neutral"}>
                        {tx.source === "ai" ? "AI" : "Manual"}
                      </Badge>
                    </td>
                    <td
                      className={`num-tabular py-3 px-3 text-right font-semibold ${
                        tx.type === "income" ? "text-brand-ink" : "text-status-rose"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatRupiah(Number(tx.amount))}
                    </td>
                    <td
                      className={`num-tabular py-3 px-3 text-right font-bold ${
                        Number(tx.estimated_profit) >= 0
                          ? "text-status-emerald"
                          : "text-status-rose"
                      }`}
                    >
                      {formatRupiah(Number(tx.estimated_profit))}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tx)}
                        aria-label={`Hapus ${tx.description}`}
                        className="rounded-control border border-rose-200 px-2 py-1 text-status-rose hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Catatan Transaksi?"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Apakah Anda yakin ingin menghapus transaksi{" "}
            <strong>{deleteTarget?.description}</strong>?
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
              {deleting ? "Menghapus..." : "Ya, Hapus"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
