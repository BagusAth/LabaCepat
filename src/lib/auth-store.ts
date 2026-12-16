import { createSupabaseServerClient } from "@/lib/supabase";
import type { Store } from "@/types/database";

export interface AuthenticatedStoreContext {
  userId: string;
  store: Store;
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
}

/** Mengambil sesi user aktif beserta profil toko miliknya, atau null jika belum login. */
export async function getAuthenticatedStore(): Promise<{
  errorCode: "UNAUTHORIZED" | "STORE_NOT_FOUND" | null;
  context: AuthenticatedStoreContext | null;
}> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { errorCode: "UNAUTHORIZED", context: null };
  }

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (storeError || !store) {
    return { errorCode: "STORE_NOT_FOUND", context: null };
  }

  return {
    errorCode: null,
    context: {
      userId: user.id,
      store: store as Store,
      supabase,
    },
  };
}
