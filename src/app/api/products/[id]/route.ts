import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";
import {
  calculateIngredientCostPerPortion,
  calculateProductPricing,
} from "@/lib/hpp-calculator";
import type { IngredientInput } from "@/types/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface PatchProductBody {
  name?: string;
  category?: string;
  packaging_cost?: number;
  overhead_cost?: number;
  price_dinein?: number;
  delivery_commission_pct?: number;
  price_delivery?: number;
  is_published?: boolean;
  image_url?: string | null;
  ingredients?: IngredientInput[];
}

export async function PATCH(request: NextRequest, routeContext: RouteContext) {
  try {
    const { id } = await routeContext.params;
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const body = (await request.json()) as PatchProductBody;
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (body.name !== undefined) {
      if (!body.name.trim()) {
        return apiError("VALIDATION_ERROR", "Nama produk tidak boleh kosong.", 400);
      }
      updates.name = body.name.trim();
    }
    if (body.category !== undefined) updates.category = body.category.trim() || "Minuman";
    if (body.is_published !== undefined) updates.is_published = Boolean(body.is_published);
    if (body.image_url !== undefined) updates.image_url = body.image_url;

    // Jika mengedit resep bahan baku (dari modul /hpp), hitung ulang HPP & sinkronkan ingredients
    if (Array.isArray(body.ingredients)) {
      if (body.ingredients.length === 0) {
        return apiError("VALIDATION_ERROR", "Minimal 1 bahan baku wajib diisi.", 400);
      }

      const invalidIng = body.ingredients.some(
        (ing) =>
          !ing.name?.trim() ||
          typeof ing.purchase_price !== "number" ||
          ing.purchase_price < 0 ||
          typeof ing.purchase_qty !== "number" ||
          ing.purchase_qty <= 0 ||
          typeof ing.usage_qty !== "number" ||
          ing.usage_qty < 0
      );

      if (invalidIng) {
        return apiError(
          "VALIDATION_ERROR",
          "Pastikan setiap bahan memiliki harga beli >= 0, jumlah beli > 0, dan takaran >= 0.",
          400
        );
      }

      const { data: existingProduct, error: fetchError } = await context.supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("store_id", context.store.id)
        .single();

      if (fetchError || !existingProduct) {
        return apiError("NOT_FOUND", "Produk tidak ditemukan.", 404);
      }

      const packagingCost = body.packaging_cost ?? Number(existingProduct.packaging_cost);
      const overheadCost = body.overhead_cost ?? Number(existingProduct.overhead_cost);
      const priceDinein = body.price_dinein ?? Number(existingProduct.price_dinein);
      const commissionPct =
        body.delivery_commission_pct ?? Number(existingProduct.delivery_commission_pct);

      if (packagingCost < 0 || overheadCost < 0 || priceDinein <= 0 || commissionPct < 0) {
        return apiError("VALIDATION_ERROR", "Nominal biaya tidak boleh negatif dan harga jual harus > 0.", 400);
      }

      const computedIngredients = body.ingredients.map((ing) => ({
        product_id: id,
        name: ing.name.trim(),
        purchase_price: ing.purchase_price,
        purchase_qty: ing.purchase_qty,
        purchase_unit: ing.purchase_unit,
        usage_qty: ing.usage_qty,
        usage_unit: ing.usage_unit,
        cost_per_portion: calculateIngredientCostPerPortion({
          purchasePrice: ing.purchase_price,
          purchaseQty: ing.purchase_qty,
          purchaseUnit: ing.purchase_unit,
          usageQty: ing.usage_qty,
          usageUnit: ing.usage_unit,
        }),
      }));

      const ingredientsCost = computedIngredients.reduce(
        (sum, item) => sum + item.cost_per_portion,
        0
      );

      const pricing = calculateProductPricing({
        ingredientsCost,
        packagingCost,
        overheadCost,
        priceDinein,
        deliveryCommissionPct: commissionPct,
        customPriceDelivery:
          typeof body.price_delivery === "number" && body.price_delivery > 0
            ? body.price_delivery
            : undefined,
      });

      updates.packaging_cost = packagingCost;
      updates.overhead_cost = overheadCost;
      updates.hpp_total = pricing.hppTotal;
      updates.price_dinein = priceDinein;
      updates.delivery_commission_pct = commissionPct;
      updates.price_delivery = pricing.effectivePriceDelivery;
      updates.margin_dinein_pct = pricing.marginDineinPct;
      updates.margin_delivery_pct = pricing.marginDeliveryPct;

      const { error: delIngError } = await context.supabase
        .from("ingredients")
        .delete()
        .eq("product_id", id);

      if (delIngError) {
        return apiError("DATABASE_ERROR", delIngError.message, 500);
      }

      const { error: insIngError } = await context.supabase
        .from("ingredients")
        .insert(computedIngredients);

      if (insIngError) {
        return apiError("DATABASE_ERROR", insIngError.message, 500);
      }
    }

    const { data, error } = await context.supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .eq("store_id", context.store.id)
      .select("*, ingredients(*)")
      .single();

    if (error || !data) {
      return apiError("NOT_FOUND", error?.message ?? "Produk tidak ditemukan.", 404);
    }

    return apiSuccess(data, "Produk berhasil diperbarui");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memperbarui produk.",
      500
    );
  }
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
      .from("products")
      .delete()
      .eq("id", id)
      .eq("store_id", context.store.id);

    if (error) {
      return apiError("DATABASE_ERROR", error.message, 500);
    }

    return apiSuccess({ id }, "Produk berhasil dihapus");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal menghapus produk.",
      500
    );
  }
}
