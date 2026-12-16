import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase";

interface RegisterPayload {
  name?: string;
  store_name?: string;
  slug?: string;
  whatsapp_number?: string;
  email?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RegisterPayload;
    const storeName = body.store_name?.trim();
    const rawSlug = body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    const whatsapp = body.whatsapp_number?.replace(/\D/g, "");
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";

    if (!storeName || !rawSlug || !whatsapp || !email || password.length < 6) {
      return apiError(
        "VALIDATION_ERROR",
        "Nama usaha, slug URL, nomor WhatsApp, email valid, dan kata sandi (min. 6 karakter) wajib diisi.",
        400
      );
    }

    const normalizedWhatsapp = whatsapp.startsWith("0")
      ? `62${whatsapp.slice(1)}`
      : whatsapp;

    const admin = createSupabaseAdminClient();

    // Cek ketersediaan slug sebelum membuat user auth
    const { data: existingStore } = await admin
      .from("stores")
      .select("id")
      .eq("slug", rawSlug)
      .maybeSingle();

    if (existingStore) {
      return apiError(
        "SLUG_TAKEN",
        `Slug "${rawSlug}" sudah digunakan toko lain. Silakan pilih slug lain.`,
        400
      );
    }

    const { data: createdUser, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name: body.name?.trim() || storeName,
      },
    });

    if (createError || !createdUser.user) {
      return apiError(
        "REGISTER_FAILED",
        createError?.message ?? "Gagal mendaftarkan akun baru.",
        400
      );
    }

    const { error: storeError } = await admin.from("stores").insert({
      user_id: createdUser.user.id,
      store_name: storeName,
      slug: rawSlug,
      whatsapp_number: normalizedWhatsapp,
      description: `Etalase digital resmi ${storeName}.`,
      is_demo: false,
    });

    if (storeError) {
      await admin.auth.admin.deleteUser(createdUser.user.id);
      return apiError("STORE_CREATE_FAILED", storeError.message, 400);
    }

    // Login otomatis agar cookie session langsung aktif
    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      return apiError("SIGN_IN_FAILED", signInError.message, 500);
    }

    return apiSuccess(
      {
        user_id: createdUser.user.id,
        store_name: storeName,
        slug: rawSlug,
      },
      "Akun dan profil toko berhasil dibuat",
      201
    );
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Terjadi kesalahan saat registrasi.",
      500
    );
  }
}
