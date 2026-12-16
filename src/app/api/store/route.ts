import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";

export async function GET() {
  try {
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    return apiSuccess(context.store, "Profil toko berhasil dimuat");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memuat profil toko.",
      500
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const body = (await request.json()) as {
      store_name?: string;
      slug?: string;
      whatsapp_number?: string;
      description?: string | null;
    };

    const updates: Record<string, unknown> = {};
    if (typeof body.store_name === "string" && body.store_name.trim()) {
      updates.store_name = body.store_name.trim();
    }
    if (typeof body.slug === "string" && body.slug.trim()) {
      const cleaned = body.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      if (!cleaned) {
        return apiError("VALIDATION_ERROR", "Format slug URL tidak valid.", 400);
      }
      updates.slug = cleaned;
    }
    if (typeof body.whatsapp_number === "string" && body.whatsapp_number.trim()) {
      const digits = body.whatsapp_number.replace(/\D/g, "");
      if (digits.length < 9) {
        return apiError("VALIDATION_ERROR", "Nomor WhatsApp tidak valid.", 400);
      }
      updates.whatsapp_number = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    }
    if (body.description !== undefined) {
      updates.description = body.description?.trim() || null;
    }

    if (Object.keys(updates).length === 0) {
      return apiError("VALIDATION_ERROR", "Tidak ada perubahan data toko yang dikirim.", 400);
    }

    const { data, error } = await context.supabase
      .from("stores")
      .update(updates)
      .eq("id", context.store.id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return apiError(
          "SLUG_TAKEN",
          "Slug URL tersebut sudah digunakan toko lain. Pilih slug yang berbeda.",
          400
        );
      }
      return apiError("DATABASE_ERROR", error.message, 400);
    }

    return apiSuccess(data, "Profil toko berhasil diperbarui");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memperbarui profil toko.",
      500
    );
  }
}
