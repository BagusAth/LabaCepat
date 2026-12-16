import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: NextRequest, routeContext: RouteContext) {
  try {
    const { id } = await routeContext.params;
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const { error } = await context.supabase
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("store_id", context.store.id);

    if (error) {
      return apiError("DATABASE_ERROR", error.message, 500);
    }

    return apiSuccess({ id }, "Transaksi berhasil dihapus");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal menghapus transaksi.",
      500
    );
  }
}
