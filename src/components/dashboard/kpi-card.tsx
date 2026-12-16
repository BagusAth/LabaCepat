import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/formatters";

interface KpiCardProps {
  title: string;
  amount: number;
  subtitle: string;
  icon: LucideIcon;
  tone?: "default" | "emerald" | "amber" | "rose";
}

export function KpiCard({
  title,
  amount,
  subtitle,
  icon: Icon,
  tone = "default",
}: KpiCardProps) {
  const toneClasses = {
    default: {
      value: "text-brand-ink",
      badge: "bg-brand-subtle text-brand-ink",
    },
    emerald: {
      value: "text-status-emerald",
      badge: "bg-emerald-50 text-status-emerald",
    },
    amber: {
      value: "text-status-amber",
      badge: "bg-amber-50 text-status-amber",
    },
    rose: {
      value: "text-status-rose",
      badge: "bg-rose-50 text-status-rose",
    },
  }[tone];

  return (
    <Card className="flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        <span
          className={cn(
            "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control",
            toneClasses.badge
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div>
        <p className={cn("num-tabular text-xl font-bold tracking-tight sm:text-2xl", toneClasses.value)}>
          {formatRupiah(amount)}
        </p>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
    </Card>
  );
}
