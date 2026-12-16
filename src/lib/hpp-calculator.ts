export type MarginStatus = "aman" | "waspada" | "bahaya";

const UNIT_CONVERSION_FACTORS: Record<string, Record<string, number>> = {
  kg: { gram: 1000, kg: 1 },
  gram: { gram: 1 },
  liter: { ml: 1000, liter: 1 },
  ml: { ml: 1 },
  pcs: { pcs: 1 },
  butir: { pcs: 1, butir: 1 },
  pack: { pcs: 1, pack: 1 },
};

/** Mendapatkan faktor konversi dari satuan beli grosir ke satuan pakai per porsi. */
export function getUnitConversionFactor(purchaseUnit: string, usageUnit: string): number {
  const from = purchaseUnit.toLowerCase();
  const to = usageUnit.toLowerCase();
  return UNIT_CONVERSION_FACTORS[from]?.[to] ?? 1;
}

/** Menghitung biaya bahan per porsi berdasarkan harga beli grosir dan takaran pakai. */
export function calculateIngredientCostPerPortion(params: {
  purchasePrice: number;
  purchaseQty: number;
  purchaseUnit: string;
  usageQty: number;
  usageUnit: string;
}): number {
  if (params.purchasePrice < 0 || params.purchaseQty <= 0 || params.usageQty < 0) {
    return 0;
  }
  const factor = getUnitConversionFactor(params.purchaseUnit, params.usageUnit);
  const unitCost = params.purchasePrice / (params.purchaseQty * factor);
  return Math.round(unitCost * params.usageQty * 100) / 100;
}

/** Menentukan badge status keamanan margin sesuai aturan PRD (Aman >=35%, Waspada 15-34.9%, Bahaya <15%). */
export function getMarginStatus(marginPct: number, netProfit: number): MarginStatus {
  if (netProfit <= 0 || marginPct < 15) return "bahaya";
  if (marginPct < 35) return "waspada";
  return "aman";
}

export interface ProductPricingInput {
  ingredientsCost: number;
  packagingCost: number;
  overheadCost: number;
  priceDinein: number;
  deliveryCommissionPct: number;
  customPriceDelivery?: number;
}

export interface ProductPricingResult {
  hppTotal: number;
  profitDinein: number;
  marginDineinPct: number;
  statusDinein: MarginStatus;
  recommendedPriceDelivery: number;
  effectivePriceDelivery: number;
  profitDeliveryActual: number;
  marginDeliveryPct: number;
  statusDelivery: MarginStatus;
}

/** Menghitung HPP total, profit dine-in, rekomendasi harga delivery (bulat atas Rp500), dan margin. */
export function calculateProductPricing(input: ProductPricingInput): ProductPricingResult {
  const hppTotal = Math.round((input.ingredientsCost + input.packagingCost + input.overheadCost) * 100) / 100;
  const profitDinein = input.priceDinein - hppTotal;
  const marginDineinPct =
    input.priceDinein > 0 ? Math.round((profitDinein / input.priceDinein) * 10000) / 100 : 0;

  const commissionRatio = Math.min(Math.max(input.deliveryCommissionPct, 0), 99) / 100;
  const rawRecommended =
    commissionRatio < 1 ? (hppTotal + profitDinein) / (1 - commissionRatio) : hppTotal;
  const recommendedPriceDelivery = Math.ceil(Math.max(rawRecommended, 0) / 500) * 500;

  const effectivePriceDelivery =
    input.customPriceDelivery !== undefined && input.customPriceDelivery > 0
      ? input.customPriceDelivery
      : recommendedPriceDelivery;

  const netReceivedDelivery = effectivePriceDelivery * (1 - commissionRatio);
  const profitDeliveryActual = Math.round((netReceivedDelivery - hppTotal) * 100) / 100;
  const marginDeliveryPct =
    effectivePriceDelivery > 0
      ? Math.round((profitDeliveryActual / effectivePriceDelivery) * 10000) / 100
      : 0;

  return {
    hppTotal,
    profitDinein,
    marginDineinPct,
    statusDinein: getMarginStatus(marginDineinPct, profitDinein),
    recommendedPriceDelivery,
    effectivePriceDelivery,
    profitDeliveryActual,
    marginDeliveryPct,
    statusDelivery: getMarginStatus(marginDeliveryPct, profitDeliveryActual),
  };
}
