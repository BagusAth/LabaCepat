import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";

export async function GET(request: NextRequest) {
  try {
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type");
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date");

    let query = context.supabase
      .from("transactions")
      .select("*")
      .eq("store_id", context.store.id)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (type === "income" || type === "expense") {
      query = query.eq("type", type);
    }
    if (startDate) {
      query = query.gte("transaction_date", startDate);
    }
    if (endDate) {
      query = query.lte("transaction_date", endDate);
    }

    const { data, error } = await query;
    if (error) {
      return apiError("DATABASE_ERROR", error.message, 500);
    }

    return apiSuccess(data ?? [], "Riwayat transaksi berhasil dimuat");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memuat transaksi.",
      500
    );
  }
}
