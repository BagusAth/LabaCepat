"use client";

import * as React from "react";
import { Minus, Plus, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CartDrawer, type CartEntry, type CartProduct } from "@/components/katalog/cart-drawer";
import { formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface PublicStorefrontProps {
  store: {
    store_name: string;
    slug: string;
    whatsapp_number: string;
    description: string | null;
  };
  products: CartProduct[];
}

export function PublicStorefront({ store, products }: PublicStorefrontProps) {
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("Semua");
  const [cart, setCart] = React.useState<Record<string, number>>({});

  const categories = React.useMemo(() => {
    const set = new Set(products.map((p) => p.category || "Menu"));
    return ["Semua", ...Array.from(set)];
  }, [products]);

  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === "Semua" || p.category === selectedCategory;
      const matchSearch = p.name.toLowerCase().includes(search.trim().toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, search]);

  function updateQty(productId: string, delta: number) {
    setCart((prev) => {
      const nextQty = (prev[productId] ?? 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

  const cartEntries: CartEntry[] = products
    .filter((p) => (cart[p.id] ?? 0) > 0)
    .map((p) => ({
      product: p,
      quantity: cart[p.id],
    }));

  return (
    <div className="space-y-5 pb-24">
      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari menu favorit Anda..."
            className="lc-input pl-9"
          />
        </div>

        {categories.length > 2 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  selectedCategory === cat
                    ? "bg-brand-ink text-white"
                    : "border border-slate-200 bg-brand-surface text-slate-600 hover:bg-brand-subtle"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Listing */}
      {filteredProducts.length === 0 ? (
        <Card className="py-10 text-center text-sm text-slate-500">
          {products.length === 0
            ? "Belum ada menu yang dipublikasikan oleh toko ini."
            : "Menu tidak ditemukan untuk pencarian tersebut."}
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredProducts.map((product) => {
            const qty = cart[product.id] ?? 0;
            return (
              <Card key={product.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0 space-y-1">
                  <span className="inline-block rounded bg-brand-subtle px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {product.category}
                  </span>
                  <h2 className="truncate text-sm font-bold text-brand-ink">{product.name}</h2>
                  <p className="num-tabular text-sm font-bold text-status-emerald">
                    {formatRupiah(Number(product.price_dinein))}
                  </p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, 1)}
                    className="lc-btn-secondary shrink-0 px-3 py-1.5 text-xs"
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Tambah
                  </button>
                ) : (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, -1)}
                      aria-label={`Kurangi ${product.name}`}
                      className="rounded-control border border-slate-200 bg-brand-surface p-1.5 hover:bg-brand-subtle"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="num-tabular w-6 text-center text-sm font-bold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, 1)}
                      aria-label={`Tambah ${product.name}`}
                      className="rounded-control bg-brand-ink p-1.5 text-white hover:bg-slate-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <CartDrawer
        storeName={store.store_name}
        whatsappNumber={store.whatsapp_number}
        entries={cartEntries}
        onUpdateQty={updateQty}
        onClearCart={() => setCart({})}
      />
    </div>
  );
}
