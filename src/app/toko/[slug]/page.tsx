import type { Metadata } from "next";
import Link from "next/link";
import { Store as StoreIcon, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { createSupabaseServerClient } from "@/lib/supabase";
import { PublicStorefront } from "@/components/katalog/public-storefront";

export const dynamic = "force-dynamic";

interface TokoPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: TokoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: store } = await supabase
    .from("stores")
    .select("store_name, description")
    .eq("slug", slug)
    .maybeSingle();

  if (!store) {
    return { title: "Toko Tidak Ditemukan — LabaCepat" };
  }

  return {
    title: `${store.store_name} — Etalase Digital LabaCepat`,
    description:
      store.description ||
      `Pesan menu favorit dari ${store.store_name} langsung via WhatsApp tanpa potongan komisi.`,
  };
}

export default async function PublicStorePage({ params }: TokoPageProps) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: store } = await supabase
    .from("stores")
    .select("id, store_name, slug, whatsapp_number, description")
    .eq("slug", slug)
    .maybeSingle();

  if (!store) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-canvas p-4">
        <Card className="w-full max-w-md space-y-3 text-center">
          <h1 className="text-lg font-bold text-brand-ink">Toko Tidak Ditemukan</h1>
          <p className="text-sm text-slate-500">
            Etalase dengan tautan <code className="font-mono">/toko/{slug}</code> belum tersedia.
          </p>
          <Link href="/" className="lc-btn-primary inline-flex text-xs">
            Kembali ke Beranda LabaCepat
          </Link>
        </Card>
      </div>
    );
  }

  const { data: products } = await supabase
    .from("products")
    .select("id, name, category, price_dinein")
    .eq("store_id", store.id)
    .eq("is_published", true)
    .order("name", { ascending: true });

  return (
    <div className="min-h-screen bg-brand-canvas text-brand-ink">
      <header className="border-b border-slate-200 bg-brand-surface">
        <div className="mx-auto max-w-2xl space-y-2 px-4 py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-brand-ink text-white">
                <StoreIcon className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-lg font-bold text-brand-ink sm:text-xl">{store.store_name}</h1>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-status-emerald">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Pesan Langsung via WhatsApp &middot; Harga Asli Toko
                </span>
              </div>
            </div>

            <Link
              href="/"
              className="shrink-0 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:text-brand-ink"
            >
              LabaCepat
            </Link>
          </div>

          {store.description && (
            <p className="text-xs leading-relaxed text-slate-600">{store.description}</p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-5">
        <PublicStorefront
          store={{
            store_name: store.store_name,
            slug: store.slug,
            whatsapp_number: store.whatsapp_number,
            description: store.description,
          }}
          products={(products ?? []).map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            price_dinein: Number(p.price_dinein),
          }))}
        />
      </main>
    </div>
  );
}
