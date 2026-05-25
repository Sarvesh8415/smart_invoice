"use client";

import { Invoice } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface InvoiceTableProps {
  invoices: Invoice[];
  showVendor?: boolean;
  emptyMessage?: string;
}

export function InvoiceTable({
  invoices,
  showVendor = false,
  emptyMessage = "No invoices found.",
}: InvoiceTableProps) {
  if (invoices.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center">
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Invoice #
            </th>
            {showVendor && (
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Vendor
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Date
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Amount
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="hover:bg-slate-50/50">
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                {invoice.invoice_number}
              </td>
              {showVendor && (
                <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                  {invoice.vendor?.full_name || invoice.vendor?.email || "—"}
                </td>
              )}
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                {formatDate(invoice.invoice_date)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                {formatCurrency(Number(invoice.amount))}
              </td>
              <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-600">
                {invoice.description || "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <StatusBadge status={invoice.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
