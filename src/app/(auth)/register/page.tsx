"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function RegisterPage() {
  const router = useRouter();
  const [storeName, setStoreName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [whatsappNumber, setWhatsappNumber] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  function handleStoreNameChange(val: string) {
    setStoreName(val);
    if (!slugTouched) {
      setSlug(toSlug(val));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName,
          slug,
          whatsapp_number: whatsappNumber,
          email,
          password,
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setErrorMsg(json.error?.message ?? "Gagal membuat akun baru.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke server. Silakan coba lagi.");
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
          <h1 className="pt-1 text-xl font-bold">Daftar Akun UMKM</h1>
          <p className="text-sm text-slate-500">
            Lengkapi identitas usaha untuk langsung mengaktifkan etalase &amp; buku kas.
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
            <label htmlFor="store_name" className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Usaha
            </label>
            <input
              id="store_name"
              type="text"
              required
              value={storeName}
              onChange={(e) => handleStoreNameChange(e.target.value)}
              placeholder="Contoh: Warung Kopi Nusantara"
              className="lc-input"
            />
          </div>
          <div>
            <label htmlFor="slug" className="mb-1 block text-xs font-semibold text-slate-700">
              Slug URL Etalase
            </label>
            <div className="flex items-center rounded-control border border-slate-200 bg-brand-canvas px-3 py-2 text-sm">
              <span className="mr-1 text-xs text-slate-400">/toko/</span>
              <input
                id="slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(toSlug(e.target.value));
                }}
                placeholder="warung-kopi-nusantara"
                className="w-full bg-transparent text-sm text-brand-ink focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="whatsapp" className="mb-1 block text-xs font-semibold text-slate-700">
              Nomor WhatsApp Order
            </label>
            <input
              id="whatsapp"
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="6281234567890"
              className="lc-input"
            />
          </div>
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="lc-input"
            />
          </div>
          <button type="submit" disabled={loading} className="lc-btn-primary w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Mendaftarkan Usaha..." : "Buat Akun & Masuk"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-brand-ink underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
