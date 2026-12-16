/** Memformat angka menjadi string mata uang Rupiah tanpa desimal (cth: Rp18.000). */
export function formatRupiah(value: number): string {
  const rounded = Math.round(value);
  const abs = Math.abs(rounded).toLocaleString("id-ID");
  return rounded < 0 ? `-Rp${abs}` : `Rp${abs}`;
}

/** Memformat persentase margin dengan 1 angka di belakang koma (cth: 58,9%). */
export function formatPercent(value: number): string {
  return `${value.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

export interface WhatsAppCartItem {
  name: string;
  quantity: number;
  price: number;
}

/** Menyusun deep link WhatsApp checkout terstruktur sesuai format PRD bagian 1.3.C. */
export function buildWhatsAppCheckoutUrl(params: {
  whatsappNumber: string;
  storeName: string;
  items: WhatsAppCartItem[];
  customerName: string;
  notes?: string;
}): string {
  const sanitizedPhone = params.whatsappNumber.replace(/\D/g, "");
  const lines = params.items.map(
    (item) => `- ${item.name} (x${item.quantity}) = ${formatRupiah(item.quantity * item.price)}`
  );
  const grandTotal = params.items.reduce(
    (acc, item) => acc + item.quantity * item.price,
    0
  );

  const message = [
    `Halo ${params.storeName}, saya ingin memesan:`,
    ...lines,
    "",
    `Total Pembayaran: ${formatRupiah(grandTotal)}`,
    `Nama Pemesan: ${params.customerName.trim() || "-"}`,
    `Catatan: ${params.notes?.trim() || "-"}`,
    "",
    "Mohon konfirmasi ketersediaan dan instruksi pembayarannya. Terima kasih!",
  ].join("\n");

  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}
