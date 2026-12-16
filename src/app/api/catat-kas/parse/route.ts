import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";
import { GeminiFallbackError, parseTransactionsWithGemini } from "@/lib/gemini";

export const maxDuration = 15;

export async function POST(request: NextRequest) {
  try {
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const body = (await request.json()) as { text?: string };
    const text = body.text?.trim();
    if (!text) {
      return apiError("VALIDATION_ERROR", "Teks catatan transaksi tidak boleh kosong.", 400);
    }

    const { data: products } = await context.supabase
      .from("products")
      .select("id, name, hpp_total, price_dinein")
      .eq("store_id", context.store.id);

    const parsedItems = await parseTransactionsWithGemini(
      text,
      (products ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        hpp_total: Number(p.hpp_total),
        price_dinein: Number(p.price_dinein),
      }))
    );

    return apiSuccess(
      {
        raw_input_text: text,
        parsed_items: parsedItems,
      },
      "Teks berhasil diproses oleh AI"
    );
  } catch (err) {
    if (err instanceof GeminiFallbackError) {
      return apiError("AI_FALLBACK_REQUIRED", err.message, 503);
    }
    return apiError(
      "AI_FALLBACK_REQUIRED",
      err instanceof Error ? err.message : "Gagal memproses teks via AI.",
      503
    );
  }
}
