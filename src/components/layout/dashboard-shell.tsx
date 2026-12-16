"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Calculator,
  MessageSquareText,
  Store,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { Store as StoreType } from "@/types/database";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Dash", icon: LayoutDashboard },
  { href: "/hpp", label: "Kalkulator HPP", shortLabel: "HPP", icon: Calculator },
  { href: "/catat-kas", label: "CatatKas AI", shortLabel: "Kas AI", icon: MessageSquareText },
  { href: "/katalog", label: "Katalog & WA", shortLabel: "Katalog", icon: Store },
];

interface DashboardShellProps {
  store: Pick<StoreType, "store_name" | "slug" | "is_demo">;
  children: React.ReactNode;
}

export function DashboardShell({ store, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-brand-canvas text-brand-ink">
      {/* Desktop Sidebar (240px) */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-brand-surface p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2 text-lg font-bold">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-control bg-brand-ink text-xs text-white">
            LC
          </span>
          <span>LabaCepat</span>
        </Link>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-control px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-brand-ink text-white"
                    : "text-slate-600 hover:bg-brand-subtle hover:text-brand-ink"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-slate-100 pt-3 text-xs">
          <div>
            <div className="flex items-center gap-1.5">
              <p className="truncate font-semibold text-brand-ink">{store.store_name}</p>
              {store.is_demo && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-status-emerald">
                  Demo
                </span>
              )}
            </div>
            <Link
              href={`/toko/${store.slug}`}
              target="_blank"
              className="mt-1 inline-flex items-center gap-1 text-status-emerald hover:underline"
            >
              <span>Lihat Etalase Publik</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex w-full items-center gap-2 rounded-control border border-slate-200 px-3 py-2 font-medium text-slate-600 transition hover:bg-brand-subtle hover:text-brand-ink disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{signingOut ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-brand-surface px-4 py-3 md:hidden">
        <div className="flex items-center gap-2 min-w-0">
          <Link href="/" className="text-base font-bold shrink-0">
            LabaCepat
          </Link>
          {store.is_demo && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-status-emerald">
              Demo
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/toko/${store.slug}`}
            target="_blank"
            className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-status-emerald"
          >
            Etalase
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            aria-label="Keluar"
            className="rounded-control border border-slate-200 p-1.5 text-slate-600 hover:bg-brand-subtle"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 md:pb-8 md:pl-60">
        <div className="mx-auto max-w-6xl p-4 sm:p-6">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-brand-surface md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium",
                active ? "font-bold text-brand-ink" : "text-slate-500"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
