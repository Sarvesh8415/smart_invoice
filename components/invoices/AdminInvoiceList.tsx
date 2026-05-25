"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Invoice, InvoiceStatus } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Alert } from "@/components/ui/Alert";
import { Check, X, Clock } from "lucide-react";

export function AdminInvoiceList() {
  const supabase = createClient();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("invoices")
      .select("*, vendor:users(full_name, email)")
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
      .channel("admin-invoices")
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

  async function updateStatus(invoiceId: string, status: InvoiceStatus) {
    setUpdatingId(invoiceId);
    const { error: updateError } = await supabase
      .from("invoices")
      .update({ status })
      .eq("id", invoiceId);

    if (updateError) {
      setError(updateError.message);
    }
    setUpdatingId(null);
  }

  if (loading) return <LoadingSpinner label="Loading invoices..." />;

  return (
    <div className="space-y-4">
      {error && <Alert type="error" message={error} />}
      {invoices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center">
          <p className="text-sm text-slate-500">No invoices submitted yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">
                    {invoice.invoice_number}
                  </span>
                  <StatusBadge status={invoice.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {invoice.vendor?.full_name || invoice.vendor?.email} ·{" "}
                  {formatDate(invoice.invoice_date)} ·{" "}
                  <span className="font-medium text-slate-700">
                    {formatCurrency(Number(invoice.amount))}
                  </span>
                </p>
                {invoice.description && (
                  <p className="mt-1 truncate text-sm text-slate-600">
                    {invoice.description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {invoice.status !== "Pending" && invoice.status !== "Approved" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={updatingId === invoice.id}
                    onClick={() => updateStatus(invoice.id, "Pending")}
                  >
                    <Clock className="h-4 w-4" />
                    Pending
                  </Button>
                )}
                {invoice.status !== "Approved" && (
                  <Button
                    size="sm"
                    variant="success"
                    loading={updatingId === invoice.id}
                    onClick={() => updateStatus(invoice.id, "Approved")}
                  >
                    <Check className="h-4 w-4" />
                    Approve
                  </Button>
                )}
                {invoice.status !== "Rejected" && (
                  <Button
                    size="sm"
                    variant="danger"
                    loading={updatingId === invoice.id}
                    onClick={() => updateStatus(invoice.id, "Rejected")}
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
