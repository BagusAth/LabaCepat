import { apiError, apiSuccess } from "@/lib/api-response";
import { getAuthenticatedStore } from "@/lib/auth-store";
import type { DashboardSummaryData } from "@/types/api";

function formatDateJakarta(date: Date): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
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

    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const start30d = formatDateJakarta(thirtyDaysAgo);

    const [{ data: transactions }, { data: products }] = await Promise.all([
      context.supabase
        .from("transactions")
        .select("*")
        .eq("store_id", context.store.id)
        .gte("transaction_date", start30d),
      context.supabase
        .from("products")
        .select("id, name, price_dinein, price_delivery, margin_dinein_pct, is_published")
        .eq("store_id", context.store.id),
    ]);

    const txList = transactions ?? [];
    const productList = products ?? [];

    const totalRevenue = txList
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const totalExpense = txList
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const estimatedNetProfit = txList.reduce(
      (acc, t) => acc + Number(t.estimated_profit),
      0
    );

    const productMap = new Map(productList.map((p) => [p.id, p]));
    const preventedMarginLeakage = txList
      .filter((t) => t.type === "income" && t.product_id && productMap.has(t.product_id))
      .reduce((acc, t) => {
        const prod = productMap.get(t.product_id as string);
        if (!prod) return acc;
        const delta = Math.max(0, Number(prod.price_delivery) - Number(prod.price_dinein));
        return acc + delta * Number(t.quantity || 1);
      }, 0);

    const dailyChart7d: DashboardSummaryData["daily_chart_7d"] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const iso = formatDateJakarta(d);
      const label = iso.slice(5);

      const dayTx = txList.filter((t) => t.transaction_date === iso);
      dailyChart7d.push({
        date: label,
        income: dayTx
          .filter((t) => t.type === "income")
          .reduce((s, t) => s + Number(t.amount), 0),
        expense: dayTx
          .filter((t) => t.type === "expense")
          .reduce((s, t) => s + Number(t.amount), 0),
      });
    }

    const sortedByMargin = [...productList].sort(
      (a, b) => Number(b.margin_dinein_pct) - Number(a.margin_dinein_pct)
    );

    const topMarginProducts = sortedByMargin.slice(0, 3).map((p) => ({
      name: p.name,
      margin_dinein_pct: Number(p.margin_dinein_pct),
    }));

    const lowMarginAlerts = productList
      .filter((p) => Number(p.margin_dinein_pct) <= 25)
      .sort((a, b) => Number(a.margin_dinein_pct) - Number(b.margin_dinein_pct))
      .map((p) => ({
        name: p.name,
        margin_dinein_pct: Number(p.margin_dinein_pct),
        status: (Number(p.margin_dinein_pct) < 15 ? "Bahaya" : "Waspada") as
          | "Bahaya"
          | "Waspada",
      }));

    const summary: DashboardSummaryData = {
      kpi: {
        total_revenue: totalRevenue,
        total_expense: totalExpense,
        estimated_net_profit: estimatedNetProfit,
        prevented_margin_leakage: preventedMarginLeakage,
      },
      daily_chart_7d: dailyChart7d,
      top_margin_products: topMarginProducts,
      low_margin_alerts: lowMarginAlerts,
    };

    return apiSuccess(summary, "Data ringkasan dashboard berhasil dimuat");
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Gagal memuat ringkasan dashboard.",
      500
    );
  }
}
