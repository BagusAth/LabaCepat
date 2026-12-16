import * as React from "react";
import { cn } from "@/lib/utils";
import type { MarginStatus } from "@/lib/hpp-calculator";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: MarginStatus | "neutral";
}

export function Badge({ className, status = "neutral", ...props }: BadgeProps) {
  const styles = {
    aman: "bg-emerald-50 text-status-emerald border-emerald-200",
    waspada: "bg-amber-50 text-status-amber border-amber-200",
    bahaya: "bg-rose-50 text-status-rose border-rose-200",
    neutral: "bg-brand-subtle text-brand-ink border-slate-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status],
        className
      )}
      {...props}
    />
  );
}
