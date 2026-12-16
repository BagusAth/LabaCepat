"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoLoginButtonProps {
  label?: string;
  className?: string;
}

export function DemoLoginButton({
  label = "Coba Akun Demo (Kedai Kopi Senja)",
  className,
}: DemoLoginButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  async function handleDemoLogin() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setErrorMsg(json.error?.message ?? "Gagal masuk ke akun demo.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Koneksi gagal. Periksa jaringan atau konfigurasi server.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={loading}
        className={cn("lc-btn-demo", className)}
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        <span>{loading ? "Menyiapkan Demo..." : label}</span>
      </button>
      {errorMsg && (
        <p className="text-xs font-medium text-status-rose" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
