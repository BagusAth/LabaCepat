import Link from "next/link";
import { Calculator, MessageSquareText, Store, CheckCircle2, ArrowRight } from "lucide-react";
import { DemoLoginButton } from "@/components/auth/demo-login-button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-canvas text-brand-ink">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-brand-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-control bg-brand-ink text-xs font-bold text-white">
              LC
            </span>
            <span>LabaCepat</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="lc-btn-secondary px-3 py-2 text-xs sm:text-sm">
              Masuk
            </Link>
            <DemoLoginButton
              label="Coba Akun Demo"
              className="px-3 py-2 text-xs sm:text-sm"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 sm:py-16">
        {/* Hero Section */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-status-amber">
              Stop &ldquo;Ramai Pembeli, Merugi Diam-Diam&rdquo;
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
              Smart Financial Co-Pilot &amp; Etalase Digital untuk UMKM Indonesia
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              Hitung HPP hingga gramasi bahan terkecil, lindungi profit dari potongan komisi
              aplikasi pesan-antar, catat kas harian dengan bahasa santai berbasis Gemini AI, dan
              buka katalog order WhatsApp 0% komisi.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-start">
              <DemoLoginButton
                label="Coba Akun Demo (Kedai Kopi Senja)"
                className="w-full sm:w-auto"
              />
              <Link href="/register" className="lc-btn-secondary w-full sm:w-auto">
                <span>Daftar Akun UMKM</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-status-emerald" />
                1 klik langsung uji dashboard tanpa registrasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-status-emerald" />
                Data realistis Kedai Kopi Senja siap pakai
              </span>
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="lc-card space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Simulasi Akun Demo</p>
                <p className="text-sm font-bold text-brand-ink">Kedai Kopi Senja</p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-status-emerald">
                Margin Aman
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-control border border-slate-100 bg-brand-canvas p-3">
                <p className="text-xs text-slate-500">Total Omzet (7 Hari)</p>
                <p className="num-tabular mt-0.5 text-lg font-bold text-brand-ink">Rp2.079.000</p>
              </div>
              <div className="rounded-control border border-slate-100 bg-brand-canvas p-3">
                <p className="text-xs text-slate-500">Est. Profit Bersih</p>
                <p className="num-tabular mt-0.5 text-lg font-bold text-status-emerald">
                  Rp1.254.000
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-control border border-slate-100 bg-brand-canvas p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-600">Es Kopi Susu Gula Aren</span>
                <span className="num-tabular font-semibold text-status-emerald">Margin 58,9%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-600">Croissant Butter</span>
                <span className="num-tabular font-semibold text-status-amber">Waspada 25,0%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-600">Choco Hazelnut Blend</span>
                <span className="num-tabular font-semibold text-status-rose">Bahaya 11,3%</span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Terintegrasi langsung dengan kalkulator HPP, CatatKas AI, dan katalog publik{" "}
              <code className="font-mono text-brand-ink">/toko/kopi-senja</code>.
            </p>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight">
              Satu Ekosistem dari Modal Hulu hingga Penjualan Hilir
            </h2>
            <p className="text-sm text-slate-600">
              Dirancang khusus untuk pemilik usaha kuliner &amp; kreatif yang merangkap kasir.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="lc-card space-y-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-control bg-amber-50 text-status-amber">
                <Calculator className="h-5 w-5" />
              </div>
              <h3 className="font-bold">1. Kalkulator HPP &amp; Simulator Komisi</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Konversi otomatis satuan grosir (kg/liter) ke takaran sajian, lengkap dengan
                slider komisi delivery 0%–35% dan rekomendasi harga bulat Rp500.
              </p>
            </div>

            <div className="lc-card space-y-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-control bg-emerald-50 text-status-emerald">
                <MessageSquareText className="h-5 w-5" />
              </div>
              <h3 className="font-bold">2. CatatKas AI Bahasa Santai</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Cukup ketik <em>&ldquo;Beli susu 72rb, laku Es Kopi 12 cup&rdquo;</em>. Gemini
                AI memisahkan pemasukan/pengeluaran dan menghitung profit bersih otomatis.
              </p>
            </div>

            <div className="lc-card space-y-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-control bg-brand-subtle text-brand-ink">
                <Store className="h-5 w-5" />
              </div>
              <h3 className="font-bold">3. Katalog Mikro &amp; Checkout WhatsApp</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Aktifkan menu terverifikasi profit ke etalase web mandiri dengan keranjang ringan
                yang langsung mengirim format pesanan ke WhatsApp Anda.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
