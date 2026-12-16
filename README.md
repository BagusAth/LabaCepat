# LabaCepat — Smart Financial Co-Pilot & Etalase Digital UMKM

Aplikasi web monorepo berbasis **Next.js 15 (App Router)** untuk membantu UMKM kuliner & ekonomi kreatif menghentikan fenomena *"Ramai Pembeli, Merugi Diam-Diam"* melalui perhitungan HPP presisi, simulasi komisi platform pesan-antar, pencatatan arus kas berbasis bahasa natural (**Gemini AI** + *fallback* manual), serta etalase mikro dengan checkout langsung ke **WhatsApp** tanpa potongan komisi.

> Karya untuk **Web Application Competition Techcomfest 2027** (UKM PCC Politeknik Negeri Semarang) — Sub-Tema 2: *Economy & Digital Empowerment* (SDG 8: *Decent Work and Economic Growth*).

---

## Fitur Utama

1. **One-Click Demo Mode (`/` & `/login`)**
   * Tombol **Coba Akun Demo (Kedai Kopi Senja)** memanggil `POST /api/auth/demo` untuk langsung menguji seluruh sistem tanpa registrasi manual.
2. **Dashboard Kesehatan Bisnis (`/dashboard`)**
   * 4 kartu KPI (30 hari terakhir): Total Omzet, Total Pengeluaran, Estimasi Profit Bersih, dan Kebocoran Margin Dicegah.
   * Grafik batang arus kas 7 hari terakhir (Recharts) serta panel **Top 3 Produk Paling Cuan** vs **Peringatan Margin Tipis ($\le 25\%$)**.
3. **Kalkulator HPP & Simulator Harga Multi-Channel (`/hpp`)**
   * Konversi otomatis satuan grosir (`kg` $\rightarrow$ `gram`, `liter` $\rightarrow$ `ml`, `pcs/butir/pack` $\rightarrow$ `pcs`), alokasi kemasan & overhead.
   * Slider komisi delivery `0%–35%` *real-time* dengan pembulatan rekomendasi harga ke atas kelipatan Rp500 dan badge status keamanan margin (`Aman >= 35%`, `Waspada 15–34%`, `Bahaya < 15%`).
4. **CatatKas AI & Fallback Manual (`/catat-kas`)**
   * Penguraian kalimat transaksi bahasa santai menggunakan Gemini API (*Structured JSON Output*) lengkap dengan pencocokan menu ke HPP database.
   * Tabel pratinjau yang dapat diedit sebelum disimpan batch ke buku kas, serta *auto-fallback* ke form manual jika AI melebihi batas waktu 8 detik (`503 AI_FALLBACK_REQUIRED`).
5. **Katalog Mikro & Checkout WhatsApp (`/katalog` & `/toko/[slug]`)**
   * Sakelar publikasi produk *real-time* (`is_published`), generator link etalase publik `/toko/[slug]`, serta keranjang belanja *mobile-first* yang merangkai pesan pesanan otomatis ke `https://wa.me/...`.

---

## Tech Stack

* **Framework:** Next.js 15 (App Router, TypeScript)
* **Styling:** Tailwind CSS (`Inter` + `tabular-nums`, palet Modern Clean Fintech)
* **Database & Auth:** Supabase PostgreSQL + Row Level Security (RLS)
* **AI Engine:** Google Gemini API (`@google/genai`, default `gemini-3.5-flash-lite`)
* **Visualisasi & Ikon:** Recharts, Lucide React
* **Hosting:** Vercel

---

## Struktur Direktori Utama

```text
├── supabase/
│   ├── schema.sql               # DDL tabel stores, products, ingredients, transactions + RLS
│   └── seed.sql                 # Data demo "Kedai Kopi Senja" (5 menu + 23 transaksi 7 hari)
└── src/
    ├── app/
    │   ├── (auth)/              # /login, /register
    │   ├── (dashboard)/         # /dashboard, /hpp, /catat-kas, /katalog (+ proteksi sesi)
    │   ├── toko/[slug]/         # Etalase mikro publik & checkout WhatsApp
    │   └── api/                 # 11 Route Handlers (auth, store, products, catat-kas, transactions, dashboard, public)
    ├── components/              # Komponen modular per domain (ui, auth, layout, dashboard, hpp, catat-kas, katalog)
    ├── lib/                     # supabase.ts, supabase-browser.ts, gemini.ts, hpp-calculator.ts, formatters.ts
    └── types/                   # database.ts, api.ts
```

---

## Panduan Setup Lokal

1. **Clone & Install Dependensi**
   ```bash
   npm install
   ```
2. **Konfigurasi Environment**
   Salin `.env.example` menjadi `.env.local` (atau `.env`) dan lengkapi nilainya:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   * `SUPABASE_SECRET_KEY` (atau `SUPABASE_SERVICE_ROLE_KEY`)
   * `GEMINI_API_KEY`
   * `DEMO_USER_EMAIL` & `DEMO_USER_PASSWORD`
3. **Inisialisasi Database Supabase**
   * Jalankan `supabase/schema.sql` di **Supabase SQL Editor**.
   * Buat akun demo `demo@labacepat.id` (password `password123`) di **Authentication → Users** (centang *Auto Confirm User*).
   * Jalankan `supabase/seed.sql` di **Supabase SQL Editor**.
4. **Jalankan Development Server**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

---

## Verifikasi Kualitas & Deployment Vercel

Sebelum membuka Pull Request atau melakukan deployment:
```bash
npm run lint && npm run build
```

Saat deploy ke **Vercel**:
1. Hubungkan repositori GitHub monorepo ke project Vercel.
2. Tambahkan seluruh environment variables dari `.env.example` pada **Vercel → Project Settings → Environment Variables**.
3. Pastikan `NODE_VERSION` (jika dikonfigurasi) minimal Node 20/22.
4. Setelah deploy selesai, verifikasi tombol **Coba Akun Demo** di `/` dan etalase `/toko/kopi-senja`.
