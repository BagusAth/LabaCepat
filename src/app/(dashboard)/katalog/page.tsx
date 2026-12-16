"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Loader2, Save, Store as StoreIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProductToggleCard } from "@/components/katalog/product-toggle-card";
import type { ProductWithIngredients, Store } from "@/types/database";

export default function KatalogPage() {
  const [store, setStore] = React.useState<Store | null>(null);
  const [products, setProducts] = React.useState<ProductWithIngredients[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Store form state
  const [storeName, setStoreName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [whatsappNumber, setWhatsappNumber] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [savingStore, setSavingStore] = React.useState(false);

  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [resStore, resProds] = await Promise.all([
        fetch("/api/store", { cache: "no-store" }),
        fetch("/api/products", { cache: "no-store" }),
      ]);
      const jsonStore = (await resStore.json()) as { success: boolean; data?: Store };
      const jsonProds = (await resProds.json()) as {
        success: boolean;
        data?: ProductWithIngredients[];
      };

      if (resStore.ok && jsonStore.success && jsonStore.data) {
        setStore(jsonStore.data);
        setStoreName(jsonStore.data.store_name);
        setSlug(jsonStore.data.slug);
        setWhatsappNumber(jsonStore.data.whatsapp_number);
        setDescription(jsonStore.data.description ?? "");
      }
      if (resProds.ok && jsonProds.success && jsonProds.data) {
        setProducts(jsonProds.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSaveStore(e: React.FormEvent) {
    e.preventDefault();
    setSavingStore(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName,
          slug,
          whatsapp_number: whatsappNumber,
          description,
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        data?: Store;
        message?: string;
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal menyimpan profil etalase.",
        });
        return;
      }

      setStore(json.data);
      setSlug(json.data.slug);
      setWhatsappNumber(json.data.whatsapp_number);
      setFeedback({ type: "success", text: json.message ?? "Profil etalase diperbarui." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan profil toko." });
    } finally {
      setSavingStore(false);
    }
  }

  async function handleTogglePublish(product: ProductWithIngredients) {
    setTogglingId(product.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: !product.is_published }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: ProductWithIngredients;
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal mengubah status publikasi menu.",
        });
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_published: json.data!.is_published } : p))
      );
    } finally {
      setTogglingId(null);
    }
  }

  const activeSlug = store?.slug || slug || "toko";
  const publicPath = `/toko/${activeSlug}`;

  async function handleCopyLink() {
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${publicPath}` : publicPath;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const publishedCount = products.filter((p) => p.is_published).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Pusat Kendali Katalog &amp; Etalase
          </h1>
          <p className="text-sm text-slate-500">
            Atur identitas toko WhatsApp dan pilih menu yang tampil di katalog publik tanpa komisi.
          </p>
        </div>

        <Link href={publicPath} target="_blank" className="lc-btn-demo px-3.5 py-2 text-xs">
          <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
          Buka Etalase Publik
        </Link>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`rounded-control border px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-status-emerald"
              : "border-rose-200 bg-rose-50 text-status-rose"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Memuat pengaturan etalase...</span>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left: Store Settings & Link Generator */}
          <div className="space-y-4 lg:col-span-5">
            <Card className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <StoreIcon className="h-4 w-4 text-status-emerald" />
                <h2 className="text-sm font-bold text-brand-ink">Tautan Etalase Mikro</h2>
              </div>

              <div className="rounded-control border border-emerald-200 bg-emerald-50/60 p-3 space-y-2">
                <p className="text-[11px] font-semibold text-status-emerald">
                  URL Etalase Siap Dibagikan (0% Potongan Komisi):
                </p>
                <div className="flex items-center justify-between gap-2 rounded-control border border-emerald-200 bg-brand-surface px-3 py-2">
                  <code className="truncate font-mono text-xs font-semibold text-brand-ink">
                    {publicPath}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-status-emerald hover:bg-emerald-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Disalin" : "Salin"}
                  </button>
                </div>
              </div>

              <form onSubmit={handleSaveStore} className="space-y-3">
                <div>
                  <label htmlFor="store-name" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Toko
                  </label>
                  <input
                    id="store-name"
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="lc-input"
                  />
                </div>

                <div>
                  <label htmlFor="store-slug" className="mb-1 block text-xs font-semibold text-slate-700">
                    Slug URL
                  </label>
                  <input
                    id="store-slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    className="lc-input font-mono text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="store-wa" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nomor WhatsApp Penerima Order
                  </label>
                  <input
                    id="store-wa"
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="6281234567890"
                    className="lc-input num-tabular"
                  />
                </div>

                <div>
                  <label htmlFor="store-desc" className="mb-1 block text-xs font-semibold text-slate-700">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    id="store-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="lc-input"
                  />
                </div>

                <button type="submit" disabled={savingStore} className="lc-btn-primary w-full">
                  {savingStore ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {savingStore ? "Menyimpan..." : "Simpan Pengaturan Toko"}
                </button>
              </form>
            </Card>
          </div>

          {/* Right: Product Visibility Toggles */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-brand-ink">
                  Visibilitas Menu ({publishedCount} dari {products.length} Tayang)
                </h2>
                <p className="text-xs text-slate-500">
                  Aktifkan sakelar agar menu langsung muncul di halaman {publicPath}.
                </p>
              </div>
              <Link href="/hpp" className="text-xs font-semibold text-brand-ink underline">
                + Tambah di /hpp
              </Link>
            </div>

            {products.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-500">
                  Belum ada menu tersimpan. Hitung HPP menu di halaman{" "}
                  <Link href="/hpp" className="font-semibold text-brand-ink underline">
                    Kalkulator HPP
                  </Link>{" "}
                  terlebih dahulu.
                </p>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {products.map((product) => (
                  <ProductToggleCard
                    key={product.id}
                    product={product}
                    toggling={togglingId === product.id}
                    onTogglePublish={(p) => void handleTogglePublish(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
