"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Invoice } from "@/lib/types";
import { computeStats } from "@/lib/utils";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Alert } from "@/components/ui/Alert";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

interface VendorDashboardProps {
  vendorId: string;
}

export function VendorDashboard({ vendorId }: VendorDashboardProps) {
  const supabase = createClient();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("invoices")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setInvoices((data as Invoice[]) || []);
    }
    setLoading(false);
  }, [supabase, vendorId]);

  useEffect(() => {
    fetchInvoices();

    const channel = supabase
      .channel(`vendor-invoices-${vendorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "invoices",
          filter: `vendor_id=eq.${vendorId}`,
        },
        () => {
          fetchInvoices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, vendorId, fetchInvoices]);

  const stats = computeStats(invoices);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-8">
      {error && <Alert type="error" message={error} />}
      <StatsGrid stats={stats} />
      <InvoiceForm vendorId={vendorId} onSuccess={fetchInvoices} />
      <Card>
        <CardHeader>
          <CardTitle>Your invoices</CardTitle>
          <p className="text-sm text-slate-500">
            Status updates appear instantly when admin reviews your submission
          </p>
        </CardHeader>
        <InvoiceTable
          invoices={invoices}
          emptyMessage="You haven't submitted any invoices yet."
        />
      </Card>
    </div>
  );
}
