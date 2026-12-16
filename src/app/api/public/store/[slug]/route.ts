import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { createSupabaseServerClient } from "@/lib/supabase";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: NextRequest, routeContext: RouteContext) {
  try {
    const { slug } = await routeContext.params;
    const supabase = await createSupabaseServerClient();

    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("id, store_name, slug, whatsapp_number, description")
      .eq("slug", slug)
      .single();

    if (storeError || !store) {
      return apiError("NOT_FOUND", "Toko tidak ditemukan.", 404);
    }

    const { data: products, error: prodError } = await supabase
      .from("products")
      .select("id, name, category, price_dinein, image_url")
      .eq("store_id", store.id)
      .eq("is_published", true)
      .order("name", { ascending: true });

    if (prodError) {
      return apiError("DATABASE_ERROR", prodError.message, 500);
    }

    return apiSuccess(
      {
        store,
        products: products ?? [],
      },
      "Data etalase publik berhasil dimuat"
    );
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memuat etalase toko.",
      500
    );
  }
}
