import { GoogleGenAI, Type } from "@google/genai";
import type { ParsedTransactionItem } from "@/types/api";

export class GeminiFallbackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiFallbackError";
  }
}

export interface CatalogProductContext {
  id: string;
  name: string;
  hpp_total: number;
  price_dinein: number;
}

const SYSTEM_INSTRUCTION = `Anda adalah LabaCepat Financial Engine, asisten AI pencatat keuangan UMKM kuliner di Indonesia.
Tugas utama Anda adalah mengekstrak teks transaksi harian santai menjadi array transaksi keuangan terstruktur.

Aturan Pemrosesan Nominal Bahasa Santai:
- "k" / "rb" = kali 1.000 (contoh: 15k -> 15000, 72rb -> 72000).
- "jt" = kali 1.000.000 (contoh: 1.5jt -> 1500000).
- "ceban" = 10000, "goceng" = 5000, "pego" = 150, "seceng" = 1000.

Aturan Kategorisasi:
- Tipe "income": Penjualan produk atau penerimaan kas. Cocokkan nama menu dengan daftar katalog yang disediakan dalam konteks prompt. Bila matched_product_id ditemukan, gunakan hpp_total produk untuk menghitung estimated_profit = amount - (quantity * hpp_total). Jika nominal total tidak disebut eksplisit pada penjualan menu katalog, hitung amount = quantity * price_dinein.
- Tipe "expense": Pembelian bahan mentah, es batu, kemasan, atau beban utilitas (listrik, air). Set estimated_profit = -amount.
- Pecah setiap entitas item secara individual (jangan menggabungkan pembelian es batu dan susu ke dalam satu item).`;

const AI_TIMEOUT_MS = 8000;
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

function normalizeParsedItems(
  items: ParsedTransactionItem[],
  catalog: CatalogProductContext[]
): ParsedTransactionItem[] {
  const productMap = new Map(catalog.map((p) => [p.id, p]));

  return items.map((item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.round(item.quantity) : 1;
    const isIncome = item.type === "income";
    const matchedProduct =
      isIncome && item.matched_product_id ? productMap.get(item.matched_product_id) : undefined;

    let amount = Number.isFinite(item.amount) ? Math.max(0, Math.round(item.amount)) : 0;
    if (isIncome && matchedProduct && amount === 0) {
      amount = Math.round(qty * matchedProduct.price_dinein);
    }

    const estimatedProfit = isIncome
      ? matchedProduct
        ? Math.round(amount - qty * matchedProduct.hpp_total)
        : amount
      : -Math.abs(amount);

    const unitPrice =
      Number.isFinite(item.unit_price) && (item.unit_price ?? 0) > 0
        ? item.unit_price
        : qty > 0
          ? Math.round(amount / qty)
          : amount;

    return {
      type: isIncome ? "income" : "expense",
      category: item.category?.trim() || (isIncome ? "Penjualan Menu" : "Operasional"),
      description: item.description?.trim() || "Transaksi",
      quantity: qty,
      matched_product_id: matchedProduct ? matchedProduct.id : null,
      unit_price: unitPrice,
      amount,
      estimated_profit: estimatedProfit,
      confidence: typeof item.confidence === "number" ? item.confidence : 0.9,
    };
  });
}

/** Mengurai teks transaksi bahasa natural menggunakan Gemini API dengan batas timeout 8 detik. */
export async function parseTransactionsWithGemini(
  text: string,
  catalog: CatalogProductContext[]
): Promise<ParsedTransactionItem[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiFallbackError("GEMINI_API_KEY belum dikonfigurasi.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const catalogJson = JSON.stringify(catalog);
  const prompt = `Daftar katalog produk aktif toko:\n${catalogJson}\n\nTeks transaksi pengguna:\n"${text}"`;

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(
      () => reject(new GeminiFallbackError("AI timeout melebihi 8 detik")),
      AI_TIMEOUT_MS
    );
  });

  try {
    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              parsed_items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["income", "expense"] },
                    category: { type: Type.STRING },
                    description: { type: Type.STRING },
                    quantity: { type: Type.INTEGER },
                    matched_product_id: { type: Type.STRING, nullable: true },
                    unit_price: { type: Type.NUMBER },
                    amount: { type: Type.NUMBER },
                    estimated_profit: { type: Type.NUMBER },
                    confidence: { type: Type.NUMBER },
                  },
                  required: [
                    "type",
                    "category",
                    "description",
                    "quantity",
                    "amount",
                    "estimated_profit",
                  ],
                },
              },
            },
            required: ["parsed_items"],
          },
        },
      }),
      timeoutPromise,
    ]);

    const rawText = response.text;
    if (!rawText) {
      throw new GeminiFallbackError("Respons Gemini kosong.");
    }

    const parsed = JSON.parse(rawText) as { parsed_items?: ParsedTransactionItem[] };
    if (!Array.isArray(parsed.parsed_items) || parsed.parsed_items.length === 0) {
      throw new GeminiFallbackError("AI tidak menemukan item transaksi pada teks.");
    }

    return normalizeParsedItems(parsed.parsed_items, catalog);
  } catch (err) {
    if (err instanceof GeminiFallbackError) throw err;
    throw new GeminiFallbackError(
      err instanceof Error ? err.message : "Gagal memproses teks via Gemini AI."
    );
  }
}
