export type TransactionType = "income" | "expense";
export type TransactionSource = "ai" | "manual";

export type PurchaseUnit = "kg" | "gram" | "liter" | "ml" | "pcs" | "butir" | "pack";
export type UsageUnit = "gram" | "ml" | "pcs";

export interface Store {
  id: string;
  user_id: string;
  store_name: string;
  slug: string;
  whatsapp_number: string;
  description: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  category: string;
  packaging_cost: number;
  overhead_cost: number;
  hpp_total: number;
  price_dinein: number;
  delivery_commission_pct: number;
  price_delivery: number;
  margin_dinein_pct: number;
  margin_delivery_pct: number;
  is_published: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Ingredient {
  id: string;
  product_id: string;
  name: string;
  purchase_price: number;
  purchase_qty: number;
  purchase_unit: string;
  usage_qty: number;
  usage_unit: string;
  cost_per_portion: number;
}

export interface ProductWithIngredients extends Product {
  ingredients: Ingredient[];
}

export interface Transaction {
  id: string;
  store_id: string;
  product_id: string | null;
  type: TransactionType;
  category: string;
  description: string;
  quantity: number;
  amount: number;
  estimated_profit: number;
  source: TransactionSource;
  raw_input_text: string | null;
  transaction_date: string;
  created_at: string;
}
