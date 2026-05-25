import { AdminDashboard } from "@/components/dashboard/AdminDashboard";

export default function AdminDashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
        <p className="mt-1 text-slate-500">
          Overview of all vendor invoices and approval workflow
        </p>
      </div>
      <AdminDashboard />
    </div>
  );
}
