import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VendorDashboard } from "@/components/dashboard/VendorDashboard";

export default async function VendorDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Vendor dashboard</h1>
        <p className="mt-1 text-slate-500">
          Submit invoices and track their approval status
        </p>
      </div>
      <VendorDashboard vendorId={user.id} />
    </div>
  );
}
