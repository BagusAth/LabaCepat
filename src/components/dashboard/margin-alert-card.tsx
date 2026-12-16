import Link from "next/link";
import { TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPercent } from "@/lib/formatters";

interface MarginAlertCardProps {
  topProducts: Array<{
    name: string;
    margin_dinein_pct: number;
  }>;
  lowMarginAlerts: Array<{
    name: string;
    margin_dinein_pct: number;
    status: "Bahaya" | "Waspada";
  }>;
}

export function MarginAlertCard({
  topProducts,
  lowMarginAlerts,
}: MarginAlertCardProps) {
  return (
    <Card className="flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        {/* Top Cuan */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-status-emerald" />
            <h2 className="text-sm font-bold text-brand-ink">Top 3 Produk Paling Cuan</h2>
          </div>

          {topProducts.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada produk dengan perhitungan HPP.</p>
          ) : (
            <div className="space-y-2">
              {topProducts.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between rounded-control bg-brand-canvas px-3 py-2 text-xs"
                >
                  <span className="font-medium text-brand-ink">
                    {idx + 1}. {item.name}
                  </span>
                  <Badge status="aman" className="num-tabular">
                    {formatPercent(item.margin_dinein_pct)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Margin Alerts */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-status-amber" />
            <h2 className="text-sm font-bold text-brand-ink">Peringatan Margin Tipis (&le; 25%)</h2>
          </div>

          {topProducts.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada produk untuk dianalisis.</p>
          ) : lowMarginAlerts.length === 0 ? (
            <p className="text-xs text-status-emerald">
              Semua produk berada pada level margin yang sehat.
            </p>
          ) : (
            <div className="space-y-2">
              {lowMarginAlerts.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between rounded-control border border-slate-100 bg-brand-surface px-3 py-2 text-xs"
                >
                  <span className="font-medium text-brand-ink">{item.name}</span>
                  <Badge
                    status={item.status === "Bahaya" ? "bahaya" : "waspada"}
                    className="num-tabular"
                  >
                    {item.status} &middot; {formatPercent(item.margin_dinein_pct)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Link
        href="/hpp"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-ink hover:underline"
      >
        <span>Optimalkan harga di Kalkulator HPP</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </Card>
  );
}
