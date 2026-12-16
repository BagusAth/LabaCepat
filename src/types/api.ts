import type { TransactionSource, TransactionType } from "./database";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface IngredientInput {
  name: string;
  purchase_price: number;
  purchase_qty: number;
  purchase_unit: string;
  usage_qty: number;
  usage_unit: string;
  cost_per_portion: number;
}

export interface CreateProductPayload {
  name: string;
  category?: string;
  packaging_cost: number;
  overhead_cost: number;
  price_dinein: number;
  delivery_commission_pct: number;
  price_delivery: number;
  is_published?: boolean;
  image_url?: string | null;
  ingredients: IngredientInput[];
}

export interface ParsedTransactionItem {
  type: TransactionType;
  category: string;
  description: string;
  quantity: number;
  matched_product_id: string | null;
  unit_price?: number;
  amount: number;
  estimated_profit: number;
  confidence?: number;
}

export interface ParseCatatKasResponseData {
  raw_input_text: string;
  parsed_items: ParsedTransactionItem[];
}

export interface BatchTransactionItemInput {
  type: TransactionType;
  category: string;
  description: string;
  quantity: number;
  amount: number;
  estimated_profit: number;
  product_id: string | null;
  transaction_date: string;
}

export interface BatchTransactionPayload {
  source: TransactionSource;
  raw_input_text?: string | null;
  items: BatchTransactionItemInput[];
}

export interface DashboardSummaryData {
  kpi: {
    total_revenue: number;
    total_expense: number;
    estimated_net_profit: number;
    prevented_margin_leakage: number;
  };
  daily_chart_7d: Array<{
    date: string;
    income: number;
    expense: number;
  }>;
  top_margin_products: Array<{
    name: string;
    margin_dinein_pct: number;
  }>;
  low_margin_alerts: Array<{
    name: string;
    margin_dinein_pct: number;
    status: "Bahaya" | "Waspada";
  }>;
}
