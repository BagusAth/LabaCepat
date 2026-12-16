import { apiError, apiSuccess } from "@/lib/api-response";
import { createSupabaseServerClient } from "@/lib/supabase";

export async function POST() {
  const email = process.env.DEMO_USER_EMAIL ?? "demo@labacepat.id";
  const password = process.env.DEMO_USER_PASSWORD ?? "password123";

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return apiError(
        "DEMO_AUTH_FAILED",
        error?.message ?? "Gagal masuk ke akun demo. Pastikan akun demo sudah tersedia di Supabase Auth.",
        401
      );
    }

    return apiSuccess(
      {
        user_id: data.user.id,
        email: data.user.email,
      },
      "Berhasil masuk sebagai akun demo Kedai Kopi Senja"
    );
  } catch (err) {
    return apiError(
      "INTERNAL_SERVER_ERROR",
      err instanceof Error ? err.message : "Konfigurasi Supabase belum lengkap.",
      500
    );
  }
}
