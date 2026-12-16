"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/formatters";

interface CashflowPoint {
  date: string;
  income: number;
  expense: number;
}

interface CashflowChartProps {
  data: CashflowPoint[];
}

function formatAxisRupiah(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}jt`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}rb`;
  return String(value);
}

export function CashflowChart({ data }: CashflowChartProps) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-brand-ink">Tren Arus Kas 7 Hari Terakhir</h2>
          <p className="text-xs text-slate-500">
            Perbandingan pemasukan vs pengeluaran harian toko Anda.
          </p>
        </div>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={{ stroke: "#E2E8F0" }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatAxisRupiah}
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value, name) => [
                formatRupiah(Number(value ?? 0)),
                name === "income" ? "Pemasukan" : "Pengeluaran",
              ]}
              labelFormatter={(label) => `Tanggal ${label}`}
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#E2E8F0",
                fontSize: "12px",
              }}
            />
            <Legend
              formatter={(value) => (value === "income" ? "Pemasukan" : "Pengeluaran")}
              wrapperStyle={{ fontSize: "12px" }}
            />
            <Bar dataKey="income" name="income" fill="#059669" radius={[6, 6, 0, 0]} />
            <Bar dataKey="expense" name="expense" fill="#E11D48" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
