import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";
import {
  calculateIngredientCostPerPortion,
  calculateProductPricing,
} from "@/lib/hpp-calculator";
import type { CreateProductPayload, IngredientInput } from "@/types/api";

function isValidNonNegativeNumber(val: unknown): val is number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0;
}

function validateIngredients(ingredients: unknown): ingredients is IngredientInput[] {
  if (!Array.isArray(ingredients) || ingredients.length === 0) return false;
  return ingredients.every(
    (ing) =>
      ing &&
      typeof ing.name === "string" &&
      ing.name.trim().length > 0 &&
      isValidNonNegativeNumber(ing.purchase_price) &&
      typeof ing.purchase_qty === "number" &&
      Number.isFinite(ing.purchase_qty) &&
      ing.purchase_qty > 0 &&
      typeof ing.purchase_unit === "string" &&
      isValidNonNegativeNumber(ing.usage_qty) &&
      typeof ing.usage_unit === "string"
  );
}

export async function GET() {
  try {
    const { errorCode, context } = await getAuthenticatedStore();
    if (errorCode === "UNAUTHORIZED") {
      return apiError("UNAUTHORIZED", "Pengguna belum terautentikasi.", 401);
    }
    if (errorCode === "STORE_NOT_FOUND" || !context) {
      return apiError("NOT_FOUND", "Profil toko belum ditemukan.", 404);
    }

    const { data, error } = await context.supabase
      .from("products")
      .select("*, ingredients(*)")
      .eq("store_id", context.store.id)
      .order("created_at", { ascending: false });

    if (error) {
      return apiError("DATABASE_ERROR", error.message, 500);
    }

    return apiSuccess(data ?? [], "Daftar produk berhasil dimuat");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memuat daftar produk.",
      500
    );
  }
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

    const body = (await request.json()) as CreateProductPayload;
    const packagingCost = body.packaging_cost ?? 0;
    const overheadCost = body.overhead_cost ?? 0;
    const commissionPct = body.delivery_commission_pct ?? 20;

    if (
      !body.name?.trim() ||
      typeof body.price_dinein !== "number" ||
      !Number.isFinite(body.price_dinein) ||
      body.price_dinein <= 0 ||
      !isValidNonNegativeNumber(packagingCost) ||
      !isValidNonNegativeNumber(overheadCost) ||
      !isValidNonNegativeNumber(commissionPct) ||
      commissionPct > 35 ||
      !validateIngredients(body.ingredients)
    ) {
      return apiError(
        "VALIDATION_ERROR",
        "Data produk tidak valid: pastikan nama, harga dine-in (> 0), biaya non-negatif, dan setiap bahan memiliki jumlah beli > 0.",
        400
      );
    }

    const computedIngredients = body.ingredients.map((ing) => ({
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
      priceDinein: body.price_dinein,
      deliveryCommissionPct: commissionPct,
      customPriceDelivery:
        typeof body.price_delivery === "number" && body.price_delivery > 0
          ? body.price_delivery
          : undefined,
    });

    const { data: product, error: productError } = await context.supabase
      .from("products")
      .insert({
        store_id: context.store.id,
        name: body.name.trim(),
        category: body.category?.trim() || "Minuman",
        packaging_cost: packagingCost,
        overhead_cost: overheadCost,
        hpp_total: pricing.hppTotal,
        price_dinein: body.price_dinein,
        delivery_commission_pct: commissionPct,
        price_delivery: pricing.effectivePriceDelivery,
        margin_dinein_pct: pricing.marginDineinPct,
        margin_delivery_pct: pricing.marginDeliveryPct,
        is_published: Boolean(body.is_published),
        image_url: body.image_url ?? null,
      })
      .select("*")
      .single();

    if (productError || !product) {
      return apiError(
        "DATABASE_ERROR",
        productError?.message ?? "Gagal menyimpan produk.",
        500
      );
    }

    const { data: insertedIngs, error: ingError } = await context.supabase
      .from("ingredients")
      .insert(
        computedIngredients.map((ing) => ({
          ...ing,
          product_id: product.id,
        }))
      )
      .select("*");

    if (ingError) {
      await context.supabase.from("products").delete().eq("id", product.id);
      return apiError("DATABASE_ERROR", ingError.message, 500);
    }

    return apiSuccess(
      { ...product, ingredients: insertedIngs ?? [] },
      "Produk berhasil ditambahkan ke katalog",
      201
    );
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal membuat produk baru.",
      500
    );
  }
}
