import { redirect } from "next/navigation";
import { getAuthenticatedStore } from "@/lib/auth-store";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { errorCode, context } = await getAuthenticatedStore();

  if (errorCode === "UNAUTHORIZED" || !context) {
    redirect("/login");
  }

  return (
    <DashboardShell
      store={{
        store_name: context.store.store_name,
        slug: context.store.slug,
        is_demo: context.store.is_demo,
      }}
    >
      {children}
    </DashboardShell>
  );
}
