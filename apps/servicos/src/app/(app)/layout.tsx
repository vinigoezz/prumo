import { requireAuth } from "@/lib/auth";
import { BottomNav } from "@/components/nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { tenant } = await requireAuth();
  return (
    <div className="mx-auto min-h-dvh max-w-xl pb-28">
      {children}
      <BottomNav modules={tenant.modules} />
    </div>
  );
}
