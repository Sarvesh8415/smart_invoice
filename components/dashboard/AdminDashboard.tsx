"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Invoice } from "@/lib/types";
import { computeStats } from "@/lib/utils";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { AdminInvoiceList } from "@/components/invoices/AdminInvoiceList";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Alert } from "@/components/ui/Alert";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export function AdminDashboard() {
  const supabase = createClient();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("invoices")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setInvoices((data as Invoice[]) || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchInvoices();

    const channel = supabase
      .channel("admin-stats")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "invoices" },
        () => {
          fetchInvoices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchInvoices]);

  const stats = computeStats(invoices);

  if (loading) {
    return <LoadingSpinner label="Loading admin dashboard..." />;
  }

  return (
    <div className="space-y-8">
      {error && <Alert type="error" message={error} />}
      <StatsGrid stats={stats} />
      <Card>
        <CardHeader>
          <CardTitle>All invoices</CardTitle>
          <p className="text-sm text-slate-500">
            Review and update invoice status — vendors see changes instantly
          </p>
        </CardHeader>
        <AdminInvoiceList />
      </Card>
    </div>
  );
}
