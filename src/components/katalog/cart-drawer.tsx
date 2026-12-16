"use client";

import * as React from "react";
import { ShoppingBag, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { buildWhatsAppCheckoutUrl, formatRupiah } from "@/lib/formatters";

export interface CartProduct {
  id: string;
  name: string;
  category: string;
  price_dinein: number;
}

export interface CartEntry {
  product: CartProduct;
  quantity: number;
}

interface CartDrawerProps {
  storeName: string;
  whatsappNumber: string;
  entries: CartEntry[];
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  storeName,
  whatsappNumber,
  entries,
  onUpdateQty,
  onClearCart,
}: CartDrawerProps) {
  const [open, setOpen] = React.useState(false);
  const [customerName, setCustomerName] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const totalItems = entries.reduce((sum, e) => sum + e.quantity, 0);
  const grandTotal = entries.reduce(
    (sum, e) => sum + e.quantity * Number(e.product.price_dinein),
    0
  );

  if (totalItems === 0) return null;

  function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg("Mohon masukkan nama pemesan terlebih dahulu.");
      return;
    }

    setErrorMsg(null);
    const waUrl = buildWhatsAppCheckoutUrl({
      whatsappNumber,
      storeName,
      items: entries.map((entry) => ({
        name: entry.product.name,
        quantity: entry.quantity,
        price: Number(entry.product.price_dinein),
      })),
      customerName,
      notes,
    });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      {/* Floating Mini Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-brand-surface/95 p-3 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex flex-1 items-center justify-between rounded-card bg-status-emerald px-4 py-3 text-white shadow transition hover:bg-emerald-700"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-semibold sm:text-sm">
                {totalItems} Item &middot;{" "}
                <strong className="num-tabular">{formatRupiah(grandTotal)}</strong>
              </span>
            </div>
            <span className="text-xs font-bold sm:text-sm">Lanjut Checkout &rarr;</span>
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Ringkasan Pesanan (${totalItems} Item)`}
      >
        <form onSubmit={handleCheckout} className="space-y-4">
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {entries.map((entry) => (
              <div
                key={entry.product.id}
                className="flex items-center justify-between gap-2 rounded-control border border-slate-100 bg-brand-canvas p-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-brand-ink">{entry.product.name}</p>
                  <p className="num-tabular text-slate-500">
                    {formatRupiah(Number(entry.product.price_dinein))} x {entry.quantity} ={" "}
                    <strong className="text-brand-ink">
                      {formatRupiah(entry.quantity * Number(entry.product.price_dinein))}
                    </strong>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.product.id, -1)}
                    aria-label={`Kurangi ${entry.product.name}`}
                    className="rounded border border-slate-200 bg-brand-surface p-1 hover:bg-brand-subtle"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="num-tabular w-5 text-center font-bold">{entry.quantity}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.product.id, 1)}
                    aria-label={`Tambah ${entry.product.name}`}
                    className="rounded bg-brand-ink p-1 text-white hover:bg-slate-800"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-y border-slate-100 py-2.5 text-sm font-bold">
            <span>Total Pembayaran</span>
            <span className="num-tabular text-status-emerald">{formatRupiah(grandTotal)}</span>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="customer-name" className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Pemesan <span className="text-status-rose">*</span>
              </label>
              <input
                id="customer-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="cth: Budi Santoso"
                className="lc-input"
              />
            </div>

            <div>
              <label htmlFor="customer-notes" className="mb-1 block text-xs font-semibold text-slate-700">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="customer-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="cth: Less ice, gula dipisah, ambil jam 16.00"
                className="lc-input"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-status-rose" role="alert">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onClearCart();
                setOpen(false);
              }}
              className="inline-flex items-center gap-1 rounded-control px-2.5 py-2 text-xs font-semibold text-status-rose hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Kosongkan
            </button>

            <button type="submit" className="lc-btn-demo flex-1">
              <MessageCircle className="mr-2 h-4 w-4" />
              Pesan via WhatsApp
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
