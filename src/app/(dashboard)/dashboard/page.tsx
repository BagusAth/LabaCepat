"use client";

import * as React from "react";
import Link from "next/link";
import {
  Wallet,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  Calculator,
  MessageSquareText,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { CashflowChart } from "@/components/dashboard/cashflow-chart";
import { MarginAlertCard } from "@/components/dashboard/margin-alert-card";
import type { DashboardSummaryData } from "@/types/api";

export default function DashboardPage() {
  const [data, setData] = React.useState<DashboardSummaryData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const loadSummary = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dashboard/summary", { cache: "no-store" });
      const json = (await res.json()) as {
        success: boolean;
        data?: DashboardSummaryData;
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.error?.message ?? "Gagal memuat ringkasan dashboard.");
        setLoading(false);
        return;
      }

      setData(json.data);
    } catch {
      setErrorMsg("Koneksi ke server terganggu. Silakan muat ulang.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Dashboard Kesehatan Bisnis
          </h1>
          <p className="text-sm text-slate-500">
            Pantau arus kas 30 hari terakhir dan deteksi produk dengan margin tipis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/catat-kas" className="lc-btn-demo px-3 py-2 text-xs">
            <MessageSquareText className="mr-1.5 h-3.5 w-3.5" />
            Catat Kas AI
          </Link>
          <Link href="/hpp" className="lc-btn-secondary px-3 py-2 text-xs">
            <Calculator className="mr-1.5 h-3.5 w-3.5" />
            Hitung HPP
          </Link>
          <button
            type="button"
            onClick={() => void loadSummary()}
            disabled={loading}
            aria-label="Muat ulang dashboard"
            className="lc-btn-secondary px-3 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {errorMsg && (
        <Card className="flex items-center justify-between border-rose-200 bg-rose-50 text-sm text-status-rose">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadSummary()}
            className="font-semibold underline"
          >
            Coba Lagi
          </button>
        </Card>
      )}

      {loading && !data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <Card key={item} className="h-28 animate-pulse bg-slate-100" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="h-80 animate-pulse bg-slate-100 lg:col-span-7" />
            <Card className="h-80 animate-pulse bg-slate-100 lg:col-span-5" />
          </div>
        </div>
      ) : data ? (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Total Omzet (30 Hari)"
              amount={data.kpi.total_revenue}
              subtitle="Akumulasi transaksi pemasukan"
              icon={Wallet}
            />
            <KpiCard
              title="Total Pengeluaran (30 Hari)"
              amount={data.kpi.total_expense}
              subtitle="Belanja bahan & beban usaha"
              icon={TrendingDown}
              tone="rose"
            />
            <KpiCard
              title="Estimasi Profit Bersih"
              amount={data.kpi.estimated_net_profit}
              subtitle="Omzet dikurangi HPP & beban"
              icon={TrendingUp}
              tone={data.kpi.estimated_net_profit >= 0 ? "emerald" : "rose"}
            />
            <KpiCard
              title="Kebocoran Margin Dicegah"
              amount={data.kpi.prevented_margin_leakage}
              subtitle="Selisih proteksi harga delivery"
              icon={ShieldCheck}
              tone="amber"
            />
          </div>

          {/* Chart & Margin Analysis */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <CashflowChart data={data.daily_chart_7d} />
            </div>
            <div className="lg:col-span-5">
              <MarginAlertCard
                topProducts={data.top_margin_products}
                lowMarginAlerts={data.low_margin_alerts}
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
