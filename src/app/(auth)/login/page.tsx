"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { DemoLoginButton } from "@/components/auth/demo-login-button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg("Email atau kata sandi salah. Silakan periksa kembali.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke layanan autentikasi.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-canvas p-4">
      <div className="lc-card w-full max-w-md space-y-5">
        <div className="space-y-1">
          <Link href="/" className="text-sm font-bold text-brand-ink hover:underline">
            &larr; Kembali ke Beranda
          </Link>
          <h1 className="pt-1 text-xl font-bold">Masuk ke Akun UMKM</h1>
          <p className="text-sm text-slate-500">
            Kelola HPP, arus kas AI, dan etalase WhatsApp toko Anda.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-control border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-status-rose"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="pemilik@kedai.id"
              className="lc-input"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-semibold text-slate-700">
              Kata Sandi
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="lc-input"
            />
          </div>
          <button type="submit" disabled={loading} className="lc-btn-primary w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <DemoLoginButton
            label="Masuk sebagai Akun Demo (Kedai Kopi Senja)"
            className="w-full"
          />
          <p className="text-center text-xs text-slate-500">
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-brand-ink underline">
              Daftar Sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
