import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";
import type { BatchTransactionPayload } from "@/types/api";

function getTodayJakarta(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

export async function POST(request: NextRequest) {
  try {
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const body = (await request.json()) as BatchTransactionPayload;
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return apiError("VALIDATION_ERROR", "Daftar item transaksi tidak boleh kosong.", 400);
    }

    const invalid = body.items.some(
      (item) =>
        (item.type !== "income" && item.type !== "expense") ||
        !item.description?.trim() ||
        typeof item.amount !== "number" ||
        !Number.isFinite(item.amount) ||
        item.amount <= 0
    );

    if (invalid) {
      return apiError(
        "VALIDATION_ERROR",
        "Pastikan setiap item memiliki tipe valid, deskripsi, dan nominal lebih dari 0.",
        400
      );
    }

    // Validasi agar product_id yang dikirim benar-benar milik toko ini
    const requestedProductIds = Array.from(
      new Set(
        body.items
          .map((i) => i.product_id)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      )
    );

    const validProductIds = new Set<string>();
    if (requestedProductIds.length > 0) {
      const { data: storeProducts } = await context.supabase
        .from("products")
        .select("id")
        .eq("store_id", context.store.id)
        .in("id", requestedProductIds);
      for (const p of storeProducts ?? []) {
        validProductIds.add(p.id);
      }
    }

    const today = getTodayJakarta();
    const rows = body.items.map((item) => ({
      store_id: context.store.id,
      product_id:
        item.type === "income" && item.product_id && validProductIds.has(item.product_id)
          ? item.product_id
          : null,
      type: item.type,
      category: item.category?.trim() || (item.type === "income" ? "Penjualan Menu" : "Operasional"),
      description: item.description.trim(),
      quantity: Number.isFinite(item.quantity) && item.quantity > 0 ? Math.round(item.quantity) : 1,
      amount: Math.round(item.amount),
      estimated_profit:
        item.type === "expense"
          ? -Math.abs(Math.round(item.amount))
          : Math.round(item.estimated_profit),
      source: body.source === "ai" ? "ai" : "manual",
      raw_input_text: body.raw_input_text ?? null,
      transaction_date: item.transaction_date || today,
    }));

    const { data, error } = await context.supabase
      .from("transactions")
      .insert(rows)
      .select("id");

    if (error) {
      return apiError("DATABASE_ERROR", error.message, 500);
    }

    const transactionIds = (data ?? []).map((row) => row.id);
    return apiSuccess(
      {
        inserted_count: transactionIds.length,
        transaction_ids: transactionIds,
      },
      `${transactionIds.length} transaksi berhasil dicatat ke buku kas`,
      201
    );
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal menyimpan batch transaksi.",
      500
    );
  }
}
